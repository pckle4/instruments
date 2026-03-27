import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioService } from '../services/audio.service';
import { MidiService } from '../services/midi.service';
import { BASE_KEY_NAMES } from '../constants/keyboard-map.constants';

@Component({
  selector: 'app-control-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="control-grid">
      <!-- Volume Control -->
      <div class="control-card glass-panel flex-col">
        <div class="flex-between w-full mb-2">
           <span class="label text-muted">Volume</span>
           <span class="value accent">{{ audio.currentVolume }}%</span>
        </div>
        <input type="range" min="1" max="100" [(ngModel)]="audio.currentVolume" (ngModelChange)="audio.updateVolume($event)">
      </div>

      <!-- Reverb Control -->
      <div class="control-card glass-panel flex-between">
         <span class="label text-muted">Reverb</span>
         <label class="switch">
            <input type="checkbox" [(ngModel)]="audio.useReverb" (ngModelChange)="audio.updateReverb($event)">
            <span class="slider-toggle"></span>
         </label>
      </div>
      
      <!-- MIDI Control -->
      <div class="control-card glass-panel flex-col">
         <div class="flex-between w-full mb-2">
            <span class="label text-muted">MIDI Input</span>
            <button class="icon-btn" (click)="midi.requestAccess()" title="Refresh MIDI">⟳</button>
         </div>
         <select class="premium-select" *ngIf="midi.inputDevices | async as devices" (change)="onMidiDeviceChange($event)">
            <option value="">{{ devices.length ? 'All Input Devices' : 'No Devices Found' }}</option>
            <option *ngFor="let d of devices" [value]="d.id">{{ d.name }}</option>
         </select>
         <span class="status-indicator" [class.active]="(midi.midiSupported | async)">
            {{ (midi.midiSupported | async) ? 'Connected' : 'Disconnected / Unsupported' }}
         </span>
      </div>

      <!-- Transpose Control -->
      <div class="control-card glass-panel flex-col center-content">
         <span class="label text-muted mb-2">Transpose (Root: <span class="accent">{{ rootNoteName }}</span>)</span>
         <div class="spinner">
            <button class="btn" (click)="audio.updateTranspose(-1)">-</button>
            <span class="spinner-val">{{ audio.currentTranspose }}</span>
            <button class="btn" (click)="audio.updateTranspose(1)">+</button>
         </div>
      </div>

      <!-- Octave Control -->
      <div class="control-card glass-panel flex-col center-content">
         <span class="label text-muted mb-2">Current Octave</span>
         <div class="spinner">
            <button class="btn" (click)="audio.updateOctave(-1)">-</button>
            <span class="spinner-val">{{ audio.currentOctave }}</span>
            <button class="btn" (click)="audio.updateOctave(1)">+</button>
         </div>
      </div>

      <!-- Reeds Control -->
      <div class="control-card glass-panel flex-col center-content">
         <span class="label text-muted mb-2">Additional Reeds</span>
         <div class="spinner">
            <button class="btn" (click)="audio.updateStack(-1)">-</button>
            <span class="spinner-val">{{ audio.currentStack }}</span>
            <button class="btn" (click)="audio.updateStack(1)">+</button>
         </div>
      </div>
    </div>
  `,
  styles: [`
    .control-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }
    .control-card {
      padding: 16px;
      min-height: 80px;
    }
    .flex-col { display: flex; flex-direction: column; }
    .flex-between { display: flex; justify-content: space-between; align-items: center; }
    .center-content { align-items: center; justify-content: center; }
    .w-full { width: 100%; }
    .mb-2 { margin-bottom: 8px; }
    
    .label {
      font-family: 'Outfit', sans-serif;
      font-weight: 500;
      font-size: 0.9rem;
      color: var(--text-primary);
    }
    .text-muted { color: var(--text-secondary); }
    .accent { color: var(--accent-color); font-weight: 700; }
    
    .spinner {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(0,0,0,0.2);
      padding: 4px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.05);
    }
    .spinner-val {
      font-family: 'Outfit', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
      min-width: 30px;
      text-align: center;
    }
    
    .premium-select {
      background: rgba(0,0,0,0.3);
      color: var(--text-primary);
      border: 1px solid rgba(255,255,255,0.1);
      padding: 8px 12px;
      border-radius: 8px;
      font-family: 'Inter', sans-serif;
      width: 100%;
      margin-bottom: 8px;
      outline: none;
    }
    .premium-select:focus { border-color: var(--accent-color); }
    
    .icon-btn {
      background: transparent;
      border: none;
      color: var(--accent-color);
      font-size: 1.2rem;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .icon-btn:hover { transform: rotate(180deg); }
    
    .status-indicator {
      font-size: 0.75rem;
      color: #ff5e5e;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .status-indicator::before {
      content: '';
      display: inline-block;
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #ff5e5e;
    }
    .status-indicator.active { color: #58a6ff; }
    .status-indicator.active::before { background: #58a6ff; box-shadow: 0 0 8px #58a6ff; }
  `]
})
export class ControlPanelComponent implements OnInit {

  constructor(public audio: AudioService, public midi: MidiService) {}

  ngOnInit() {
      // Auto request midi if supported initially
      this.midi.requestAccess();
  }

  get rootNoteName(): string {
     // Based on transpose mapping. Example logic ported from original
     let t = this.audio.currentTranspose;
     return BASE_KEY_NAMES[(t >= 0) ? t % 12 : t + 12];
  }

  onMidiDeviceChange(event: Event) {
      const select = event.target as HTMLSelectElement;
      this.midi.setDevice(select.value);
  }
}
