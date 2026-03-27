import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PianoAudioService {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbBuffer: AudioBuffer | null = null;

  // Signals for Parametric Control
  public isReady = signal(false);
  public masterVolume = signal(70); // 0-100
  
  // ADSR Envelope
  public attack = signal(0.015); // seconds
  public decay = signal(0.4); // seconds
  public sustain = signal(0.3); // 0-1 multiplier
  public release = signal(1.2); // seconds
  
  // Timbre & Filters
  public filterCutoff = signal(3000); // Hz
  public filterRes = signal(1.5); // Q
  
  // Character
  public detuneAmount = signal(7); // cents
  public useReverb = signal(true);
  
  private activeNotes = new Map<number, { oscillators: OscillatorNode[], gain: GainNode, time: number }>();

  constructor() {
    effect(() => {
      const vol = this.masterVolume();
      if (this.masterGain && this.context) {
         this.masterGain.gain.setTargetAtTime(vol / 100, this.context.currentTime, 0.05);
      }
    });

    effect(() => {
      const rev = this.useReverb();
      if (this.masterGain && this.reverbNode) {
          try { this.masterGain.disconnect(this.reverbNode); } catch(e){}
          if (rev) {
              this.masterGain.connect(this.reverbNode);
          }
      }
    });
  }

  async initEngine() {
    if (this.isReady()) return;
    try {
        this.context = new (window.AudioContext || (window as any).webkitAudioContext)({ latencyHint: 'interactive' });
        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
        this.masterGain.gain.value = this.masterVolume() / 100;
        
        const resumeAudio = () => {
            if (this.context?.state === 'suspended') {
                this.context.resume();
            }
            document.removeEventListener('click', resumeAudio);
            document.removeEventListener('keydown', resumeAudio);
            document.removeEventListener('touchstart', resumeAudio);
        };
        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);
        document.addEventListener('touchstart', resumeAudio);

        const res = await fetch('https://rajaramaniyer.github.io/reverb.wav');
        const data = await res.arrayBuffer();
        this.reverbBuffer = await this.context.decodeAudioData(data);
        this.reverbNode = this.context.createConvolver();
        this.reverbNode.buffer = this.reverbBuffer;
        this.reverbNode.connect(this.context.destination);
        
        if (this.useReverb()) {
            this.masterGain.connect(this.reverbNode);
        }
        
        this.isReady.set(true);
    } catch(e) {
        console.error('Piano Engine failed to initialize', e);
    }
  }

  private getFreq(note: number): number {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  public noteOn(note: number, velocity: number = 100) {
    if (!this.context || !this.masterGain) return;
    
    // Explicitly resume audio context during gesture to satisfy strict mobile browser constraints (e.g. iOS Safari)
    if (this.context.state === 'suspended') {
        this.context.resume();
    }
    
    // If note is already playing, re-strike it by releasing first
    if (this.activeNotes.has(note)) {
        this.noteOff(note);
    }

    const time = this.context.currentTime;
    const freq = this.getFreq(note);
    const velNorm = (velocity / 127) * 0.8; 
    
    const osc1 = this.context.createOscillator();
    const osc2 = this.context.createOscillator();
    const osc3 = this.context.createOscillator();
    
    osc1.type = 'sine';     // Fundamental body
    osc2.type = 'triangle'; // Rich harmonics
    osc3.type = 'sine';     // Sub octave depth
    
    osc1.frequency.value = freq;
    osc2.frequency.value = freq;
    osc3.frequency.value = freq / 2;
    
    osc1.detune.value = -this.detuneAmount();
    osc2.detune.value = this.detuneAmount();
    
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = this.filterRes();
    
    // Dynamic acoustic strike: Filter opens up quickly then decays
    const cutoffBase = this.filterCutoff();
    filter.frequency.setValueAtTime(cutoffBase * 2.5 * velNorm, time);
    filter.frequency.exponentialRampToValueAtTime(cutoffBase * 0.5, time + this.attack() + this.decay());

    const noteGain = this.context.createGain();
    noteGain.gain.setValueAtTime(0, time);
    
    // ADSR Envelope
    const a = this.attack();
    const d = this.decay();
    const s = this.sustain();
    
    noteGain.gain.linearRampToValueAtTime(velNorm, time + a);
    noteGain.gain.setTargetAtTime(velNorm * s, time + a, d / 3);

    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);

    this.activeNotes.set(note, { oscillators: [osc1, osc2, osc3], gain: noteGain, time });
  }

  public noteOff(note: number) {
    if (!this.context) return;
    const active = this.activeNotes.get(note);
    if (!active) return;
    
    const time = this.context.currentTime;
    const g = active.gain;
    
    g.gain.cancelScheduledValues(time);
    g.gain.setValueAtTime(g.gain.value, time);
    // Smooth release decay
    g.gain.setTargetAtTime(0, time, this.release() / 4);
    
    const stopTime = time + this.release() + 0.1;
    active.oscillators.forEach(osc => {
        try { osc.stop(stopTime); } catch(e){}
    });
    
    this.activeNotes.delete(note);
  }
}
