# ATHLETIX — Backend

Express.js (ES Modules) + **PostgreSQL** + **Prisma ORM** + Socket.IO.
Arxitektura: `routes → controllers → services → Prisma (config/db.js)`.

## Talablar
- Node.js **>= 20.19** (Prisma 7 talabi)
- PostgreSQL 14+

## Ishga tushirish
```bash
cd backend
npm install                # postinstall: prisma generate
cp .env.example .env       # DATABASE_URL, JWT_SECRET va SMTP ma'lumotlarini to'ldiring
createdb athletix          # yoki: psql -c "CREATE DATABASE athletix;"
npm run db:deploy          # migratsiyalarni qo'llaydi (prisma migrate deploy)
npm run db:check           # ulanish va jadvallarni tekshiradi
npm run dev                # http://localhost:5000
```

Frontend: `cd frontend && npm install && npm run dev` (`NEXT_PUBLIC_API_URL=http://localhost:5000`).

## Email tasdiqlash va Telegram bot
- Ro'yxatdan o'tishda emailga 6 xonali tasdiqlash kodi yuboriladi; kod tasdiqlanmaguncha kirish mumkin emas. Eski, tasdiqlanmagan akkauntlar ham login paytida yangi kod so'rashi mumkin.
- Gmail uchun `SMTP_HOST=smtp.gmail.com`, port `587`, `SMTP_SECURE=false`; `SMTP_USER` ga Gmail manzilingizni va `SMTP_PASS` ga Google App Password'ni `.env` ga kiriting. `SMTP_FROM` ixtiyoriy. Boshqa SMTP ishlatsangiz host/portni o'zgartiring. Hisob ma'lumotlari bo'lmasa, ro'yxatdan o'tish kodi yuborilmaydi.
- Parolni tiklash kodi emailga yoki akkauntga ulangan Telegram botga yuboriladi. Telegramni saytning **Sozlamalar → Xavfsizlik** bo'limida yaratilgan kodni botga `/link KOD` qilib yuborib ulang.
- Bot `TELEGRAM_BOT_TOKEN` sozlanganida backend bilan birga ishga tushadi: `/start`, `/help`, `/link`, `/profile`, `/achievements`, `/competitions`, `/reset`.
- Yangi email/Telegram maydonlari va kod urinishlari uchun migratsiya qo'shilgan. Neon'da migratsiyadan oldin direct (poolersiz) `DATABASE_URL_UNPOOLED` ni sozlab, migratsiyani avval alohida branch'da sinang.

## Skriptlar
| Buyruq | Vazifasi |
|---|---|
| `npm run dev` / `npm start` | Serverni ishga tushirish |
| `npm run db:generate` | Prisma Client'ni qayta generatsiya qilish |
| `npm run db:migrate` | Dev: schema o'zgarganda yangi migratsiya yaratish (`prisma migrate dev`) |
| `npm run db:deploy` | Prod/CI: mavjud migratsiyalarni qo'llash |
| `npm run db:studio` | Prisma Studio |
| `npm run db:check` | PostgreSQL ulanishini va jadvallarni tekshirish |
| `npm run db:cleanup` | 90 kundan eski bildirishnomalar va muddati tugagan refresh token'larni o'chirish (Mongo TTL o'rniga; cron bilan ishga tushiring) |
| `npm test` | Jest testlari |

## Testlar
Bazasiz qismi har doim ishlaydi. Bazali qism **faqat** `localhost/127.0.0.1` yoki nomida `test` bor bazada ishlaydi, aks holda o'tkazib yuboriladi.
```bash
createdb athletix_test
DATABASE_URL=postgresql://postgres:<password>@localhost:5432/athletix_test npx prisma migrate deploy
DATABASE_URL=postgresql://postgres:<password>@localhost:5432/athletix_test npm test
```
(`NODE_ENV=test` bo'lganda `DATABASE_URL` berilmasa standart: `postgresql://postgres:postgres@127.0.0.1:5432/athletix_test`.)

## MongoDB → PostgreSQL xaritasi
- 15 ta Mongoose modeli → `prisma/schema.prisma` (ID: UUID; API'da `id` maydoni oldingidek string).
- Ichki (embedded) massivlar/obyektlar alohida jadvallarga ajratilgan:
  `Post.images/likes/reports` → `PostImage/PostLike/PostReport`; `CoachProfile.licenses/team.members/savedAthletes` → `CoachLicense/CoachTeamMember/SavedAthlete`;
  `Organization.teams` → `OrganizationTeam/OrganizationTeamAthlete`; `Conversation.participants/unreadCounts` → `ConversationParticipant` (`unreadCount`).
- `avatar/logo/banner/certificate {url, publicId}` → `*Url` / `*PublicId` ustunlari; foydalanuvchi uchun API javobi `utils/serializers.js` orqali eski shaklda (`avatar: {url, publicId}`, `fullName`) qaytadi.
- `sport`, `role`, `medal` va boshqa enum'lar → PostgreSQL enum. `experienceLevel` (`semi-pro` defisli) → `VARCHAR` + CHECK.
- Mongoose validatsiyalari → DB `CHECK` cheklovlari (`20261207000100_constraints`): o'ziga follow/taklif yo'q, musobaqa sanalari/yosh oralig'i, manfiy bo'lmagan hisoblagichlar, bo'y/tajriba chegaralari. Partial unique index: bir juftlikka faqat bitta `pending` `CoachInvitation`.
- Parol hash'i (bcrypt, cost 12) endi `services/auth.service.js` da (avval Mongoose pre-save hook).
- Mongo TTL indekslari → `npm run db:cleanup`.
- Mongo `text` indekslari **ko'chirilmagan**: qidiruv (Explore) bosqichida `ILIKE` / `pg_trgm` / Postgres full-text ishlatiladi.

## Muhim eslatmalar
- Yangi endpointlarni `routes → controllers → services` tartibida yozing; Prisma'ga faqat `services/` dan murojaat qiling.
- Foydalanuvchini o'qiyotganda `omit: { password: true }` ishlating (qarang: `services/user.service.js`); API javobida `toUserJSON()` ishlating.
- Modellardagi Mongoose maydon-validatsiyalari (uzunlik, enum) yangi endpointlar uchun Zod validatorlarida yozilishi kerak; DB faqat yuqoridagi asosiy cheklovlarni kafolatlaydi.
