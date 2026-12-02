import { Injectable, signal } from '@angular/core';
import { ModuleDef } from '../models';

export type PopupKind = 'module' | 'dashboard' | 'pos' | 'schedule' | 'queue' | 'checkinout' | 'system';

export interface PopupState {
  open: boolean;
  kind: PopupKind;
  module?: ModuleDef;
}

@Injectable({ providedIn: 'root' })
export class PopupService {
  readonly state = signal<PopupState>({ open: false, kind: 'dashboard' });

  openModule(module: ModuleDef): void {
    this.state.set({ open: true, kind: 'module', module });
  }

  open(kind: Exclude<PopupKind, 'module'>): void {
    this.state.set({ open: true, kind });
  }

  close(): void {
    this.state.update((s) => ({ ...s, open: false }));
  }
}
