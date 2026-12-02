import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-dashboard-panel',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="grid">
      @for (card of cards; track card.label) {
        <article class="stat" [style.--c]="card.color">
          <p>{{ card.label }}</p>
          <strong>{{ card.value }}</strong>
        </article>
      }
    </div>

    <div class="panels">
      <section>
        <h3>Today arrivals / departures</h3>
        <ul>
          @for (r of arrivals; track r['id']) {
            <li>
              <span>{{ r['guestName'] }} · Rm {{ r['roomNumber'] }}</span>
              <em>{{ r['status'] }}</em>
            </li>
          }
        </ul>
      </section>
      <section>
        <h3>Housekeeping alerts</h3>
        <ul>
          @for (h of hk; track h['id']) {
            <li>
              <span>Rm {{ h['roomNumber'] }} · {{ h['task'] }}</span>
              <em>{{ h['priority'] }}</em>
            </li>
          }
        </ul>
      </section>
      <section>
        <h3>Recent payments</h3>
        <ul>
          @for (p of payments; track p['id']) {
            <li>
              <span>{{ p['guestName'] }}</span>
              <em>{{ $any(p['amount']) | currency: 'THB':'symbol-narrow':'1.0-0' }}</em>
            </li>
          }
        </ul>
      </section>
    </div>
    <p class="meta">Updated {{ data.data()?.meta?.updatedAt | date: 'medium' }}</p>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .stat {
      background: #fff;
      border: 1px solid #e2ecef;
      border-radius: 14px;
      padding: 0.9rem 1rem;
      border-top: 3px solid var(--c, #0d9488);
    }
    .stat p { margin: 0; color: #5d747d; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .stat strong { display: block; margin-top: 0.35rem; font-size: 1.45rem; color: #12303a; font-family: 'Fraunces', serif; }
    .panels {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.85rem;
    }
    @media (max-width: 800px) {
      .panels { grid-template-columns: 1fr; }
    }
    section {
      background: #fff;
      border-radius: 14px;
      border: 1px solid #e2ecef;
      padding: 0.9rem 1rem;
    }
    h3 { margin: 0 0 0.7rem; font-size: 0.95rem; color: #1d3a44; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.55rem; }
    li { display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.88rem; color: #2c4650; }
    em { font-style: normal; color: #0f766e; font-weight: 700; font-size: 0.8rem; }
    .meta { margin: 1rem 0 0; color: #789; font-size: 0.8rem; }
  `,
})
export class DashboardPanelComponent {
  data = inject(DataService);

  get cards() {
    const s = this.data.stats();
    return [
      { label: 'Rooms', value: s.rooms, color: '#0d9488' },
      { label: 'Available', value: s.available, color: '#0284c7' },
      { label: 'Occupied', value: s.occupied, color: '#ca8a04' },
      { label: 'Bookings', value: s.reservations, color: '#7c3aed' },
      { label: 'Queue', value: s.queueWaiting, color: '#db2777' },
      { label: 'Revenue', value: `฿${s.revenue.toLocaleString()}`, color: '#16a34a' },
    ];
  }

  get arrivals() {
    return this.data
      .list('reservations')
      .filter((r) => ['Confirmed', 'CheckedIn'].includes(String(r['status'])))
      .slice(0, 5);
  }

  get hk() {
    return this.data
      .list('housekeeping')
      .filter((h) => h['status'] !== 'Done')
      .slice(0, 5);
  }

  get payments() {
    return this.data.list('payments').slice(0, 5);
  }
}
