import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../services/audio.service';
import { ControlPanelComponent } from '../../components/control-panel.component';
import { KeyboardComponent } from '../../components/keyboard.component';

@Component({
  selector: 'app-harmonium',
  standalone: true,
  imports: [CommonModule, ControlPanelComponent, KeyboardComponent],
  template: `
      <section class="controls-section">
        <app-control-panel></app-control-panel>
      </section>
      
      <section class="keyboard-section">
        <app-keyboard></app-keyboard>
      </section>
  `,
  styles: [`
    .controls-section { margin-top: 16px; }
    .keyboard-section { margin-top: 16px; flex-grow: 1; }
  `]
})
export class HarmoniumComponent implements OnInit {
  constructor(public audio: AudioService) {}

  ngOnInit() {
     this.audio.initEngine();
  }
}
