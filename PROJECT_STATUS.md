# ATHLETIX — Loyiha holati

## Backend
- Express + **PostgreSQL + Prisma**, Socket.IO, `src/` ichida: config, controllers, services, middleware, routes, sockets, utils, validators. Prisma schema/migratsiyalar: `backend/prisma/` (batafsil: `backend/README.md`).
- Env: `PORT`, `CLIENT_URL`, `DATABASE_URL`, `JWT_SECRET`; email kodlari uchun SMTP, bot uchun `TELEGRAM_BOT_TOKEN`.
- Modellar Prisma schema'ga ko'chirilgan (15 ta asosiy + ichki massivlar uchun yordamchi jadvallar, jami 24 jadval): User, AthleteProfile, CoachProfile, Organization, Post, Comment, Follow, Achievement, Competition, CompetitionRegistration, Conversation, Message, Notification, CoachInvitation, RefreshToken (hozir ishlatilmaydi).
- Sportlar: Boxing, MMA, Football, Basketball, Tennis, Wrestling, Judo, Swimming, Athletics, Volleyball, Gymnastics, Weightlifting.

### Backend bosqichlari
- [x] Config soddalashtirish — 4 ta env o'zgaruvchi, bitta `JWT_SECRET`
- [x] **Authentication va Authorization** — quyida
- [x] Sportchi profili, qidiruv, musobaqa, yutuq va dashboard route'lari
- [ ] Murabbiy va tashkilotlar katalogi/API'lari

### Authentication (`/api/v1/auth`)
| Endpoint | Tavsif |
|---|---|
| `POST /register` | Ro'yxatdan o'tish. Rol: athlete (default) / coach / organization; **admin rad etiladi**. Emailga tasdiqlash kodi yuboradi |
| `POST /login` | Email/parol bilan kirish; email tasdiqlanmagan bo‘lsa kod so‘rashni taklif qiladi |
| `POST /verify-email` | 6 xonali email kodini tekshiradi va akkauntni faollashtiradi |
| `POST /resend-verification` | Tasdiqlash kodini qayta yuboradi |
| `POST /forgot-password`, `/reset-password` | Email yoki bog'langan Telegram orqali kod bilan parolni tiklaydi |
| `POST /telegram/link-code` | Sozlamalardan bir martalik bot ulash kodini oladi |
| `POST /logout` | Cookie'ni o'chiradi |
| `GET /me` | Joriy foydalanuvchi (`protect` talab qilinadi) |

- Parol: `services/auth.service.js` dagi bcrypt (cost 12); API javobida hech qachon chiqmaydi.
- JWT: `JWT_SECRET` bilan (HS256, 7 kun, user ID va auth versiyasi). **HttpOnly + SameSite=Lax cookie** `athletix_token` (production'da Secure). Javob body'sida token yo'q.
- `protect` — login qilmaganlarni bloklaydi (401). Foydalanuvchi, rol va ban holati har so'rovda bazadan olinadi: bloklangan/o'chirilgan foydalanuvchi tokeni darhol ishlamaydi.
- `authorize(...roles)` — athlete / coach / organization / admin rollarini tekshiradi (403). Ishlatilishi: `router.get('/x', protect, authorize('admin'), handler)`.
- Takroriy email/username: DB unique indekslar (Prisma P2002) → `errorHandler` orqali 409.
- Validatsiya: Zod (`validators/auth.validator.js`). Mavjud `authLimiter`, `sanitize`, Helmet, CORS, global limiter ishlatilgan; yangi security middleware qo'shilmagan.

### Backend bo'yicha eslatmalar
- Logout stateless: cookie o'chadi, lekin o'g'irlangan token 7 kungacha yaroqli (refresh token/blacklist yo'q). Ban va o'chirish esa darhol ta'sir qiladi.
- `register` va `login` bitta `authLimiter` hisoblagichini bo'lishadi (IP bo'yicha 15 daqiqada 20 urinish; muvaffaqiyatli kirishlar ham sanaladi).
- CSRF: faqat `SameSite=Lax` cookie + CORS (faqat `CLIENT_URL`) ishlaydi; alohida Origin tekshiruvi yo'q. Frontend va API turli *saytlarda* (domen) deploy qilinsa, qayta ko'rib chiqiladi.
- Admin hisobi faqat bazada to'g'ridan-to'g'ri yaratiladi. `npm run seed` skripti package.json'da bor, lekin `src/utils/seed.js` fayli hali yo'q.
- Register profil hujjatini (AthleteProfile va h.k.) yaratmaydi — profil bosqichida qilinadi.
- Parol qoidasi: kamida 8 belgi, kamida bitta harf va raqam, ko'pi bilan 72 bayt (bcrypt chegarasi).
- Email tasdiqlash/parol tiklash kodlari 10 daqiqa amal qiladi, DB'da HMAC xeshi saqlanadi, 5 ta xato urinishdan so'ng bekor qilinadi. Ishlatishdan avval SMTP env qiymatlarini sozlang.
- Telegram bot: `/start`, `/help`, `/link`, `/profile`, `/achievements`, `/competitions`, `/reset`; profilni ulash uchun Sozlamalardan olingan 8 xonali kod kerak.

