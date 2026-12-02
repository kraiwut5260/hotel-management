import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CollectionKey, SystemData } from '../models';

const STORAGE_KEY = 'aurora-hotel-system-data';

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly dataSig = signal<SystemData | null>(null);
  readonly ready = signal(false);
  readonly data = this.dataSig.asReadonly();

  readonly stats = computed(() => {
    const d = this.dataSig();
    if (!d) {
      return {
        rooms: 0,
        available: 0,
        occupied: 0,
        reservations: 0,
        guests: 0,
        employees: 0,
        queueWaiting: 0,
        revenue: 0,
        dirtyRooms: 0,
        posOpen: 0,
      };
    }
    return {
      rooms: d.rooms.length,
      available: d.rooms.filter((r) => r['status'] === 'Available').length,
      occupied: d.rooms.filter((r) => r['status'] === 'Occupied').length,
      reservations: d.reservations.filter((r) =>
        ['Confirmed', 'CheckedIn'].includes(String(r['status']))
      ).length,
      guests: d.guests.length,
      employees: d.employees.filter((e) => e['status'] === 'Active').length,
      queueWaiting: d.queues.filter((q) => q['status'] === 'Waiting').length,
      revenue: d.payments.reduce((s, p) => s + Number(p['amount'] || 0), 0),
      dirtyRooms: d.rooms.filter((r) => r['status'] === 'Dirty').length,
      posOpen: d.posOrders.filter((o) =>
        ['Preparing', 'Served'].includes(String(o['status']))
      ).length,
    };
  });

  constructor(private http: HttpClient) {}

  async init(): Promise<void> {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      this.dataSig.set(JSON.parse(cached) as SystemData);
      this.ready.set(true);
      return;
    }
    const seed = await firstValueFrom(
      this.http.get<SystemData>('assets/data/system-data.json')
    );
    this.dataSig.set(seed);
    this.persist();
    this.ready.set(true);
  }

  list(key: CollectionKey): Record<string, unknown>[] {
    const d = this.dataSig();
    return d ? [...(d[key] as Record<string, unknown>[])] : [];
  }

  upsert(key: CollectionKey, row: Record<string, unknown>): void {
    const d = structuredClone(this.dataSig());
    if (!d) return;
    const arr = d[key] as Record<string, unknown>[];
    const id = String(row['id'] ?? '');
    const idx = arr.findIndex((x) => String(x['id']) === id);
    if (idx >= 0) arr[idx] = { ...arr[idx], ...row };
    else {
      if (!row['id']) row['id'] = this.nextId(key);
      arr.push(row);
    }
    d.meta.updatedAt = new Date().toISOString();
    this.dataSig.set(d);
    this.persist();
  }

  remove(key: CollectionKey, id: string): void {
    const d = structuredClone(this.dataSig());
    if (!d) return;
    (d[key] as Record<string, unknown>[]) = (
      d[key] as Record<string, unknown>[]
    ).filter((x) => String(x['id']) !== id);
    d.meta.updatedAt = new Date().toISOString();
    this.dataSig.set(d);
    this.persist();
  }

  replaceCollection(key: CollectionKey, rows: Record<string, unknown>[]): void {
    const d = structuredClone(this.dataSig());
    if (!d) return;
    (d[key] as Record<string, unknown>[]) = rows;
    d.meta.updatedAt = new Date().toISOString();
    this.dataSig.set(d);
    this.persist();
  }

  exportCollection(key: CollectionKey): void {
    this.downloadJson(`${key}.json`, this.list(key));
  }

  exportAll(): void {
    const d = this.dataSig();
    if (!d) return;
    this.downloadJson('hotel-system-full.json', d);
  }

  importCollection(key: CollectionKey, file: File): Promise<void> {
    return this.readJson(file).then((parsed) => {
      const rows = Array.isArray(parsed)
        ? (parsed as Record<string, unknown>[])
        : ((parsed as SystemData)[key] as Record<string, unknown>[]);
      if (!Array.isArray(rows)) throw new Error('Invalid JSON array');
      this.replaceCollection(key, rows);
    });
  }

  importAll(file: File): Promise<void> {
    return this.readJson(file).then((parsed) => {
      const data = parsed as SystemData;
      if (!data?.meta || !data?.rooms) throw new Error('Invalid full system JSON');
      this.dataSig.set(data);
      this.persist();
    });
  }

  resetToSeed(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY);
    this.ready.set(false);
    return this.init();
  }

  private nextId(key: CollectionKey): string {
    const prefix: Record<CollectionKey, string> = {
      rooms: 'RM',
      guests: 'G',
      reservations: 'RSV',
      checkInOuts: 'CIO',
      employees: 'EMP',
      schedules: 'SCH',
      billings: 'BILL',
      payments: 'PAY',
      housekeeping: 'HK',
      menuItems: 'MI',
      posOrders: 'POS',
      queues: 'Q',
      treatmentRooms: 'TR',
    };
    return `${prefix[key]}-${Date.now().toString(36).toUpperCase()}`;
  }

  private persist(): void {
    const d = this.dataSig();
    if (d) localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  }

  private downloadJson(filename: string, payload: unknown): void {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  private readJson(file: File): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(JSON.parse(String(reader.result)));
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }
}
