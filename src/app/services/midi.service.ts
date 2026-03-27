import { Injectable } from '@angular/core';
import { AudioService } from './audio.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MidiService {
  public midiSupported = new BehaviorSubject<boolean>(false);
  public midiAccess: any = null;
  public inputDevices = new BehaviorSubject<{id: string, name: string}[]>([]);
  public selectedDeviceId: string | null = null;

  constructor(private audio: AudioService) {}

  public requestAccess() {
    if (typeof navigator !== 'undefined' && navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess().then(
        (access: any) => this.onMidiSuccess(access),
        (err: any) => {
            console.warn('MIDI access denied or failed', err);
            this.midiSupported.next(false);
        }
      );
    } else {
        this.midiSupported.next(false);
    }
  }

  private onMidiSuccess(access: any) {
    this.midiSupported.next(true);
    this.midiAccess = access;
    
    this.updateDevices();

    this.midiAccess.onstatechange = () => {
        this.updateDevices();
    };
  }

  private updateDevices() {
    const devices: {id: string, name: string}[] = [];
    for (let input of this.midiAccess.inputs.values()) {
      devices.push({ id: input.id, name: `${input.name || 'Unknown'} by ${input.manufacturer || 'Unknown'}` });
      input.onmidimessage = (msg: any) => this.onMidiMessage(msg);
    }
    this.inputDevices.next(devices);
  }

  public setDevice(id: string) {
      this.selectedDeviceId = id;
  }

  private onMidiMessage(message: any) {
    if (this.selectedDeviceId && message.target.id !== this.selectedDeviceId) {
        return;
    }
    
    const command = message.data[0];
    const note = message.data[1];
    const velocity = (message.data.length > 2) ? message.data[2] : 0;

    switch (command) {
        case 144:
            if (velocity > 0) {
                this.audio.noteOn(note);
            } else {
                this.audio.noteOff(note);
            }
            break;
        case 128:
            this.audio.noteOff(note);
            break;
        case 176:
            if (note === 7) {
                this.audio.updateVolume((100 * velocity) / 127);
            }
            break;
    }
  }
}
