# Aurora Grand · Hotel Management (Angular 19)

ระบบจัดการโรงแรม — **ทุกเมนูเปิดเป็น Popup** · ข้อมูลจาก **Data JSON** ครบระบบ

## รันโปรเจกต์

```bash
cd Desktop/hotel-management
npm start
```

เปิด [http://localhost:4200](http://localhost:4200)

## เมนู (Popup)

| Menu | รายละเอียด |
|------|------------|
| Dashboard | KPI, arrivals, housekeeping, payments |
| Room Management | ห้องพัก / สถานะ / ราคา |
| Reservation / Booking | การจองโรงแรม |
| Check-In / Out | เช็คอิน-เอาท์ + อัปเดตห้อง |
| Guest Management | แขก / VIP |
| Employees | พนักงาน |
| Work Schedule | ตารางกะ Day / Afternoon / Night |
| Billing & Payment | บิล + ledger |
| Housekeeping | งานแม่บ้าน |
| Restaurant / POS | สั่งอาหาร + ออเดอร์ |
| Queue | คิว Front desk / Spa / Restaurant |
| Treatment Rooms | ห้องสปา / ทรีตเมนต์ |
| Import / Export | Full System JSON + ทุกเมนู |

## Data JSON

- Seed: `src/assets/data/system-data.json`
- Runtime: `localStorage` key `aurora-hotel-system-data`
- ทุกโมดูลมี **Import / Export JSON** ใน Popup
- เมนู System รองรับ Export/Import ทั้งระบบ และ Reset to Seed