### Tekshiruv holati (backend auth)
- Oxirgi tekshiruv: 3 suite, 36 test o'tdi; 15 ta bazali test xavfsiz lokal/test DB bo'lmagani uchun skip qilindi. Prisma schema validatsiyasi o'tdi.
- `20261209000000_email_otp_telegram_link` migratsiyasi yaratildi, lekin Neon branch'iga hali qo'llanmagan. Ishga tushirishdan oldin migratsiyani branch'da sinang va `DATABASE_URL_UNPOOLED` direct connection bilan qo'llang.
- Testlar: `backend/README.md` → «Testlar».

## Frontend (`frontend/`)
Stack: Next.js (App Router), TypeScript, Tailwind CSS 3, Lucide React, Axios. Boshqa kutubxona yo'q.

### Bosqichlar
- [x] **1-bosqich** — loyiha asosi, dizayn tokenlari (dark/light, lime accent), 3 tilli i18n (uz/ru/en), Landing Page
- [x] 2-bosqich — Login, Register, email tasdiqlash va parol tiklash interfeysi
- [ ] 3-bosqich — Athlete Dashboard (sidebar, navbar, statistika, yutuqlar, yangiliklar UI)
- [ ] 4-bosqich — Athlete Profile, Explore Athletes
- [ ] 5-bosqich — Competitions, Settings

### Tuzilma
- `src/app` — layout, sahifalar, `globals.css` (rang tokenlari)
- `src/components/ui` — Button, Logo, ThemeToggle, LanguageSwitcher
- `src/components/landing` — Navbar, Hero, About, Features, Benefits, Cta, Footer
- `src/components/providers` — I18nProvider
- `src/i18n` — `uz.ts` (asosiy), `ru.ts`, `en.ts` (uz tuzilishiga majburiy mos)
- `src/lib` — `api.ts` (Axios), `theme.ts`

### Qarorlar
- Til: cookie `athletix-locale` (standart `uz`); mavzu: `localStorage` `athletix-theme` (standart `dark`).
- i18n uchun tashqi kutubxona ishlatilmagan (yengil kontekst + lug'at).

### Tekshiruv holati
- `npm run typecheck` va `npm run build` muvaffaqiyatli; Next.js bir nechta lockfile borligi haqida ogohlantiradi.

## API INTEGRATION TODO
- [x] Auth: register/login/logout/me, email tasdiqlash va email/Telegram orqali parol tiklash.
- [x] Athlete profil, sportchilarni qidirish, musobaqalar ro'yxati/ro'yxatdan o'tish va yutuqlar API'lari.
- [ ] Sport yangiliklari manbasi — backendda model ham yo'q (aniqlash kerak).
- [x] Dashboard statistikasi API.
- [ ] Rasm yuklash — backendda ataylab kechiktirilgan.

## Ma'lum cheklovlar
- Murabbiy va tashkilotlar katalogi/API'lari hali yo'q; Telegram botni bog'lash uchun sayt sozlamalaridan kod olinadi.
- Hero'dagi profil kartasi — namuna UI (sahifada "Namuna ko'rinish" deb belgilangan), API ma'lumoti emas.
