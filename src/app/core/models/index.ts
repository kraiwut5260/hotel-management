export type CollectionKey =
  | 'rooms'
  | 'guests'
  | 'reservations'
  | 'checkInOuts'
  | 'employees'
  | 'schedules'
  | 'billings'
  | 'payments'
  | 'housekeeping'
  | 'menuItems'
  | 'posOrders'
  | 'queues'
  | 'treatmentRooms';

export interface HotelMeta {
  hotelName: string;
  version: string;
  currency: string;
  timezone: string;
  updatedAt: string;
}

export interface SystemData {
  meta: HotelMeta;
  rooms: Record<string, unknown>[];
  guests: Record<string, unknown>[];
  reservations: Record<string, unknown>[];
  checkInOuts: Record<string, unknown>[];
  employees: Record<string, unknown>[];
  schedules: Record<string, unknown>[];
  billings: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  housekeeping: Record<string, unknown>[];
  menuItems: Record<string, unknown>[];
  posOrders: Record<string, unknown>[];
  queues: Record<string, unknown>[];
  treatmentRooms: Record<string, unknown>[];
}

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  options?: string[];
  required?: boolean;
}

export interface ModuleDef {
  id: string;
  title: string;
  titleTh: string;
  icon: string;
  collection: CollectionKey;
  description: string;
  fields: FieldDef[];
  accent: string;
}
