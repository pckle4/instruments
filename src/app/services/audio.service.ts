import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private context: AudioContext | null = null;
  private audioBuffer: AudioBuffer | null = null;
  private reverbBuffer: AudioBuffer | null = null;
  
  private gainNode: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  
  private sourceNodes: (AudioBufferSourceNode | null)[] = new Array(128).fill(null);
  private sourceNodeState: number[] = new Array(128).fill(0);
  
  private baseKeyMap: number[] = [];
  private keyMap: number[] = [];
  
  private middleC = 60;
  private rootKey = 62;
  
  public isReady = false;
  
  public loopStart = 0.5;
  public loop = true;
  
  public useReverb = false;
  public currentVolume = 30;
  public currentOctave = 4;
  public currentTranspose = 0;
  public currentStack = 0;
  
  private readonly octaveMap = [-36, -24, -12, 0, 12, 24, 36];
  
  constructor() {
    this.loadSettings();
  }

  private loadSettings() {
    if (typeof localStorage !== 'undefined') {
        const vol = localStorage.getItem('webharmonium.volume');
        if (vol) this.currentVolume = parseInt(vol, 10);
        
        const rev = localStorage.getItem('webharmonium.useReverb');
        if (rev) this.useReverb = rev === 'true';
        
        const oct = localStorage.getItem('webharmonium.octave');
        if (oct) this.currentOctave = parseInt(oct, 10);
        
        const trans = localStorage.getItem('webharmonium.transpose');
        if (trans) this.currentTranspose = parseInt(trans, 10);
        
        const stack = localStorage.getItem('webharmonium.stack');
        if (stack) this.currentStack = parseInt(stack, 10);
    }
  }

  private saveSetting(key: string, value: string) {
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
    }
  }

  async initEngine() {
    if (this.isReady) return;
    try {
        this.context = new (window.AudioContext || (window as any).webkitAudioContext)({ latencyHint: 'interactive' });
        this.gainNode = this.context.createGain();
        this.gainNode.gain.value = this.currentVolume / 100;
        this.gainNode.connect(this.context.destination);
        
        await this.loadSamples();
        this.initKeyMap();
        this.isReady = true;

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

    } catch (e) {
        console.error('Failed to initialize AudioContext', e);
    }
  }
  
  private async loadSamples() {
     const sampleUrl = 'https://rajaramaniyer.github.io/harmonium-kannan-orig.wav';
     const reverbUrl = 'https://rajaramaniyer.github.io/reverb.wav';
     
     if (this.context) {
         const [sampleRes, reverbRes] = await Promise.all([
           fetch(sampleUrl),
           fetch(reverbUrl)
         ]);
         
         const sampleData = await sampleRes.arrayBuffer();
         const reverbData = await reverbRes.arrayBuffer();
         
         this.audioBuffer = await this.context.decodeAudioData(sampleData);
         this.reverbBuffer = await this.context.decodeAudioData(reverbData);
         
         this.reverbNode = this.context.createConvolver();
         this.reverbNode.buffer = this.reverbBuffer;
         this.reverbNode.connect(this.context.destination);
         
         this.applyReverbState();
     }
  }

  private initKeyMap() {
    let startKey = (this.middleC - 124) + (this.rootKey - this.middleC);
    for (let i = 0; i < 128; ++i) {
        this.baseKeyMap[i] = startKey++;
        this.keyMap[i] = this.baseKeyMap[i] + this.currentTranspose;
    }
  }

  public updateVolume(vol: number) {
    this.currentVolume = vol;
    this.saveSetting('webharmonium.volume', vol.toString());
    if (this.gainNode) {
        this.gainNode.gain.value = this.currentVolume / 100;
    }
  }
  
  public updateReverb(use: boolean) {
    this.useReverb = use;
    this.saveSetting('webharmonium.useReverb', use ? 'true' : 'false');
    this.applyReverbState();
  }
  
  private applyReverbState() {
    if (!this.gainNode || !this.reverbNode || !this.context) return;
    
    try {
        this.gainNode.disconnect(this.reverbNode);
    } catch(e) {}
    
    if (this.useReverb) {
        this.gainNode.connect(this.reverbNode);
    }
  }

  public updateTranspose(t: number) {
     if (this.currentTranspose + t >= -11 && this.currentTranspose + t <= 11) {
         this.currentTranspose += t;
         this.saveSetting('webharmonium.transpose', this.currentTranspose.toString());
         this.initKeyMap();
     }
  }
  
  public updateOctave(oct: number) {
     if (this.currentOctave + oct >= 0 && this.currentOctave + oct <= 6) {
         this.currentOctave += oct;
         this.saveSetting('webharmonium.octave', this.currentOctave.toString());
     }
  }
  
  public updateStack(stack: number) {
     this.currentStack += stack;
     if (this.currentStack < 0) {
         this.currentStack = 0;
     } else if (this.currentOctave + this.currentStack > 6) {
         this.currentStack = 6 - this.currentOctave;
     }
     this.saveSetting('webharmonium.stack', this.currentStack.toString());
  }

  private setSourceNode(i: number) {
    if (!this.context || !this.audioBuffer || !this.gainNode) return;

    if (this.sourceNodes[i] != null && this.sourceNodeState[i] == 1) {
        this.sourceNodes[i]!.stop(0);
    }
    this.sourceNodeState[i] = 0;
    
    const source = this.context.createBufferSource();
    source.connect(this.gainNode);
    source.buffer = this.audioBuffer;
    source.loop = this.loop;
    source.loopStart = this.loopStart;
    
    if (this.keyMap[i] !== 0) {
        source.detune.value = this.keyMap[i] * 100;
    }
    
    this.sourceNodes[i] = source;
  }

  public noteOn(note: number) {
     if (!this.isReady) return;
     if (this.context && this.context.state === 'suspended') {
         this.context.resume();
     }
     
     const i = note + this.octaveMap[this.currentOctave];
     if (i >= 0 && i < this.sourceNodes.length) {
         if (this.sourceNodeState[i] === 0) {
             this.setSourceNode(i);
             this.sourceNodes[i]?.start(0);
             this.sourceNodeState[i] = 1;
         }
     }
     
     for (let c = 1; c <= this.currentStack; ++c) {
         let si = note + this.octaveMap[this.currentOctave + c];
         if (si >= 0 && si < this.sourceNodes.length && this.sourceNodeState[si] === 0) {
             this.setSourceNode(si);
             this.sourceNodes[si]?.start(0);
             this.sourceNodeState[si] = 1;
         }
     }
  }

  public noteOff(note: number) {
     if (!this.isReady) return;
     const i = note + this.octaveMap[this.currentOctave];
     if (i >= 0 && i < this.sourceNodes.length) {
         this.setSourceNode(i); 
     }
     
     for (let c = 1; c <= this.currentStack; ++c) {
         let si = note + this.octaveMap[this.currentOctave + c];
         if (si >= 0 && si < this.sourceNodes.length) {
             this.setSourceNode(si);
         }
     }
  }
}
