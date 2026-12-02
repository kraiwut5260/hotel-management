import { Component, OnInit, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModuleDef } from '../../core/models';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-module-panel',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toolbar">
      <input class="search" [(ngModel)]="query" name="query" placeholder="ค้นหา / Search..." />
      <div class="actions">
        <button type="button" class="btn primary" (click)="startCreate()">+ เพิ่ม</button>
        <button type="button" class="btn" (click)="exportJson()">Export JSON</button>
        <label class="btn file">
          Import JSON
          <input type="file" accept="application/json,.json" (change)="onImport($event)" hidden />
        </label>
      </div>
    </div>

    @if (editing()) {
      <form class="form-card" (ngSubmit)="save()">
        <div class="form-grid">
          @for (f of module().fields; track f.key) {
            <label>
              <span>{{ f.label }}</span>
              @if (f.type === 'select') {
                <select [(ngModel)]="form[f.key]" [name]="f.key" [required]="!!f.required">
                  <option value="">—</option>
                  @for (opt of f.options || []; track opt) {
                    <option [value]="opt">{{ opt }}</option>
                  }
                </select>
              } @else if (f.type === 'checkbox') {
                <input type="checkbox" [(ngModel)]="form[f.key]" [name]="f.key" />
              } @else if (f.type === 'number') {
                <input type="number" [(ngModel)]="form[f.key]" [name]="f.key" [required]="!!f.required" />
              } @else if (f.type === 'date') {
                <input type="date" [(ngModel)]="form[f.key]" [name]="f.key" />
              } @else {
                <input type="text" [(ngModel)]="form[f.key]" [name]="f.key" [required]="!!f.required" />
              }
            </label>
          }
        </div>
        <div class="form-actions">
          <button type="submit" class="btn primary">บันทึก</button>
          <button type="button" class="btn" (click)="cancelEdit()">ยกเลิก</button>
        </div>
      </form>
    }

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            @for (f of displayFields; track f.key) {
              <th>{{ f.label }}</th>
            }
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (row of filtered(); track row['id']) {
            <tr>
              @for (f of displayFields; track f.key) {
                <td>{{ formatCell(row[f.key]) }}</td>
              }
              <td class="row-actions">
                <button type="button" class="link" (click)="startEdit(row)">แก้ไข</button>
                <button type="button" class="link danger" (click)="remove(row)">ลบ</button>
              </td>
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="displayFields.length + 1" class="empty">ไม่มีข้อมูล</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <p class="hint">{{ filtered().length }} records · Import / Export ได้ทุกเมนู</p>
  `,
  styles: `
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .search {
      flex: 1;
      min-width: 180px;
      border: 1px solid #d5e0e4;
      border-radius: 12px;
      padding: 0.65rem 0.9rem;
      background: #fff;
      font: inherit;
    }
    .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .btn {
      border: 1px solid #d0dde2;
      background: #fff;
      border-radius: 11px;
      padding: 0.55rem 0.9rem;
      font: inherit;
      cursor: pointer;
      font-weight: 600;
      color: #1d3a44;
    }
    .btn.primary {
      background: #0f766e;
      border-color: #0f766e;
      color: #fff;
    }
    .btn.file { display: inline-flex; align-items: center; }
    .form-card {
      background: #fff;
      border: 1px solid #e0eaee;
      border-radius: 14px;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 0.75rem;
    }
    label { display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.82rem; color: #4a636c; }
    input, select {
      border: 1px solid #d5e0e4;
      border-radius: 10px;
      padding: 0.5rem 0.65rem;
      font: inherit;
      color: #123;
      background: #fbfcfd;
    }
    .form-actions { display: flex; gap: 0.5rem; margin-top: 0.9rem; }
    .table-wrap {
      overflow: auto;
      border-radius: 14px;
      border: 1px solid #e0eaee;
      background: #fff;
      max-height: 48vh;
    }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { padding: 0.7rem 0.85rem; text-align: left; border-bottom: 1px solid #eef3f5; white-space: nowrap; }
    th { position: sticky; top: 0; background: #f4f8f9; color: #3d5862; font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase; }
    .row-actions { display: flex; gap: 0.55rem; }
    .link { border: none; background: none; color: #0f766e; font-weight: 700; cursor: pointer; padding: 0; font: inherit; }
    .link.danger { color: #b91c1c; }
    .empty { text-align: center; color: #789; padding: 2rem !important; }
    .hint { margin: 0.75rem 0 0; color: #6a7f88; font-size: 0.82rem; }
  `,
})
export class ModulePanelComponent implements OnInit {
  private data = inject(DataService);
  module = input.required<ModuleDef>();
  query = '';
  editing = signal(false);
  form: Record<string, unknown> = {};
  private rowsSig = signal<Record<string, unknown>[]>([]);

  constructor() {
    effect(() => {
      this.module();
      this.reload();
    });
  }

  get displayFields() {
    return this.module().fields.slice(0, 6);
  }

  ngOnInit(): void {
    this.reload();
  }

  filtered(): Record<string, unknown>[] {
    const q = this.query.trim().toLowerCase();
    const rows = this.rowsSig();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }

  startCreate(): void {
    this.form = {};
    for (const f of this.module().fields) {
      this.form[f.key] = f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '';
    }
    this.editing.set(true);
  }

  startEdit(row: Record<string, unknown>): void {
    this.form = { ...row };
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  save(): void {
    this.data.upsert(this.module().collection, { ...this.form });
    this.editing.set(false);
    this.reload();
  }

  remove(row: Record<string, unknown>): void {
    if (!confirm(`ลบ ${row['id']} ?`)) return;
    this.data.remove(this.module().collection, String(row['id']));
    this.reload();
  }

  exportJson(): void {
    this.data.exportCollection(this.module().collection);
  }

  async onImport(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      await this.data.importCollection(this.module().collection, file);
      this.reload();
      alert('Import สำเร็จ');
    } catch {
      alert('ไฟล์ JSON ไม่ถูกต้อง');
    }
    input.value = '';
  }

  formatCell(v: unknown): string {
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (Array.isArray(v)) return v.join(', ');
    return v == null ? '' : String(v);
  }

  private reload(): void {
    this.rowsSig.set(this.data.list(this.module().collection));
  }
}
