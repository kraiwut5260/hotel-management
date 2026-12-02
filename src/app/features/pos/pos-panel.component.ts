import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ModulePanelComponent } from '../../shared/module-panel/module-panel.component';
import { ModuleDef } from '../../core/models';

@Component({
  selector: 'app-pos-panel',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, ModulePanelComponent],
  template: `
    <div class="pos">
      <div class="menu">
        <h3>Menu · สั่งอาหาร</h3>
        <div class="items">
          @for (m of menu; track m['id']) {
            <button type="button" class="item" [disabled]="!m['available']" (click)="addItem(m)">
              <strong>{{ m['name'] }}</strong>
              <span>{{ $any(m['price']) | currency: 'THB':'symbol-narrow':'1.0-0' }}</span>
            </button>
          }
        </div>
      </div>
      <div class="cart">
        <h3>Order ticket</h3>
        <label>Table <input [(ngModel)]="table" name="table" /></label>
        <label>Room <input [(ngModel)]="roomNumber" name="room" placeholder="optional" /></label>
        <ul>
          @for (c of cart(); track c.name) {
            <li>{{ c.name }} x{{ c.qty }} · ฿{{ c.price * c.qty }}</li>
          } @empty {
            <li class="empty">แตะเมนูเพื่อเพิ่มรายการ</li>
          }
        </ul>
        <p class="total">Total ฿{{ cartTotal() }}</p>
        <button type="button" class="btn" (click)="submitOrder()" [disabled]="!cart().length">Send to kitchen</button>
      </div>
    </div>
    <app-module-panel [module]="ordersModule" />
  `,
  styles: `
    .pos {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    @media (max-width: 800px) { .pos { grid-template-columns: 1fr; } }
    .menu, .cart {
      background: #fff;
      border: 1px solid #e8d5c8;
      border-radius: 14px;
      padding: 0.9rem;
    }
    h3 { margin: 0 0 0.75rem; color: #7c2d12; }
    .items { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 0.5rem; }
    .item {
      border: 1px solid #f0e0d4;
      background: #fffaf7;
      border-radius: 12px;
      padding: 0.7rem;
      text-align: left;
      cursor: pointer;
      display: grid;
      gap: 0.25rem;
      font: inherit;
    }
    .item:disabled { opacity: 0.4; cursor: not-allowed; }
    .item strong { color: #1c1917; font-size: 0.88rem; }
    .item span { color: #c2410c; font-weight: 700; font-size: 0.82rem; }
    label { display: grid; gap: 0.25rem; font-size: 0.82rem; margin-bottom: 0.5rem; color: #57534e; }
    input { border: 1px solid #e7e5e4; border-radius: 8px; padding: 0.45rem 0.55rem; font: inherit; }
    ul { list-style: none; margin: 0.5rem 0; padding: 0; display: grid; gap: 0.35rem; min-height: 80px; }
    .empty { color: #a8a29e; }
    .total { font-weight: 800; color: #9a3412; font-size: 1.1rem; }
    .btn {
      width: 100%;
      border: none;
      background: #ea580c;
      color: #fff;
      border-radius: 10px;
      padding: 0.65rem;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .btn:disabled { opacity: 0.5; }
  `,
})
export class PosPanelComponent {
  private data = inject(DataService);
  table = 'T-01';
  roomNumber = '';
  cart = signal<{ name: string; price: number; qty: number }[]>([]);

  ordersModule: ModuleDef = {
    id: 'posOrders',
    title: 'POS Orders',
    titleTh: 'ออเดอร์ร้านอาหาร',
    icon: 'pos',
    collection: 'posOrders',
    description: 'ประวัติออเดอร์',
    accent: '#ea580c',
    fields: [
      { key: 'id', label: 'Order ID', required: true },
      { key: 'table', label: 'Table' },
      { key: 'roomNumber', label: 'Room' },
      { key: 'items', label: 'Items' },
      { key: 'subtotal', label: 'Subtotal', type: 'number' },
      { key: 'tax', label: 'Tax', type: 'number' },
      { key: 'total', label: 'Total', type: 'number' },
      { key: 'status', label: 'Status', type: 'select', options: ['Preparing', 'Served', 'Paid', 'Cancelled'] },
      { key: 'paymentMethod', label: 'Payment' },
      { key: 'datetime', label: 'Date/Time' },
      { key: 'cashier', label: 'Cashier' },
    ],
  };

  get menu() {
    return this.data.list('menuItems');
  }

  addItem(m: Record<string, unknown>): void {
    const name = String(m['name']);
    const price = Number(m['price']);
    const cur = [...this.cart()];
    const found = cur.find((c) => c.name === name);
    if (found) found.qty += 1;
    else cur.push({ name, price, qty: 1 });
    this.cart.set(cur);
  }

  cartTotal(): number {
    return this.cart().reduce((s, c) => s + c.price * c.qty, 0);
  }

  submitOrder(): void {
    const items = this.cart()
      .map((c) => `${c.name} x${c.qty}`)
      .join(', ');
    const subtotal = this.cartTotal();
    const tax = Math.round(subtotal * 0.07);
    this.data.upsert('posOrders', {
      id: `POS-${Date.now().toString(36).toUpperCase()}`,
      table: this.table,
      roomNumber: this.roomNumber,
      items,
      subtotal,
      tax,
      total: subtotal + tax,
      status: 'Preparing',
      paymentMethod: 'Pending',
      datetime: new Date().toISOString(),
      cashier: 'POS Terminal',
    });
    this.cart.set([]);
  }
}
