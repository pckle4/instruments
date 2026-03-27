import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PianoAudioService } from './piano-audio.service';
import { KEYBOARD_MAP } from '../../constants/keyboard-map.constants';

interface PianoKey {
  note: number;
  isBlack: boolean;
  label: string;
}

@Component({
  selector: 'app-piano',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="piano-dashboard">
      <!-- Synth Top Panel -->
      <div class="synth-panel glass-panel">
        <h2 class="panel-tag">GRAND PIANO SYNTHESIZER <span class="badge">SIGNAL ENGINE</span></h2>
        
        <div class="synth-sections">
            <!-- Master Area -->
            <div class="synth-section">
               <h3>MASTER</h3>
               <div class="knob-group">
                  <div class="knob">
                     <label>Volume</label>
                     <input type="range" min="0" max="100" [ngModel]="audio.masterVolume()" (ngModelChange)="audio.masterVolume.set($event)">
                     <span class="val">{{ audio.masterVolume() }}</span>
                  </div>
                  <div class="knob">
                     <label>Reverb</label>
                     <div class="switch-container">
                       <label class="switch">
                          <input type="checkbox" [ngModel]="audio.useReverb()" (ngModelChange)="audio.useReverb.set($event)">
                          <span class="slider-toggle"></span>
                       </label>
                     </div>
                  </div>
               </div>
            </div>

            <!-- Envelope Area -->
            <div class="synth-section">
               <h3>ENVELOPE (ADSR)</h3>
               <div class="knob-group">
                  <div class="knob">
                     <label>Attack</label>
                     <input type="range" min="0" max="1" step="0.01" [ngModel]="audio.attack()" (ngModelChange)="audio.attack.set($event)">
                     <span class="val">{{ audio.attack() | number:'1.2-2' }}s</span>
                  </div>
                  <div class="knob">
                     <label>Decay</label>
                     <input type="range" min="0" max="2" step="0.01" [ngModel]="audio.decay()" (ngModelChange)="audio.decay.set($event)">
                     <span class="val">{{ audio.decay() | number:'1.2-2' }}s</span>
                  </div>
                  <div class="knob">
                     <label>Sustain</label>
                     <input type="range" min="0" max="1" step="0.01" [ngModel]="audio.sustain()" (ngModelChange)="audio.sustain.set($event)">
                     <span class="val">{{ audio.sustain() | number:'1.2-2' }}</span>
                  </div>
                  <div class="knob">
                     <label>Release</label>
                     <input type="range" min="0" max="4" step="0.1" [ngModel]="audio.release()" (ngModelChange)="audio.release.set($event)">
                     <span class="val">{{ audio.release() | number:'1.1-1' }}s</span>
                  </div>
               </div>
            </div>

            <!-- Timbre Area -->
            <div class="synth-section">
               <h3>TIMBRE & FILTER</h3>
               <div class="knob-group">
                  <div class="knob">
                     <label>Filter Cutoff</label>
                     <input type="range" min="200" max="8000" step="100" [ngModel]="audio.filterCutoff()" (ngModelChange)="audio.filterCutoff.set($event)">
                     <span class="val">{{ audio.filterCutoff() }}Hz</span>
                  </div>
                  <div class="knob">
                     <label>Resonance (Q)</label>
                     <input type="range" min="0" max="10" step="0.1" [ngModel]="audio.filterRes()" (ngModelChange)="audio.filterRes.set($event)">
                     <span class="val">{{ audio.filterRes() | number:'1.1-1' }}</span>
                  </div>
                  <div class="knob">
                     <label>Detune Space</label>
                     <input type="range" min="0" max="20" step="1" [ngModel]="audio.detuneAmount()" (ngModelChange)="audio.detuneAmount.set($event)">
                     <span class="val">{{ audio.detuneAmount() }}ct</span>
                  </div>
               </div>
            </div>
            
            <!-- Controls Area -->
            <div class="synth-section">
               <h3>CONTROLS</h3>
               <div class="knob-group align-center">
                  <div class="octave-control">
                      <label>Octave Shift</label>
                      <div class="spinner">
                         <button class="btn" (click)="shiftOctave(-1)">-</button>
                         <span class="spinner-val">{{ octaveShift }}</span>
                         <button class="btn" (click)="shiftOctave(1)">+</button>
                      </div>
                  </div>
               </div>
            </div>
        </div>
      </div>

      <!-- Piano Keyboard -->
      <div class="piano-stage">
         <div class="keys-container">
            <!-- Iterate over keys -->
            @for (key of keys; track key.note) {
                <div [class]="key.isBlack ? 'key black-key' : 'key white-key'"
                     [class.active]="activeNotes.has(key.note)"
                     (mousedown)="noteOn(key.note)" 
                     (mouseup)="noteOff(key.note)" 
                     (mouseleave)="noteOff(key.note)"
                     (touchstart)="touchOn($event, key.note)"
                     (touchend)="touchOff($event, key.note)"
                     (touchcancel)="touchOff($event, key.note)">
                     <div class="key-label" *ngIf="!key.isBlack && key.label">{{ key.label }}</div>
                </div>
            }
         </div>
      </div>
    </div>
  `,
  styles: [`
    .piano-dashboard {
      display: flex;
      flex-direction: column;
      gap: 24px;
      animation: fadeIn 0.4s ease-out;
    }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    /* Synth Top Panel */
    .synth-panel {
      padding: 16px 24px;
      position: relative;
    }
    .panel-tag {
      font-size: 0.85rem;
      letter-spacing: 2px;
      color: var(--text-secondary);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge {
      background: rgba(88, 166, 255, 0.2);
      color: var(--accent-color);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: 700;
      border: 1px solid rgba(88,166,255,0.4);
    }
    
    .synth-sections {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
    }
    .synth-section {
      flex: 1;
      min-width: 250px;
      background: rgba(0,0,0,0.2);
      border: 1px solid rgba(255,255,255,0.05);
      border-radius: 12px;
      padding: 16px;
    }
    .synth-section h3 {
      font-size: 0.85rem;
      color: var(--accent-color);
      margin-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 8px;
    }
    .knob-group {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .align-center { align-items: center; justify-content: center; height: calc(100% - 30px); }
    .knob {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
      min-width: 80px;
    }
    .knob label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    .val {
      font-size: 0.8rem;
      font-weight: bold;
      color: var(--text-primary);
      text-align: right;
    }
    .switch-container { margin-top: 4px; }

    .octave-control { text-align: center; }
    .octave-control label { font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 8px; }

    /* Piano Canvas */
    .piano-stage {
      width: 100%;
      overflow-x: auto;
      padding: 24px;
      background: #000;
      border-radius: 12px;
      box-shadow: inset 0 10px 30px rgba(0,0,0,0.8), 0 10px 20px rgba(0,0,0,0.4);
      -webkit-overflow-scrolling: touch;
    }
    .keys-container {
      display: flex;
      position: relative;
      height: 250px;
      width: fit-content;
      margin: 0 auto;
      touch-action: none;
      user-select: none;
    }
    .key {
      position: relative;
      flex-shrink: 0;
      cursor: pointer;
      border-radius: 0 0 6px 6px;
      transition: background 0.1s, transform 0.1s;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }
    .white-key {
      width: 44px;
      height: 100%;
      background: linear-gradient(to bottom, #f0f0f0 0%, #fff 100%);
      border: 1px solid #ccc;
      border-top: none;
      border-radius: 0 0 4px 4px;
      box-shadow: inset 0 1px 0 #fff, inset 0 -1px 2px rgba(0,0,0,0.2), 0 4px 4px rgba(0,0,0,0.2);
      z-index: 1;
    }
    .white-key:hover { background: #fafafa; }
    .white-key.active {
      background: #e0e0e0;
      transform: translateY(2px) rotateX(1deg);
      box-shadow: inset 0 1px 0 #fff, inset 0 -1px 2px rgba(0,0,0,0.1), 0 2px 2px rgba(0,0,0,0.2);
    }
    .key-label {
      position: absolute;
      bottom: 12px;
      width: 100%;
      text-align: center;
      font-size: 0.7rem;
      color: #999;
      font-weight: 600;
      pointer-events: none;
    }
    .black-key {
      position: relative;
      width: 28px;
      height: 60%;
      background: linear-gradient(to bottom, #333 0%, #111 100%);
      margin-left: -14px;
      margin-right: -14px;
      z-index: 2;
      border-radius: 0 0 3px 3px;
      box-shadow: inset 0 1px 1px rgba(255,255,255,0.2), 0 4px 6px rgba(0,0,0,0.6);
      border: 1px solid #000;
    }
    .black-key:hover { background: linear-gradient(to bottom, #444 0%, #222 100%); }
    .black-key.active {
      background: linear-gradient(to bottom, #222 0%, #000 100%);
      transform: translateY(2px) rotateX(2deg);
      box-shadow: inset 0 1px 1px rgba(255,255,255,0.1), 0 2px 3px rgba(0,0,0,0.6);
    }
  `]
})
export class PianoComponent implements OnInit {
  keys: PianoKey[] = [];
  activeNotes = new Set<number>();
  
  octaveShift = 0; // -2 to 2

  // Generate 61 keys (C2 to C7)
  private readonly startNote = 36; // C2
  private readonly numKeys = 61;

  constructor(public audio: PianoAudioService) {
    this.generateKeys();
  }

  ngOnInit() {
      this.audio.initEngine();
  }

  generateKeys() {
    this.keys = [];
    const blackNotes = [1, 3, 6, 8, 10]; // Indices of black keys within an octave
    for (let i = 0; i < this.numKeys; i++) {
      const note = this.startNote + i;
      const isBlack = blackNotes.includes(note % 12);
      
      let label = '';
      if (!isBlack && note === 60) label = 'C4';
      if (!isBlack && note === 48) label = 'C3';
      if (!isBlack && note === 72) label = 'C5';
      
      this.keys.push({ note, isBlack, label });
    }
  }

  shiftOctave(amount: number) {
      if (this.octaveShift + amount >= -2 && this.octaveShift + amount <= 2) {
          this.octaveShift += amount;
      }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.repeat) return;
    const mapped = KEYBOARD_MAP[event.key];
    if (mapped !== undefined) {
      // Apply octave shift to keyboard mapped notes
      this.noteOn(mapped + (this.octaveShift * 12));
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    const mapped = KEYBOARD_MAP[event.key];
    if (mapped !== undefined) {
      this.noteOff(mapped + (this.octaveShift * 12));
    }
  }

  noteOn(note: number) {
    if (!this.activeNotes.has(note)) {
      this.activeNotes.add(note);
      this.audio.noteOn(note, 100);
    }
  }

  noteOff(note: number) {
    if (this.activeNotes.has(note)) {
      this.activeNotes.delete(note);
      this.audio.noteOff(note);
    }
  }

  touchOn(event: Event, note: number) {
      event.preventDefault();
      this.noteOn(note);
  }

  touchOff(event: Event, note: number) {
      event.preventDefault();
      this.noteOff(note);
  }
}
