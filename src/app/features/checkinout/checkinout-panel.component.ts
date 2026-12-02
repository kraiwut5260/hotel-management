import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ModulePanelComponent } from '../../shared/module-panel/module-panel.component';

@Component({
  selector: 'app-checkinout-panel',
  standalone: true,
  imports: [FormsModule, ModulePanelComponent],
  template: `
    <div class="quick">
      <h3>Quick Check-In / Check-Out</h3>
      <div class="row">
        <select [(ngModel)]="reservationId" name="reservationId">
          <option value="">เลือกการจอง</option>
          @for (r of reservations; track r['id']) {
            <option [value]="r['id']">
              {{ r['id'] }} · {{ r['guestName'] }} · Rm {{ r['roomNumber'] }} ({{ r['status'] }})
            </option>
          }
        </select>
        <button type="button" class="btn in" (click)="doCheck('CheckIn')">Check-In</button>
        <button type="button" class="btn out" (click)="doCheck('CheckOut')">Check-Out</button>
      </div>
      @if (message()) {
        <p class="msg">{{ message() }}</p>
      }
    </div>
    <app-module-panel [module]="cioModule" />
  `,
  styles: `
    .quick {
      background: linear-gradient(135deg, #ecfeff, #f0fdfa);
      border: 1px solid #cce8ea;
      border-radius: 14px;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    h3 { margin: 0 0 0.7rem; color: #134e4a; }
    .row { display: flex; flex-wrap: wrap; gap: 0.55rem; }
    select {
      flex: 1;
      min-width: 220px;
      border: 1px solid #b6d4d6;
      border-radius: 10px;
      padding: 0.55rem 0.7rem;
      font: inherit;
      background: #fff;
    }
    .btn {
      border: none;
      border-radius: 10px;
      padding: 0.55rem 1rem;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      color: #fff;
    }
    .in { background: #0f766e; }
    .out { background: #b45309; }
    .msg { margin: 0.7rem 0 0; color: #0f766e; font-weight: 600; }
  `,
})
export class CheckInOutPanelComponent {
  private data = inject(DataService);
  reservationId = '';
  message = signal('');

  cioModule = {
    id: 'checkinout',
    title: 'Check-In / Check-Out',
    titleTh: 'เช็คอิน / เช็คเอาท์',
    icon: 'door',
    collection: 'checkInOuts' as const,
    description: 'บันทึกเข้า-ออก',
    accent: '#0f766e',
    fields: [
      { key: 'id', label: 'ID', required: true },
      { key: 'reservationId', label: 'Reservation' },
      { key: 'guestName', label: 'Guest' },
      { key: 'roomNumber', label: 'Room' },
      { key: 'type', label: 'Type', type: 'select' as const, options: ['CheckIn', 'CheckOut'] },
      { key: 'datetime', label: 'Date/Time' },
      { key: 'staffName', label: 'Staff' },
      { key: 'keyCard', label: 'Key card' },
      { key: 'status', label: 'Status', type: 'select' as const, options: ['Scheduled', 'Completed', 'Cancelled'] },
      { key: 'notes', label: 'Notes' },
    ],
  };

  get reservations() {
    return this.data.list('reservations');
  }

  doCheck(type: 'CheckIn' | 'CheckOut'): void {
    const r = this.reservations.find((x) => x['id'] === this.reservationId);
    if (!r) {
      this.message.set('กรุณาเลือกการจอง');
      return;
    }
    const status = type === 'CheckIn' ? 'CheckedIn' : 'CheckedOut';
    this.data.upsert('reservations', { ...r, status });
    if (r['roomId']) {
      const room = this.data.list('rooms').find((x) => x['id'] === r['roomId']);
      if (room) {
        this.data.upsert('rooms', {
          ...room,
          status: type === 'CheckIn' ? 'Occupied' : 'Dirty',
        });
      }
    }
    this.data.upsert('checkInOuts', {
      id: `CIO-${Date.now().toString(36).toUpperCase()}`,
      reservationId: r['id'],
      guestName: r['guestName'],
      roomNumber: r['roomNumber'],
      type,
      datetime: new Date().toISOString(),
      staffId: 'EMP-003',
      staffName: 'Naree Sook',
      keyCard: `KC-${r['roomNumber']}`,
      status: 'Completed',
      notes: '',
    });
    this.message.set(`${type} สำเร็จ · ${r['guestName']} · Room ${r['roomNumber']}`);
    this.reservationId = '';
  }
}
