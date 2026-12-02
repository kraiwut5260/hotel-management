import { Component, inject } from '@angular/core';
import { DataService } from '../../core/services/data.service';
import { ModulePanelComponent } from '../../shared/module-panel/module-panel.component';
import { ModuleDef } from '../../core/models';

@Component({
  selector: 'app-queue-panel',
  standalone: true,
  imports: [ModulePanelComponent],
  template: `
    <div class="lanes">
      @for (status of statuses; track status) {
        <section>
          <h3>{{ status }}</h3>
          @for (q of byStatus(status); track q['id']) {
            <article [class.vip]="q['priority'] === 'VIP'">
              <strong>{{ q['ticket'] }}</strong>
              <span>{{ q['guestName'] }}</span>
              <em>{{ q['service'] }}</em>
              <div class="acts">
                @if (status === 'Waiting') {
                  <button type="button" (click)="advance(q, 'Called')">Call</button>
                }
                @if (status === 'Called') {
                  <button type="button" (click)="advance(q, 'InService')">Start</button>
                }
                @if (status === 'InService') {
                  <button type="button" (click)="advance(q, 'Done')">Done</button>
                }
              </div>
            </article>
          } @empty {
            <p class="empty">—</p>
          }
        </section>
      }
    </div>
    <app-module-panel [module]="queueModule" />
  `,
  styles: `
    .lanes {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.65rem;
      margin-bottom: 1rem;
    }
    @media (max-width: 900px) { .lanes { grid-template-columns: 1fr 1fr; } }
    section {
      background: #fff;
      border-radius: 14px;
      border: 1px solid #e9d5ff;
      padding: 0.75rem;
      min-height: 160px;
    }
    h3 {
      margin: 0 0 0.55rem;
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #7e22ce;
    }
    article {
      background: #faf5ff;
      border-radius: 10px;
      padding: 0.55rem 0.65rem;
      margin-bottom: 0.45rem;
      display: grid;
      gap: 0.15rem;
    }
    article.vip { outline: 2px solid #db2777; }
    strong { font-family: 'Fraunces', serif; font-size: 1.1rem; color: #3b0764; }
    span, em { font-size: 0.8rem; color: #6b7280; font-style: normal; }
    .acts button {
      margin-top: 0.35rem;
      border: none;
      background: #7c3aed;
      color: #fff;
      border-radius: 8px;
      padding: 0.3rem 0.55rem;
      font: inherit;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }
    .empty { color: #c4b5fd; margin: 0; }
  `,
})
export class QueuePanelComponent {
  private data = inject(DataService);
  statuses = ['Waiting', 'Called', 'InService', 'Done'];

  queueModule: ModuleDef = {
    id: 'queues',
    title: 'Queue',
    titleTh: 'คิวบริการ',
    icon: 'queue',
    collection: 'queues',
    description: 'คิวหน้าเคาน์เตอร์ / สปา / ร้านอาหาร',
    accent: '#7c3aed',
    fields: [
      { key: 'id', label: 'ID', required: true },
      { key: 'ticket', label: 'Ticket' },
      { key: 'guestName', label: 'Guest' },
      { key: 'service', label: 'Service' },
      { key: 'priority', label: 'Priority', type: 'select', options: ['Normal', 'VIP'] },
      { key: 'status', label: 'Status', type: 'select', options: ['Waiting', 'Called', 'InService', 'Done'] },
      { key: 'createdAt', label: 'Created' },
      { key: 'calledAt', label: 'Called' },
      { key: 'counter', label: 'Counter' },
    ],
  };

  byStatus(status: string) {
    return this.data.list('queues').filter((q) => q['status'] === status);
  }

  advance(q: Record<string, unknown>, status: string): void {
    const patch: Record<string, unknown> = { ...q, status };
    if (status === 'Called') {
      patch['calledAt'] = new Date().toISOString();
      patch['counter'] = patch['counter'] || 'Desk 1';
    }
    this.data.upsert('queues', patch);
  }
}
