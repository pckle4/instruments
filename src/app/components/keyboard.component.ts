import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../services/audio.service';
import { KEYBOARD_MAP } from '../constants/keyboard-map.constants';

@Component({
  selector: 'app-keyboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="keyboard-wrapper glass-panel">
      <svg viewBox="0 0 294 110" preserveAspectRatio="xMidYMid meet" class="harmonium-svg">
          <polygon points="0,0 14,0 14,50 21,50 21,100 0,100 0,0 " 
              [class.active]="isActive('\`')" class="white" (mousedown)="play('\`')" (mouseup)="stop('\`')" (mouseleave)="stop('\`')" (touchstart)="play('\`', $event)" (touchend)="stop('\`', $event)" (touchcancel)="stop('\`', $event)" />
          <polygon points="21,50 28,50 28,0 35,0 35,50 42,50 42,100 21,100 21,50 " 
              [class.active]="isActive('q')" class="white" (mousedown)="play('q')" (mouseup)="stop('q')" (mouseleave)="stop('q')" (touchstart)="play('q', $event)" (touchend)="stop('q', $event)" (touchcancel)="stop('q', $event)" />
          <polygon points="42,50 49,50 49,0 63,0 63,100 42,100 42,50 " 
              [class.active]="isActive('w')" class="white" (mousedown)="play('w')" (mouseup)="stop('w')" (mouseleave)="stop('w')" (touchstart)="play('w', $event)" (touchend)="stop('w', $event)" (touchcancel)="stop('w', $event)" />
          <polygon points="63,0 77,0 77,50 84,50 84,100 63,100 63,0 " 
              [class.active]="isActive('e')" class="white" (mousedown)="play('e')" (mouseup)="stop('e')" (mouseleave)="stop('e')" (touchstart)="play('e', $event)" (touchend)="stop('e', $event)" (touchcancel)="stop('e', $event)" />
          <polygon points="84,50 91,50 91,0 98,0 98,50 105,50 105,100 84,100 84,50 " 
              [class.active]="isActive('r')" class="white" (mousedown)="play('r')" (mouseup)="stop('r')" (mouseleave)="stop('r')" (touchstart)="play('r', $event)" (touchend)="stop('r', $event)" (touchcancel)="stop('r', $event)" />
          <polygon points="105,50 112,50 112,0 126,0 126,100 105,100 105,50 " 
              [class.active]="isActive('t')" class="white" (mousedown)="play('t')" (mouseup)="stop('t')" (mouseleave)="stop('t')" (touchstart)="play('t', $event)" (touchend)="stop('t', $event)" (touchcancel)="stop('t', $event)" />
          <polygon points="126,0 140,0 140,50 147,50 147,100 126,100 126,0 " 
              [class.active]="isActive('y')" class="white" (mousedown)="play('y')" (mouseup)="stop('y')" (mouseleave)="stop('y')" (touchstart)="play('y', $event)" (touchend)="stop('y', $event)" (touchcancel)="stop('y', $event)" />
          <polygon points="147,50 154,50 154,0 161,0 161,50 168,50 168,100 147,100 147,50 " 
              [class.active]="isActive('u')" class="white" (mousedown)="play('u')" (mouseup)="stop('u')" (mouseleave)="stop('u')" (touchstart)="play('u', $event)" (touchend)="stop('u', $event)" (touchcancel)="stop('u', $event)" />
          <polygon points="168,50 175,50 175,0 182,0 182,50 189,50 189,100 168,100 168,50 " 
              [class.active]="isActive('i')" class="white" (mousedown)="play('i')" (mouseup)="stop('i')" (mouseleave)="stop('i')" (touchstart)="play('i', $event)" (touchend)="stop('i', $event)" (touchcancel)="stop('i', $event)" />
          <polygon points="189,50 196,50 196,0 210,0 210,100 189,100 189,50 " 
              [class.active]="isActive('o')" class="white" (mousedown)="play('o')" (mouseup)="stop('o')" (mouseleave)="stop('o')" (touchstart)="play('o', $event)" (touchend)="stop('o', $event)" (touchcancel)="stop('o', $event)" />
          <polygon points="210,0 224,0 224,50 231,50 231,100 210,100 210,0 " 
              [class.active]="isActive('p')" class="white" (mousedown)="play('p')" (mouseup)="stop('p')" (mouseleave)="stop('p')" (touchstart)="play('p', $event)" (touchend)="stop('p', $event)" (touchcancel)="stop('p', $event)" />
          <polygon points="231,50 238,50 238,0 245,0 245,50 252,50 252,100 231,100 231,50 " 
              [class.active]="isActive('[')" class="white" (mousedown)="play('[')" (mouseup)="stop('[')" (mouseleave)="stop('[')" (touchstart)="play('[', $event)" (touchend)="stop('[', $event)" (touchcancel)="stop('[', $event)" />
          <polygon points="252,50 259,50 259,0 273,0 273,100 252,100 252,50 " 
              [class.active]="isActive(']')" class="white" (mousedown)="play(']')" (mouseup)="stop(']')" (mouseleave)="stop(']')" (touchstart)="play(']', $event)" (touchend)="stop(']', $event)" (touchcancel)="stop(']', $event)" />
          <polygon points="273,0 294,0 294,100 273,100 273,0 " 
              [class.active]="isActive('\\\\')" class="white" (mousedown)="play('\\\\')" (mouseup)="stop('\\\\')" (mouseleave)="stop('\\\\')" (touchstart)="play('\\\\', $event)" (touchend)="stop('\\\\', $event)" (touchcancel)="stop('\\\\', $event)" />

          <polygon points="14,0 28,0 28,50 14,50 14,0 " 
              [class.active]="isActive('1')" class="black" (mousedown)="play('1')" (mouseup)="stop('1')" (mouseleave)="stop('1')" (touchstart)="play('1', $event)" (touchend)="stop('1', $event)" (touchcancel)="stop('1', $event)" />
          <polygon points="35,0 49,0 49,50 35,50 35,0 " 
              [class.active]="isActive('2')" class="black" (mousedown)="play('2')" (mouseup)="stop('2')" (mouseleave)="stop('2')" (touchstart)="play('2', $event)" (touchend)="stop('2', $event)" (touchcancel)="stop('2', $event)" />
          <polygon points="77,0 91,0 91,50 77,50 77,0 " 
              [class.active]="isActive('4')" class="black" (mousedown)="play('4')" (mouseup)="stop('4')" (mouseleave)="stop('4')" (touchstart)="play('4', $event)" (touchend)="stop('4', $event)" (touchcancel)="stop('4', $event)" />
          <polygon points="98,0 112,0 112,50 98,50 98,0 " 
              [class.active]="isActive('5')" class="black" (mousedown)="play('5')" (mouseup)="stop('5')" (mouseleave)="stop('5')" (touchstart)="play('5', $event)" (touchend)="stop('5', $event)" (touchcancel)="stop('5', $event)" />
          <polygon points="140,0 154,0 154,50 140,50 140,0 " 
              [class.active]="isActive('7')" class="black" (mousedown)="play('7')" (mouseup)="stop('7')" (mouseleave)="stop('7')" (touchstart)="play('7', $event)" (touchend)="stop('7', $event)" (touchcancel)="stop('7', $event)" />
          <polygon points="161,0 175,0 175,50 161,50 161,0 " 
              [class.active]="isActive('8')" class="black" (mousedown)="play('8')" (mouseup)="stop('8')" (mouseleave)="stop('8')" (touchstart)="play('8', $event)" (touchend)="stop('8', $event)" (touchcancel)="stop('8', $event)" />
          <polygon points="182,0 196,0 196,50 182,50 182,0 " 
              [class.active]="isActive('9')" class="black" (mousedown)="play('9')" (mouseup)="stop('9')" (mouseleave)="stop('9')" (touchstart)="play('9', $event)" (touchend)="stop('9', $event)" (touchcancel)="stop('9', $event)" />
          <polygon points="224,0 238,0 238,50 224,50 224,0 " 
              [class.active]="isActive('-')" class="black" (mousedown)="play('-')" (mouseup)="stop('-')" (mouseleave)="stop('-')" (touchstart)="play('-', $event)" (touchend)="stop('-', $event)" (touchcancel)="stop('-', $event)" />
          <polygon points="245,0 259,0 259,50 245,50 245,0 " 
              [class.active]="isActive('=')" class="black" (mousedown)="play('=')" (mouseup)="stop('=')" (mouseleave)="stop('=')" (touchstart)="play('=', $event)" (touchend)="stop('=', $event)" (touchcancel)="stop('=', $event)" />

          <text x="7" y="90" class="key-text">\`</text>
          <text x="28" y="90" class="key-text">Q</text>
          <text x="49" y="90" class="key-text">W</text>
          <text x="70" y="90" class="key-text">E</text>
          <text x="91" y="90" class="key-text">R</text>
          <text x="112" y="90" class="key-text">T</text>
          <text x="133" y="90" class="key-text">Y</text>
          <text x="154" y="90" class="key-text">U</text>
          <text x="175" y="90" class="key-text">I</text>
          <text x="196" y="90" class="key-text">O</text>
          <text x="217" y="90" class="key-text">P</text>
          <text x="238" y="90" class="key-text">[</text>
          <text x="259" y="90" class="key-text">]</text>
          <text x="280" y="90" class="key-text">\\</text>

          <text x="21" y="40" class="key-text-black">1</text>
          <text x="42" y="40" class="key-text-black">2</text>
          <text x="84" y="40" class="key-text-black">4</text>
          <text x="105" y="40" class="key-text-black">5</text>
          <text x="147" y="40" class="key-text-black">7</text>
          <text x="168" y="40" class="key-text-black">8</text>
          <text x="189" y="40" class="key-text-black">9</text>
          <text x="231" y="40" class="key-text-black">-</text>
          <text x="252" y="40" class="key-text-black">=</text>

          <text x="70" y="105" class="note-text">C</text>
          <text x="91" y="105" class="note-text">D</text>
          <text x="112" y="105" class="note-text">E</text>
          <text x="133" y="105" class="note-text">F</text>
          <text x="154" y="105" class="note-text">G</text>
          <text x="175" y="105" class="note-text">A</text>
          <text x="196" y="105" class="note-text">B</text>
      </svg>
    </div>
  `,
  styles: [`
    .keyboard-wrapper {
      padding: 16px;
      margin-top: 24px;
      display: flex;
      justify-content: center;
      background: linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%);
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .harmonium-svg {
      width: 100%;
      height: auto;
      max-width: 800px;
      filter: drop-shadow(0 15px 25px rgba(0,0,0,0.5));
      touch-action: none;
    }
    polygon {
      stroke: #1a1a1a;
      stroke-width: 0.5;
      cursor: pointer;
      transition: fill 0.05s ease-out;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }
    .white {
      fill: #f4f4f4;
    }
    .black {
      fill: #222;
    }
    .white:hover {
      fill: #e0e0e0;
    }
    .black:hover {
      fill: #333;
    }
    .white.active {
      fill: var(--active-key-white);
    }
    .black.active {
      fill: var(--active-key-black);
    }
    text {
      font-family: 'Outfit', sans-serif;
      font-size: 6px;
      text-anchor: middle;
      pointer-events: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .key-text { fill: #888; }
    .key-text-black { fill: #aaa; }
    .note-text {
      fill: var(--accent-color);
      font-weight: bold;
      font-size: 7px;
    }
  `]
})
export class KeyboardComponent {
  activeKeys = new Set<string>();

  constructor(private audio: AudioService) {}

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.repeat) return;
    const key = event.key;
    if (KEYBOARD_MAP[key] !== undefined) {
      this.play(key);
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    const key = event.key;
    if (KEYBOARD_MAP[key] !== undefined) {
      this.stop(key);
    }
  }

  isActive(key: string): boolean {
    return this.activeKeys.has(key) || this.activeKeys.has(key.toUpperCase());
  }

  play(key: string, event?: Event) {
    if (event) event.preventDefault();
    key = key.toLowerCase();
    const note = KEYBOARD_MAP[key];
    if (note !== undefined && !this.activeKeys.has(key)) {
      this.activeKeys.add(key);
      this.audio.noteOn(note);
    }
  }

  stop(key: string, event?: Event) {
    if (event) event.preventDefault();
    key = key.toLowerCase();
    const note = KEYBOARD_MAP[key];
    if (note !== undefined && this.activeKeys.has(key)) {
      this.activeKeys.delete(key);
      this.audio.noteOff(note);
    }
  }
}
