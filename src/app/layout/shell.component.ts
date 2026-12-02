import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../core/services/data.service';
import { PopupService } from '../core/services/popup.service';
import { MODULES } from '../core/models/modules';
import { PopupComponent } from '../shared/popup/popup.component';
import { ModulePanelComponent } from '../shared/module-panel/module-panel.component';
import { DashboardPanelComponent } from '../features/dashboard/dashboard-panel.component';
import { CheckInOutPanelComponent } from '../features/checkinout/checkinout-panel.component';
import { PosPanelComponent } from '../features/pos/pos-panel.component';
import { SchedulePanelComponent } from '../features/schedule/schedule-panel.component';
import { QueuePanelComponent } from '../features/queue/queue-panel.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    FormsModule,
    DecimalPipe,
    PopupComponent,
    ModulePanelComponent,
    DashboardPanelComponent,
    CheckInOutPanelComponent,
    PosPanelComponent,
    SchedulePanelComponent,
    QueuePanelComponent,
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  data = inject(DataService);
  popup = inject(PopupService);
  modules = MODULES;

  openDashboard(): void {
    this.popup.open('dashboard');
  }

  openSystem(): void {
    this.popup.open('system');
  }

  async resetData(): Promise<void> {
    if (!confirm('รีเซ็ตข้อมูลกลับเป็น Data JSON เริ่มต้น?')) return;
    await this.data.resetToSeed();
    alert('รีเซ็ตเรียบร้อย');
  }

  exportAll(): void {
    this.data.exportAll();
  }

  async importAll(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      await this.data.importAll(file);
      alert('Import Full System สำเร็จ');
    } catch {
      alert('ไฟล์ไม่ถูกต้อง');
    }
    input.value = '';
  }
}
