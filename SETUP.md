# Xalq Murojaat — Ishga tushirish qo'llanmasi

## Talablar
- Node.js 18+
- PostgreSQL 14+

## 1. PostgreSQL ma'lumotlar bazasini tayyorlash

```sql
-- PostgreSQL'ga kiring va bazani yarating:
CREATE DATABASE xalq_murojaat;
```

## 2. Server sozlamalari

`server/.env` faylini tahrirlang (allaqachon yaratilgan):
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/xalq_murojaat
JWT_SECRET=xalq_murojaat_super_secret_key_2024_uz_gov
PORT=3001
ADMIN_LOGIN=admin
ADMIN_PASSWORD=admin123
```

## 3. Server kutubxonalarini o'rnatish

```bash
cd server
npm install
```

## 4. Frontend kutubxonalarini o'rnatish

```bash
# root papkada
npm install
```

## 5. Ishga tushirish

**Terminal 1 — Backend server:**
```bash
cd server
npm run dev
# yoki: node index.js
```

**Terminal 2 — Frontend (Vite):**
```bash
# root papkada
npm run dev
```

Brauzerda: http://localhost:5173

---

## Admin kirish
- Login: `admin`
- Parol: `admin123`
*(birinchi ishga tushganda avtomatik yaratiladi)*
