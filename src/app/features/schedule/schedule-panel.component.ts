import { Component, inject } from '@angular/core';
import { DataService } from '../../core/services/data.service';
import { ModulePanelComponent } from '../../shared/module-panel/module-panel.component';
import { ModuleDef } from '../../core/models';

@Component({
  selector: 'app-schedule-panel',
  standalone: true,
  imports: [ModulePanelComponent],
  template: `
    <div class="board">
      @for (shift of shifts; track shift) {
        <section>
          <h3>{{ shift }}</h3>
          @for (s of byShift(shift); track s['id']) {
            <article [class]="statusClass(s['status'])">
              <strong>{{ s['employeeName'] }}</strong>
              <span>{{ s['startTime'] }}–{{ s['endTime'] }}</span>
              <em>{{ s['department'] }} · {{ s['status'] }}</em>
            </article>
          } @empty {
            <p class="empty">ไม่มีตาราง</p>
          }
        </section>
      }
    </div>
    <app-module-panel [module]="scheduleModule" />
  `,
  styles: `
    .board {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    @media (max-width: 800px) { .board { grid-template-columns: 1fr; } }
    section {
      background: #fff;
      border: 1px solid #e7e5e4;
      border-radius: 14px;
      padding: 0.8rem;
      min-height: 140px;
    }
    h3 { margin: 0 0 0.6rem; font-size: 0.9rem; color: #a16207; text-transform: uppercase; letter-spacing: 0.06em; }
    article {
      display: grid;
      gap: 0.15rem;
      padding: 0.55rem 0.65rem;
      border-radius: 10px;
      margin-bottom: 0.45rem;
      background: #fffbeb;
      border-left: 3px solid #ca8a04;
    }
    article.onduty { background: #ecfdf5; border-left-color: #059669; }
    article.off { background: #f5f5f4; border-left-color: #a8a29e; opacity: 0.75; }
    strong { font-size: 0.88rem; color: #1c1917; }
    span, em { font-size: 0.78rem; color: #57534e; font-style: normal; }
    .empty { color: #a8a29e; font-size: 0.85rem; }
  `,
})
export class SchedulePanelComponent {
  private data = inject(DataService);
  shifts = ['Day', 'Afternoon', 'Night'];

  scheduleModule: ModuleDef = {
    id: 'schedules',
    title: 'Employee Schedule',
    titleTh: 'ตารางการทำงานของพนักงาน',
    icon: 'clock',
    collection: 'schedules',
    description: 'กะทำงานรายวัน',
    accent: '#ca8a04',
    fields: [
      { key: 'id', label: 'ID', required: true },
      { key: 'employeeName', label: 'Employee' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'shift', label: 'Shift', type: 'select', options: ['Day', 'Afternoon', 'Night'] },
      { key: 'startTime', label: 'Start' },
      { key: 'endTime', label: 'End' },
      { key: 'department', label: 'Department' },
      { key: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'OnDuty', 'Off', 'Absent'] },
    ],
  };

  byShift(shift: string) {
    return this.data.list('schedules').filter((s) => s['shift'] === shift);
  }

  statusClass(status: unknown): string {
    if (status === 'OnDuty') return 'onduty';
    if (status === 'Off') return 'off';
    return '';
  }
}
