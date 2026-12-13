import type { Locale } from "@/types";

const uz = {
  nav:{home:"Bosh sahifa",explore:"Sportchilar",competitions:"Musobaqalar",dashboard:"Boshqaruv",achievements:"Yutuqlar",settings:"Sozlamalar",login:"Kirish",register:"Boshlash",profile:"Profil",logout:"Chiqish"},
  common:{search:"Qidirish",all:"Barchasi",save:"Saqlash",cancel:"Bekor qilish",edit:"Tahrirlash",loading:"Yuklanmoqda...",view:"Ko‘rish",follow:"Kuzatish",following:"Kuzatilmoqda",back:"Orqaga",mock:"Namuna ma’lumot",noResults:"Natija topilmadi",clear:"Filtrlarni tozalash",coming:"Tez orada",register:"Ro‘yxatdan o‘tish"},
  landing:{eyebrow:"Sportdagi imkoniyatingizni oching",title:"Natijalaringiz gapirsin.",title2:"Kelajagingizni quring.",subtitle:"ATHLETIX — sportchilar, murabbiylar va tashkilotlarni birlashtiradigan professional sport tarmog‘i.",primary:"Profil yaratish",secondary:"Sportchilarni ko‘rish",trusted:"Barcha darajadagi sportchilar uchun",introEyebrow:"Bitta professional maydon",introTitle:"Sport faoliyatingiz uchun raqamli uy",introText:"Natijalarni hujjatlashtiring, obro‘ yarating va sizni keyingi bosqichga olib chiqadigan insonlar bilan bog‘laning.",sports:"Sport yo‘nalishlari",how:"ATHLETIX qanday ishlaydi",step1:"Profilingizni yarating",step1d:"Sport ma’lumotlari, bio va tajribangizni kiriting.",step2:"Natijalarni ko‘rsating",step2d:"Yutuqlar va musobaqalar tarixini bir joyda jamlang.",step3:"Imkoniyat toping",step3d:"Murabbiylar, jamoalar va sportchilar bilan bog‘laning.",athletes:"Sportchilar uchun",coaches:"Murabbiylar uchun",a1:"Tasdiqlangan sport portfeli",a2:"Yutuq va statistika tarixi",a3:"Professional shaxsiy brend",c1:"Aniq filtrlar bilan qidiruv",c2:"Nomzodlarni tez taqqoslash",c3:"Yangi iste’dodlarni kashf etish",featured:"Tavsiya etilgan sportchilar",featuredSub:"Intizom, rivojlanish va natijalarini ochiq namoyish qilayotgan sportchilar.",cta:"Sportdagi keyingi qadamingiz shu yerdan boshlanadi.",ctaSub:"Professional profilingizni bugun yarating.",footer:"Sport hamjamiyatini birlashtiruvchi professional platforma.",product:"Platforma",legal:"Huquqiy",privacy:"Maxfiylik",terms:"Shartlar",rights:"Barcha huquqlar himoyalangan."},
  auth:{welcome:"Xush kelibsiz",loginSub:"ATHLETIX hisobingizga kiring",email:"Email",password:"Parol",show:"Parolni ko‘rsatish",hide:"Parolni yashirish",remember:"Meni eslab qolish",forgot:"Parolni unutdingizmi?",forgotNote:"Parolni tiklash xizmati hozircha mavjud emas. Yordam uchun administratorga murojaat qiling.",signIn:"Kirish",noAccount:"Hisobingiz yo‘qmi?",create:"Hisob yaratish",join:"ATHLETIX’ga qo‘shiling",registerSub:"Sport faoliyatingiz uchun professional profil yarating",firstName:"Ism",lastName:"Familiya",username:"Username",role:"Hisob turi",athlete:"Sportchi",coach:"Murabbiy",organization:"Tashkilot",haveAccount:"Hisobingiz bormi?",minPassword:"Kamida 8 belgi, bitta harf va raqam",invalidEmail:"To‘g‘ri email kiriting",required:"Bu maydon majburiy",passwordRule:"Parol kamida 8 belgi, bitta harf va raqamdan iborat bo‘lsin",usernameRule:"3–30 ta kichik lotin harfi, raqam, nuqta yoki pastki chiziq",genericError:"Xatolik yuz berdi. Qayta urinib ko‘ring."},
  dashboard:{hello:"Xush kelibsiz",subtitle:"Sportdagi haftangizning qisqa ko‘rinishi.",complete:"Profil to‘liqligi",completeHint:"Ijtimoiy havola va so‘nggi natijangizni qo‘shing.",finish:"Profilni to‘ldirish",followers:"Kuzatuvchilar",views:"Profil ko‘rishlari",achievements:"Yutuqlar",competitions:"Musobaqalar",recentAchievements:"So‘nggi yutuqlar",recentPosts:"So‘nggi postlar",recommended:"Tavsiya etilgan sportchilar",upcoming:"Yaqin musobaqalar",activity:"Faollik",noPosts:"Hali postlar yo‘q. Birinchi yangiligingizni ulashing.",createPost:"Post yaratish"},
  profile:{title:"Sportchi profili",about:"Men haqimda",sport:"Sport turi",age:"Yosh",weight:"Vazn",height:"Bo‘y",location:"Joylashuv",experience:"Daraja",bio:"Biografiya",stats:"Statistika",competitionHistory:"Musobaqalar tarixi",social:"Ijtimoiy havolalar",editTitle:"Profilni tahrirlash",unavailable:"Profilni saqlash API’i hali mavjud emas. O‘zgarishlar faqat ushbu oynada ko‘rsatiladi.",wins:"G‘alabalar",podiums:"Podiumlar",years:"Yillik tajriba"},
  explore:{title:"Sportchilarni kashf eting",subtitle:"Maqsadingizga mos sportchilarni aniq mezonlar bilan toping.",placeholder:"Ism, username yoki sport...",filters:"Filtrlar",sport:"Sport",age:"Maksimal yosh",weight:"Maksimal vazn",experience:"Tajriba",location:"Joylashuv",sort:"Saralash",rating:"Reyting",youngest:"Yoshi bo‘yicha",name:"Ism bo‘yicha",results:"sportchi topildi"},
  competitions:{title:"Musobaqalar",subtitle:"Yaqin sport tadbirlarini toping va tayyorgarlikni rejalashtiring.",date:"Sana",location:"Manzil",participants:"Ishtirokchilar",details:"Batafsil",register:"Ishtirok etish",notice:"Ro‘yxatdan o‘tish API’i hali mavjud emas. Tugma faqat interfeys namunasidir.",upcoming:"Yaqin",completed:"Yakunlangan",prize:"Sovrin jamg‘armasi"},
  achievements:{title:"Yutuqlar",subtitle:"Sport yo‘lingizdagi eng muhim natijalar.",add:"Yutuq qo‘shish",gold:"Oltin",silver:"Kumush",bronze:"Bronza",history:"Yutuqlar tarixi",name:"Yutuq nomi",event:"Musobaqa",date:"Sana",medal:"Medal",notice:"Yutuqlar API’i hali mavjud emas. Forma namuna rejimida ishlaydi.",total:"Jami medallar"},
  settings:{title:"Sozlamalar",subtitle:"Hisobingiz va interfeys afzalliklarini boshqaring.",account:"Hisob",profile:"Profil",language:"Til",theme:"Mavzu",security:"Xavfsizlik",languageHint:"Interfeys tilini tanlang.",themeHint:"Ko‘rinish qurilmangizda saqlanadi.",dark:"Qorong‘i",light:"Yorug‘",securityHint:"Parolni almashtirish API’i hali mavjud emas.",delete:"Hisobni o‘chirish",deleteHint:"Bu amal hozircha mavjud emas."}
};
Object.assign(uz.common, { error: "Ma’lumotni yuklashda xatolik yuz berdi.", retry: "Qayta urinish", select: "Tanlang", previous: "Oldingi", next: "Keyingi" });
Object.assign(uz.landing, {
  resultsEyebrow: "SPORT NATIJALARI",
  resultsTitle: "So‘nggi natijalar",
  resultsSubtitle: "Bepul TheSportsDB manbasida mavjud bo‘lgan musobaqa natijalari.",
  resultsLoading: "So‘nggi natijalar yuklanmoqda...",
  resultsError: "Sport natijalarini yuklab bo‘lmadi.",
  resultsEmpty: "Hozircha natijalar mavjud emas.",
  resultsSource: "Manba: TheSportsDB",
  resultsDetails: "To‘liq natijalarni ko‘rish",
  resultsUnavailable: "Bepul manbada hozircha natija yo‘q",
  resultsPartialWarning: "Ba’zi sport natijalarini yuklab bo‘lmadi",
  resultsFinished: "YAKUNLANGAN",
  resultsSpotlight: "SO‘NGGI BELASHUV"
});
Object.assign(uz.profile, {
  verified: "Tasdiqlangan profil", yearsOld: "yosh", saved: "Profil saqlandi.", empty: "Sport profilingiz hali yaratilmagan. Uni to‘ldirish uchun tahrirlashni bosing.",
  birthDate: "Tug‘ilgan sana", country: "Davlat", city: "Shahar", weightCategory: "Vazn toifasi", experienceYears: "Tajriba (yil)", team: "Jamoa"
});
Object.assign(uz.explore, {
  minAge: "Eng kichik yosh", maxAge: "Eng katta yosh", weightCategory: "Vazn toifasi", recent: "Yaqinda qo‘shilgan", noAthletes: "Bu mezonlarga mos sportchi topilmadi.",
  level: { beginner: "Boshlovchi", amateur: "Havaskor", "semi-pro": "Yarim professional", professional: "Professional" }
});
Object.assign(uz.explore, {
  communityTab: "ATHLETIX sportchilari",
  famousTab: "Mashhur sportchilar",
  featuredTitle: "Mashhur sportchilar",
  featuredSubtitle: "TheSportsDB’da mavjud bo‘lgan sportchi profillari.",
  featuredEmpty: "Tavsiya ro‘yxatini hozircha yuklab bo‘lmadi. Sportchi ismini yozib qidiring.",
  featuredPartial: "Ayrim profillarni tashqi manbadan yuklab bo‘lmadi.",
  famousPlaceholder: "Masalan, Lionel Messi...",
  famousHint: "Mashhur sportchi ismini yozib qidiring.",
  famousMinimum: "Qidirish uchun kamida 2 ta harf yozing.",
  famousEmpty: "Bu so‘rov bo‘yicha mashhur sportchi topilmadi.",
  famousError: "Mashhur sportchilarni yuklab bo‘lmadi.",
  famousResults: "sportchi topildi",
  famousSource: "Ma’lumot manbasi: TheSportsDB",
  team: "Jamoa",
  country: "Davlat",
  position: "Pozitsiya"
});
Object.assign(uz.dashboard, { following: "Kuzatayotganlar" });
Object.assign(uz.profile, { notFound: "Sportchi topilmadi.", achievements: "Yutuqlar", gold: "Oltin medallar", competitions: "Musobaqalar" });
Object.assign(uz.achievements, { empty: "Hozircha yutuqlar qo‘shilmagan.", delete: "Yutuqni o‘chirish", place: "O‘rin (ixtiyoriy)", description: "Izoh (ixtiyoriy)" });
Object.assign(uz.competitions, {
  empty: "Mos musobaqalar topilmadi.", notFound: "Musobaqa topilmadi.", deadline: "Ro‘yxatdan o‘tish muddati",
  ageRange: "Yosh chegarasi", registered: "Musobaqaga muvaffaqiyatli ro‘yxatdan o‘tdingiz.", loginToRegister: "Ro‘yxatdan o‘tish uchun kiring",
  upcomingEvents: "Yaqinlashayotgan sport tadbirlari",
  upcomingEventsSubtitle: "TheSportsDB taqvimida mavjud bo‘lgan yaqin bellashuvlar.",
  upcomingPartial: "Ba’zi sport taqvimlarini yuklab bo‘lmadi.",
  upcomingError: "Yaqin musobaqalarni yuklab bo‘lmadi.",
  upcomingEmpty: "Hozircha taqvimda yaqin sport tadbirlari topilmadi.",
  upcomingSource: "Taqvim: TheSportsDB",
  communityResults: "ATHLETIX musobaqalari", sportsResults: "Yakunlangan musobaqalar natijalari",
  sportsResultsSubtitle: "Mavjud sport natijalari TheSportsDB manbasidan olinadi.",
  resultsEmpty: "Hozircha yakunlangan natijalar topilmadi.", resultsError: "Yakunlangan natijalarni yuklab bo‘lmadi."
});
Object.assign(uz.auth, {
  forgotNote: "Tiklash kodini email yoki ulangan Telegram bot orqali oling.",
  verificationSent: "Tasdiqlash kodi emailga yuborildi:",
  verificationRequired: "Email tasdiqlanmagan. Emaildagi kodni kiriting yoki yangisini yuboring.",
  verifyEmail: "Emailni tasdiqlash",
  code: "6 xonali kod",
  resendCode: "Kodni qayta yuborish",
  resendSent: "Agar akkaunt tasdiqlanmagan bo‘lsa, yangi kod yuborildi.",
  resetChannel: "Kodni olish usuli",
  emailChannel: "Email",
  telegramChannel: "Ulangan Telegram bot",
  sendCode: "Kodni yuborish",
  resetCodeSent: "Agar akkaunt topilsa, kod tanlangan kanalga yuborildi.",
  newPassword: "Yangi parol",
  resetPassword: "Parolni yangilash",
  passwordResetDone: "Parol yangilandi. Yangi parol bilan kiring.",
  backToLogin: "Kirishga qaytish"
});
Object.assign(uz.settings, {
  linkTelegram: "Telegram botni ulash",
  linkTelegramHint: "Bir martalik kod oling va uni botga /link KOD shaklida yuboring. Kod 10 daqiqa amal qiladi.",
  telegramLinkedCode: "Telegram ulash kodi"
});
type Dict = typeof uz;
const en: Dict = JSON.parse(JSON.stringify(uz));
Object.assign(en.nav,{home:"Home",explore:"Athletes",competitions:"Competitions",dashboard:"Dashboard",achievements:"Achievements",settings:"Settings",login:"Sign in",register:"Get started",profile:"Profile",logout:"Sign out"});
Object.assign(en.common,{search:"Search",all:"All",save:"Save",cancel:"Cancel",edit:"Edit",loading:"Loading...",view:"View",follow:"Follow",following:"Following",back:"Back",mock:"Sample data",noResults:"No results found",clear:"Clear filters",coming:"Coming soon",register:"Register"});
Object.assign(en.common, { error: "Could not load the data.", retry: "Try again", select: "Select", previous: "Previous", next: "Next" });
Object.assign(en.landing, {
  resultsEyebrow: "SPORTS RESULTS",
  resultsTitle: "Latest results",
  resultsSubtitle: "Event results currently available from the free TheSportsDB source.",
  resultsLoading: "Loading recent results...",
  resultsError: "Could not load sports results.",
  resultsEmpty: "No recent results are available right now.",
  resultsSource: "Source: TheSportsDB",
  resultsDetails: "Show full result",
  resultsUnavailable: "No results currently available from the free source for",
  resultsPartialWarning: "Some sports results could not be loaded",
  resultsFinished: "FINAL",
  resultsSpotlight: "JUST HAPPENED"
});
Object.assign(en.landing,{eyebrow:"Unlock your potential in sport",title:"Let your results speak.",title2:"Build what comes next.",subtitle:"ATHLETIX is the professional sports network connecting athletes, coaches, and organizations.",primary:"Create your profile",secondary:"Explore athletes",trusted:"Built for athletes at every level",introEyebrow:"One professional platform",introTitle:"A digital home for your sporting career",introText:"Document your results, build credibility, and connect with people who can take you further.",sports:"Sports categories",how:"How ATHLETIX works",step1:"Build your profile",step1d:"Add your sports data, biography, and experience.",step2:"Show your results",step2d:"Keep achievements and competition history in one place.",step3:"Find opportunity",step3d:"Connect with coaches, teams, and fellow athletes.",athletes:"For athletes",coaches:"For coaches",a1:"Verified sports portfolio",a2:"Achievement and statistics history",a3:"A professional personal brand",c1:"Discovery with precise filters",c2:"Compare prospects quickly",c3:"Discover emerging talent",featured:"Featured athletes",featuredSub:"Athletes openly showcasing discipline, progress, and results.",cta:"Your next step in sport starts here.",ctaSub:"Create your professional profile today.",footer:"The professional platform connecting the sports community.",product:"Platform",legal:"Legal",privacy:"Privacy",terms:"Terms",rights:"All rights reserved."});
Object.assign(en.auth,{welcome:"Welcome back",loginSub:"Sign in to your ATHLETIX account",email:"Email",password:"Password",show:"Show password",hide:"Hide password",remember:"Remember me",forgot:"Forgot password?",forgotNote:"Password recovery is not available yet. Contact an administrator for help.",signIn:"Sign in",noAccount:"New to ATHLETIX?",create:"Create account",join:"Join ATHLETIX",registerSub:"Create a professional profile for your sporting career",firstName:"First name",lastName:"Last name",username:"Username",role:"Account type",athlete:"Athlete",coach:"Coach",organization:"Organization",haveAccount:"Already have an account?",minPassword:"8+ characters with a letter and number",invalidEmail:"Enter a valid email",required:"This field is required",passwordRule:"Use at least 8 characters with a letter and number",usernameRule:"Use 3–30 lowercase letters, numbers, dots, or underscores",genericError:"Something went wrong. Please try again."});
Object.assign(en.auth, {
  forgotNote: "Receive a recovery code by email or through your linked Telegram bot.",
  verificationSent: "A verification code was sent to:",
  verificationRequired: "Your email is not verified. Enter the code from your email or request a new one.",
  verifyEmail: "Verify email",
  code: "6-digit code",
  resendCode: "Resend code",
  resendSent: "If the account is unverified, a new code has been sent.",
  resetChannel: "Send code via",
  emailChannel: "Email",
  telegramChannel: "Linked Telegram bot",
  sendCode: "Send code",
  resetCodeSent: "If the account exists, a code was sent to the selected channel.",
  newPassword: "New password",
  resetPassword: "Update password",
  passwordResetDone: "Password updated. Sign in with your new password.",
  backToLogin: "Back to sign in"
});
Object.assign(en.dashboard,{hello:"Welcome back",subtitle:"Here is your week in sport at a glance.",complete:"Profile completion",completeHint:"Add a social link and your latest result.",finish:"Complete profile",followers:"Followers",views:"Profile views",achievements:"Achievements",competitions:"Competitions",recentAchievements:"Recent achievements",recentPosts:"Recent posts",recommended:"Recommended athletes",upcoming:"Upcoming competitions",activity:"Activity",noPosts:"No posts yet. Share your first update.",createPost:"Create post"});
Object.assign(en.profile,{title:"Athlete profile",about:"About",sport:"Sport",age:"Age",weight:"Weight",height:"Height",location:"Location",experience:"Level",bio:"Biography",stats:"Statistics",competitionHistory:"Competition history",social:"Social links",editTitle:"Edit profile",unavailable:"The profile update API is not available yet. Changes are previewed only in this dialog.",wins:"Wins",podiums:"Podiums",years:"Years experience"});
Object.assign(en.profile, {
  verified: "Verified profile", yearsOld: "years old", saved: "Profile saved.", empty: "Your athlete profile has not been created yet. Select edit to complete it.",
  birthDate: "Date of birth", country: "Country", city: "City", weightCategory: "Weight category", experienceYears: "Experience (years)", team: "Team"
});
Object.assign(en.explore,{title:"Discover athletes",subtitle:"Find athletes who match your goals with precise criteria.",placeholder:"Name, username, or sport...",filters:"Filters",sport:"Sport",age:"Maximum age",weight:"Maximum weight",experience:"Experience",location:"Location",sort:"Sort by",rating:"Rating",youngest:"Youngest",name:"Name",results:"athletes found"});
Object.assign(en.explore, {
  minAge: "Minimum age", maxAge: "Maximum age", weightCategory: "Weight category", recent: "Recently joined", noAthletes: "No athletes match these filters.",
  level: { beginner: "Beginner", amateur: "Amateur", "semi-pro": "Semi-professional", professional: "Professional" }
});
Object.assign(en.explore, {
  communityTab: "ATHLETIX athletes",
  famousTab: "Famous athletes",
  featuredTitle: "Featured athletes",
  featuredSubtitle: "Athlete profiles currently available from TheSportsDB.",
  featuredEmpty: "Featured profiles are unavailable right now. Search by athlete name.",
  featuredPartial: "Some profiles could not be loaded from the external source.",
  famousPlaceholder: "For example, Lionel Messi...",
  famousHint: "Search for a well-known athlete by name.",
  famousMinimum: "Enter at least 2 characters to search.",
  famousEmpty: "No famous athletes found for this search.",
  famousError: "Could not load famous athletes.",
  famousResults: "athletes found",
  famousSource: "Data source: TheSportsDB",
  team: "Team",
  country: "Country",
  position: "Position"
});
Object.assign(en.dashboard, { following: "Following" });
Object.assign(en.profile, { notFound: "Athlete not found.", achievements: "Achievements", gold: "Gold medals", competitions: "Competitions" });
Object.assign(en.achievements, { empty: "No achievements have been added yet.", delete: "Delete achievement", place: "Place (optional)", description: "Description (optional)" });
Object.assign(en.competitions, {
  empty: "No matching competitions found.", notFound: "Competition not found.", deadline: "Registration deadline",
  ageRange: "Age range", registered: "You have registered for this competition.", loginToRegister: "Sign in to register",
  upcomingEvents: "Upcoming sports events",
  upcomingEventsSubtitle: "Fixtures currently available in the TheSportsDB schedule.",
  upcomingPartial: "Some sports schedules could not be loaded.",
  upcomingError: "Could not load upcoming events.",
  upcomingEmpty: "No upcoming events are currently listed.",
  upcomingSource: "Schedule: TheSportsDB",
  communityResults: "ATHLETIX competitions", sportsResults: "Completed sports results",
  sportsResultsSubtitle: "Available sports results are provided by TheSportsDB.",
  resultsEmpty: "No completed results are available right now.", resultsError: "Could not load completed results."
});
Object.assign(en.competitions,{title:"Competitions",subtitle:"Discover upcoming sporting events and plan what comes next.",date:"Date",location:"Location",participants:"Participants",details:"Details",register:"Register",notice:"The registration API is not available yet. This control is a UI preview.",upcoming:"Upcoming",completed:"Completed",prize:"Prize pool"});
Object.assign(en.achievements,{title:"Achievements",subtitle:"The defining results from your sporting journey.",add:"Add achievement",gold:"Gold",silver:"Silver",bronze:"Bronze",history:"Achievement history",name:"Achievement name",event:"Competition",date:"Date",medal:"Medal",notice:"The achievements API is not available yet. This form runs in preview mode.",total:"Total medals"});
Object.assign(en.settings,{title:"Settings",subtitle:"Manage your account and interface preferences.",account:"Account",profile:"Profile",language:"Language",theme:"Theme",security:"Security",languageHint:"Choose your interface language.",themeHint:"Your appearance preference is saved on this device.",dark:"Dark",light:"Light",securityHint:"The password update API is not available yet.",delete:"Delete account",deleteHint:"This action is not available yet."});
Object.assign(en.settings, {
  linkTelegram: "Link Telegram bot",
  linkTelegramHint: "Get a one-time code and send /link CODE to the bot. The code expires in 10 minutes.",
  telegramLinkedCode: "Telegram linking code"
});
const ru: Dict = JSON.parse(JSON.stringify(en));
Object.assign(ru.nav,{home:"Главная",explore:"Спортсмены",competitions:"Соревнования",dashboard:"Панель",achievements:"Достижения",settings:"Настройки",login:"Войти",register:"Начать",profile:"Профиль",logout:"Выйти"});
Object.assign(ru.common,{search:"Поиск",all:"Все",save:"Сохранить",cancel:"Отмена",edit:"Изменить",loading:"Загрузка...",view:"Открыть",follow:"Подписаться",following:"Вы подписаны",back:"Назад",mock:"Демо-данные",noResults:"Ничего не найдено",clear:"Сбросить фильтры",coming:"Скоро",register:"Регистрация"});
Object.assign(ru.landing, {
  resultsEyebrow: "СПОРТИВНЫЕ РЕЗУЛЬТАТЫ",
  resultsTitle: "Последние результаты",
  resultsSubtitle: "Результаты соревнований, доступные в бесплатном источнике TheSportsDB.",
  resultsLoading: "Загружаем последние результаты...",
  resultsError: "Не удалось загрузить спортивные результаты.",
  resultsEmpty: "Сейчас нет последних результатов.",
  resultsSource: "Источник: TheSportsDB",
  resultsDetails: "Показать результат полностью",
  resultsUnavailable: "В бесплатном источнике пока нет результатов для",
  resultsPartialWarning: "Не удалось загрузить результаты по некоторым видам спорта",
  resultsFinished: "ЗАВЕРШЕНО",
  resultsSpotlight: "НЕДАВНИЙ ПОЕДИНОК"
});
Object.assign(ru.landing,{eyebrow:"Раскройте свой потенциал в спорте",title:"Пусть результаты говорят.",title2:"Стройте своё будущее.",subtitle:"ATHLETIX — профессиональная спортивная сеть для спортсменов, тренеров и организаций.",primary:"Создать профиль",secondary:"Найти спортсменов",trusted:"Для спортсменов любого уровня",introEyebrow:"Единая профессиональная среда",introTitle:"Цифровой дом вашей спортивной карьеры",introText:"Фиксируйте результаты, укрепляйте репутацию и находите людей, которые помогут двигаться дальше.",sports:"Виды спорта",how:"Как работает ATHLETIX",step1:"Создайте профиль",step1d:"Добавьте спортивные данные, биографию и опыт.",step2:"Покажите результаты",step2d:"Соберите достижения и историю соревнований в одном месте.",step3:"Находите возможности",step3d:"Общайтесь с тренерами, командами и спортсменами.",athletes:"Для спортсменов",coaches:"Для тренеров",a1:"Проверенное спортивное портфолио",a2:"История достижений и статистика",a3:"Профессиональный личный бренд",c1:"Поиск с точными фильтрами",c2:"Быстрое сравнение кандидатов",c3:"Поиск новых талантов",featured:"Избранные спортсмены",featuredSub:"Спортсмены, открыто показывающие дисциплину, прогресс и результаты.",cta:"Ваш следующий шаг в спорте начинается здесь.",ctaSub:"Создайте профессиональный профиль сегодня.",footer:"Профессиональная платформа для спортивного сообщества.",product:"Платформа",legal:"Правовая информация",privacy:"Конфиденциальность",terms:"Условия",rights:"Все права защищены."});
Object.assign(ru.auth,{welcome:"С возвращением",loginSub:"Войдите в аккаунт ATHLETIX",email:"Email",password:"Пароль",show:"Показать пароль",hide:"Скрыть пароль",remember:"Запомнить меня",forgot:"Забыли пароль?",forgotNote:"Восстановление пароля пока недоступно. Обратитесь к администратору.",signIn:"Войти",noAccount:"Нет аккаунта?",create:"Создать аккаунт",join:"Присоединиться к ATHLETIX",registerSub:"Создайте профессиональный профиль для спортивной карьеры",firstName:"Имя",lastName:"Фамилия",username:"Имя пользователя",role:"Тип аккаунта",athlete:"Спортсмен",coach:"Тренер",organization:"Организация",haveAccount:"Уже есть аккаунт?",minPassword:"От 8 символов, с буквой и цифрой",invalidEmail:"Введите корректный email",required:"Обязательное поле",passwordRule:"Не менее 8 символов, одна буква и цифра",usernameRule:"3–30 строчных букв, цифр, точек или подчёркиваний",genericError:"Произошла ошибка. Попробуйте снова."});
Object.assign(ru.auth, {
  forgotNote: "Получите код восстановления по email или через подключённого Telegram-бота.",
  verificationSent: "Код подтверждения отправлен на email:",
  verificationRequired: "Email не подтверждён. Введите код из письма или запросите новый.",
  verifyEmail: "Подтвердить email",
  code: "6-значный код",
  resendCode: "Отправить код повторно",
  resendSent: "Если аккаунт не подтверждён, новый код отправлен.",
  resetChannel: "Куда отправить код",
  emailChannel: "Email",
  telegramChannel: "Подключённый Telegram-бот",
  sendCode: "Отправить код",
  resetCodeSent: "Если аккаунт найден, код отправлен выбранным способом.",
  newPassword: "Новый пароль",
  resetPassword: "Обновить пароль",
  passwordResetDone: "Пароль обновлён. Войдите с новым паролем.",
  backToLogin: "Вернуться ко входу"
});
Object.assign(ru.dashboard,{hello:"С возвращением",subtitle:"Краткий обзор вашей спортивной недели.",complete:"Заполнение профиля",completeHint:"Добавьте социальную ссылку и последний результат.",finish:"Заполнить профиль",followers:"Подписчики",views:"Просмотры профиля",achievements:"Достижения",competitions:"Соревнования",recentAchievements:"Последние достижения",recentPosts:"Последние публикации",recommended:"Рекомендуемые спортсмены",upcoming:"Ближайшие соревнования",activity:"Активность",noPosts:"Публикаций пока нет. Поделитесь первой новостью.",createPost:"Создать публикацию"});
Object.assign(ru.profile,{title:"Профиль спортсмена",about:"О себе",sport:"Вид спорта",age:"Возраст",weight:"Вес",height:"Рост",location:"Местоположение",experience:"Уровень",bio:"Биография",stats:"Статистика",competitionHistory:"История соревнований",social:"Социальные сети",editTitle:"Редактировать профиль",unavailable:"API редактирования профиля пока недоступен. Изменения отображаются только в этом окне.",wins:"Победы",podiums:"Подиумы",years:"Лет опыта"});
Object.assign(ru.profile, {
  verified: "Подтверждённый профиль", yearsOld: "лет", saved: "Профиль сохранён.", empty: "Профиль спортсмена ещё не создан. Нажмите «Изменить», чтобы заполнить его.",
  birthDate: "Дата рождения", country: "Страна", city: "Город", weightCategory: "Весовая категория", experienceYears: "Стаж (лет)", team: "Команда"
});
Object.assign(ru.explore,{title:"Найдите спортсменов",subtitle:"Точный поиск спортсменов по вашим критериям.",placeholder:"Имя, username или вид спорта...",filters:"Фильтры",sport:"Вид спорта",age:"Максимальный возраст",weight:"Максимальный вес",experience:"Опыт",location:"Местоположение",sort:"Сортировка",rating:"Рейтинг",youngest:"Сначала молодые",name:"По имени",results:"спортсменов найдено"});
Object.assign(ru.explore, {
  minAge: "Минимальный возраст", maxAge: "Максимальный возраст", weightCategory: "Весовая категория", recent: "Недавно добавлены", noAthletes: "Спортсмены по заданным критериям не найдены.",
  level: { beginner: "Начальный", amateur: "Любительский", "semi-pro": "Полупрофессиональный", professional: "Профессиональный" }
});
Object.assign(ru.explore, {
  communityTab: "Спортсмены ATHLETIX",
  famousTab: "Известные спортсмены",
  featuredTitle: "Известные спортсмены",
  featuredSubtitle: "Профили спортсменов, доступные в TheSportsDB.",
  featuredEmpty: "Список профилей сейчас недоступен. Найдите спортсмена по имени.",
  featuredPartial: "Некоторые профили не удалось загрузить из внешнего источника.",
  famousPlaceholder: "Например, Лионель Месси...",
  famousHint: "Найдите известного спортсмена по имени.",
  famousMinimum: "Введите не менее 2 символов.",
  famousEmpty: "По этому запросу известные спортсмены не найдены.",
  famousError: "Не удалось загрузить известных спортсменов.",
  famousResults: "спортсменов найдено",
  famousSource: "Источник данных: TheSportsDB",
  team: "Команда",
  country: "Страна",
  position: "Позиция"
});
Object.assign(ru.dashboard, { following: "Подписки" });
Object.assign(ru.profile, { notFound: "Спортсмен не найден.", achievements: "Достижения", gold: "Золотые медали", competitions: "Соревнования" });
Object.assign(ru.achievements, { empty: "Достижения ещё не добавлены.", delete: "Удалить достижение", place: "Место (необязательно)", description: "Описание (необязательно)" });
Object.assign(ru.competitions, {
  empty: "Подходящих соревнований не найдено.", notFound: "Соревнование не найдено.", deadline: "Срок регистрации",
  ageRange: "Возрастной диапазон", registered: "Вы зарегистрированы на соревнование.", loginToRegister: "Войдите, чтобы зарегистрироваться",
  upcomingEvents: "Предстоящие спортивные события",
  upcomingEventsSubtitle: "Ближайшие события, доступные в расписании TheSportsDB.",
  upcomingPartial: "Не удалось загрузить расписание некоторых видов спорта.",
  upcomingError: "Не удалось загрузить предстоящие события.",
  upcomingEmpty: "Сейчас нет предстоящих событий.",
  upcomingSource: "Расписание: TheSportsDB",
  communityResults: "Соревнования ATHLETIX", sportsResults: "Результаты завершённых соревнований",
  sportsResultsSubtitle: "Доступные спортивные результаты предоставлены TheSportsDB.",
  resultsEmpty: "Сейчас нет завершённых результатов.", resultsError: "Не удалось загрузить завершённые результаты."
});
Object.assign(ru.competitions,{title:"Соревнования",subtitle:"Находите ближайшие события и планируйте следующие старты.",date:"Дата",location:"Место",participants:"Участники",details:"Подробнее",register:"Участвовать",notice:"API регистрации пока недоступен. Элемент работает в демо-режиме.",upcoming:"Предстоящие",completed:"Завершённые",prize:"Призовой фонд"});
Object.assign(ru.achievements,{title:"Достижения",subtitle:"Главные результаты вашего спортивного пути.",add:"Добавить достижение",gold:"Золото",silver:"Серебро",bronze:"Бронза",history:"История достижений",name:"Название",event:"Соревнование",date:"Дата",medal:"Медаль",notice:"API достижений пока недоступен. Форма работает в демо-режиме.",total:"Всего медалей"});
Object.assign(ru.settings,{title:"Настройки",subtitle:"Управляйте аккаунтом и интерфейсом.",account:"Аккаунт",profile:"Профиль",language:"Язык",theme:"Тема",security:"Безопасность",languageHint:"Выберите язык интерфейса.",themeHint:"Настройка сохраняется на устройстве.",dark:"Тёмная",light:"Светлая",securityHint:"API смены пароля пока недоступен.",delete:"Удалить аккаунт",deleteHint:"Это действие пока недоступно."});
Object.assign(ru.settings, {
  linkTelegram: "Подключить Telegram-бота",
  linkTelegramHint: "Получите одноразовый код и отправьте боту /link КОД. Код действует 10 минут.",
  telegramLinkedCode: "Код подключения Telegram"
});
export const dictionaries = { uz, ru, en };
export type TranslationKey = string;
export function lookup(locale: Locale, key: string): string { let value: unknown = dictionaries[locale]; for (const part of key.split(".")) value = (value as Record<string, unknown>)?.[part]; return typeof value === "string" ? value : key; }
