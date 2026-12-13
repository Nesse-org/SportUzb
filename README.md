# SportUzb (ATHLETIX)

SportUzb — sportchilar, murabbiylar va sport tashkilotlari uchun sport ijtimoiy platformasi. Loyiha Next.js frontend, Express API va PostgreSQL bazasidan iborat. Backend bazaga Prisma orqali ulanadi; PostgreSQL Neon yoki lokal serverda ishlashi mumkin.

## Loyiha qanday ishlaydi

1. Foydalanuvchi brauzerda Next.js frontend bilan ishlaydi.
2. Frontend so‘rovlarni `NEXT_PUBLIC_API_URL` orqali Express backend’ga yuboradi. Axios cookie’larni ham yuboradi.
3. Backend so‘rovlarni `/api/v1` ostida qabul qiladi. Yo‘nalishlar router → controller → service tartibida ishlaydi; Prisma esa ma’lumotlarni PostgreSQL’dan o‘qiydi yoki yozadi.
4. Kirishdan keyin backend JWT’ni `HttpOnly` cookie’da saqlaydi. Frontend tokenni JavaScript’dan o‘qimaydi; himoyalangan API so‘rovlarida cookie avtomatik yuboriladi.
5. Ro‘yxatdan o‘tish va parolni tiklash email kodlaridan foydalanadi. Telegram bot tokeni berilsa, akkauntni Telegram’ga ulash va bot buyruqlari ham yoqiladi.

## Texnologiyalar

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, Axios
- **Backend:** Node.js 20.19+, Express, Prisma 7, PostgreSQL, Socket.IO
- **Qo‘shimcha:** JWT, bcrypt, Zod, Brevo email API, Telegraf

## Hozirgi funksiyalar

- Ro‘yxatdan o‘tish, email tasdiqlash, login/logout va parolni tiklash
- Sportchi profillari, sportchilarni ko‘rish/qidirish va dashboard statistikasi
- Yutuqlar va musobaqalar ma’lumotlari
- Uzbek, rus va ingliz tillari; dark/light mavzu
- Telegram orqali akkauntni ulash va bot buyruqlari

Murabbiy va tashkilotlar katalogi/API’lari, rasm yuklash hamda ayrim real-time funksiyalar hali to‘liq tayyor emas. Ba’zi sahifalarda namuna ma’lumotlar bo‘lishi mumkin.

## Papkalar

```text
backend/
  prisma/                 # Prisma schema va DB migratsiyalari
  src/
    routes/               # API yo‘nalishlari
    controllers/          # HTTP so‘rov/javoblari
    services/             # Biznes mantiqi va DB chaqiruvlari
    middleware/           # Auth, validatsiya, limit va xatolar
    bots/                 # Telegram bot
    sockets/              # Socket.IO sozlamalari
  tests/                  # Backend testlari
frontend/
  src/app/                # Next.js sahifalari
  src/components/          # UI va sahifa komponentlari
  src/lib/api.ts           # Backend uchun Axios klienti
  src/i18n/                # Tarjimalar
```

## Lokal ishga tushirish

### Talablar

- Node.js **20.19 yoki yangiroq**
- PostgreSQL 14+

### 1. Backend va baza

Loyiha ildizida PowerShell orqali backend sozlama faylini yarating:

```powershell
Copy-Item backend\.env.example backend\.env
```

`backend\.env` faylida `DATABASE_URL` ni lokal PostgreSQL manzilingizga, `JWT_SECRET` ni 32+ belgili tasodifiy qiymatga sozlang. Email tasdiqlash/parolni tiklash uchun Brevo'dan olingan `BREVO_API_KEY` va Brevo'da tasdiqlangan `EMAIL_FROM` manzilini ham kiriting.

```powershell
cd backend
npm ci
npm run db:deploy
npm run dev
```

Backend odatda `http://localhost:5000` da ishlaydi.

### 2. Frontend

Yangi terminalda, loyiha ildizidan:

```powershell
Copy-Item frontend\.env.example frontend\.env.local
cd frontend
npm ci
npm run dev
```

Frontend `http://localhost:3000` da ochiladi. `frontend\.env.local` ichidagi `NEXT_PUBLIC_API_URL` backend manziliga mos bo‘lishi kerak (lokalda standart qiymat `http://localhost:5000`).

## API yo‘nalishlari

Barcha API yo‘llari `/api/v1` bilan boshlanadi:

| Yo‘l | Vazifasi |
|---|---|
| `/health` | Backend va DB ulanish holati |
| `/auth` | Ro‘yxatdan o‘tish, login, email tasdiqlash, parolni tiklash |
| `/athletes` | Sportchi profillari va qidiruv |
| `/achievements` | Sport yutuqlari |
| `/competitions` | Musobaqalar va ro‘yxatdan o‘tish |
| `/dashboard` | Dashboard statistikasi |

Masalan, health endpoint: `http://localhost:5000/api/v1/health`.

## Ma’lumotlar bazasi

Prisma schema `backend/prisma/schema.prisma` da, migratsiyalar `backend/prisma/migrations/` da saqlanadi.

- `npm run db:deploy` — mavjud migratsiyalarni qo‘llaydi.
- `npm run db:migrate` — lokal ishlab chiqishda yangi migratsiya yaratadi.
- Neon ishlatilganda, ilova uchun `DATABASE_URL` ni, migratsiyalar uchun esa pooler’siz direct ulanishni `DATABASE_URL_UNPOOLED` ga kiriting. Prisma migratsiya vaqtida `DATABASE_URL_UNPOOLED` ni afzal ko‘radi.
- Migratsiyani production bazaga qo‘llashdan oldin alohida branch’da sinab, to‘g‘ri baza tanlanganini tekshiring.

## Tekshiruvlar

Frontend:

```powershell
cd frontend
npm run typecheck
npm run build
```

Backend:

```powershell
cd backend
npm test
```

Bazaga bog‘liq backend testlari faqat xavfsiz lokal/test bazada ishlaydi; test sozlamalari uchun `backend/README.md` ni ko‘ring.

## Railway’da deploy

GitHub’dagi `main` branch’dan Railway’ga ikkita service ulang:

| Service | Root directory | Build | Start |
|---|---|---|---|
| Backend | `/backend` | `npm ci` (Railway avtomatik bajaradi) | `npm start` |
| Frontend | `/frontend` | `npm run build` | `npm start` |

Backend deployidan oldin `npm run db:deploy` ni ishga tushiring. Backend service’da `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, `CLIENT_URL`, `BREVO_API_KEY` va tasdiqlangan jo‘natuvchi emaili uchun `EMAIL_FROM` ni sozlang. `TELEGRAM_BOT_TOKEN` ixtiyoriy. Frontend service’da `NEXT_PUBLIC_API_URL` ni backend’ning HTTPS domeniga teng qiling; backend’dagi `CLIENT_URL` esa frontend’ning HTTPS domeni bo‘lsin. Domen yoki env qiymatlari o‘zgarsa, ikkala service’ni qayta deploy qiling.

Backend health check manzili: `/api/v1/health`.

## Muhim xavfsizlik eslatmasi

`backend/.env`, `frontend/.env.local` va boshqa maxfiy qiymatlarni GitHub’ga joylamang. Ular `.gitignore` orqali chetlatilgan. Deploy platformasining Variables/Environment Variables bo‘limidan sozlang.
