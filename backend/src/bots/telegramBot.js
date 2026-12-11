import { Telegraf } from 'telegraf';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { linkTelegramAccount, requestTelegramPasswordReset } from '../services/auth.service.js';
import { setTelegramSender } from '../services/telegram.service.js';

let bot;
const resetCooldowns = new Map();
const linkAttempts = new Map();

function isPrivateChat(ctx) {
  return ctx.chat?.type === 'private';
}

async function findLinkedUser(ctx, include = {}) {
  if (!isPrivateChat(ctx)) {
    await ctx.reply('Bot buyruqlarini shaxsiy chatda yuboring.');
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { telegramChatId: String(ctx.from.id) },
    include,
  });
  if (!user) await ctx.reply('Telegram akkauntingiz ATHLETIX’ga ulanmagan. Saytdagi Sozlamalar bo‘limidan kod olib, /link KOD yuboring.');
  return user;
}

export function initBot() {
  if (bot) return bot;
  if (!env.TELEGRAM_BOT_TOKEN) {
    logger.warn('TELEGRAM_BOT_TOKEN sozlanmagan — Telegram bot ishga tushmadi');
    return null;
  }

  bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);

  bot.start(async (ctx) => {
    if (!isPrivateChat(ctx)) return ctx.reply('Botdan foydalanish uchun shaxsiy chatda /start yuboring.');
    await ctx.reply([
      `Assalomu alaykum${ctx.from.first_name ? `, ${ctx.from.first_name}` : ''}! ATHLETIX botiga xush kelibsiz.`,
      'Akkauntni ulash uchun saytning Sozlamalar bo‘limidan kod olib /link KOD yuboring.',
      'Buyruqlar: /profile, /achievements, /competitions, /reset, /help',
    ].join('\n'));
  });

  bot.help((ctx) => ctx.reply([
    'ATHLETIX bot buyruqlari:',
    '/start — bot bilan tanishish',
    '/link KOD — ATHLETIX akkauntini ulash',
    '/profile — profilingizni ko‘rish',
    '/achievements — yutuqlaringizni ko‘rish',
    '/competitions — yaqin musobaqalar',
    '/reset — Telegram orqali parol tiklash kodi',
  ].join('\n')));

  bot.command('link', async (ctx) => {
    if (!isPrivateChat(ctx)) return ctx.reply('Akkauntni faqat shaxsiy chatda ulash mumkin.');
    const chatId = String(ctx.from.id);
    const now = Date.now();
    for (const [id, entry] of linkAttempts) {
      if (entry.expiresAt <= now) linkAttempts.delete(id);
    }
    const attempt = linkAttempts.get(chatId);
    if (attempt && attempt.expiresAt > now && attempt.count >= 5) {
      return ctx.reply('Ko‘p noto‘g‘ri urinish bo‘ldi. 10 daqiqadan keyin yangi kod so‘rang.');
    }
    if (!attempt || attempt.expiresAt <= now) linkAttempts.set(chatId, { count: 1, expiresAt: now + 10 * 60_000 });
    else linkAttempts.set(chatId, { ...attempt, count: attempt.count + 1 });
    const code = ctx.message.text.trim().split(/\s+/)[1];
    if (!/^\d{8}$/.test(code || '')) return ctx.reply('Kod formati noto‘g‘ri. Saytdan yangi kod olib /link 12345678 shaklida yuboring.');
    try {
      const user = await linkTelegramAccount(chatId, code);
      linkAttempts.delete(chatId);
      await ctx.reply(`ATHLETIX akkauntingiz (@${user.username}) muvaffaqiyatli ulandi.`);
    } catch (error) {
      if (error.isOperational) return ctx.reply(error.message);
      if (error.code === 'P2002') return ctx.reply('Bu Telegram akkaunti boshqa ATHLETIX profiliga ulangan.');
      throw error;
    }
  });

  bot.command('profile', async (ctx) => {
    const user = await findLinkedUser(ctx, {
      athleteProfile: true,
      coachProfile: true,
      organization: true,
    });
    if (!user) return;

    const lines = [
      `👤 ${user.firstName} ${user.lastName}`,
      `@${user.username} · ${user.role}`,
    ];
    if (user.athleteProfile) {
      const profile = user.athleteProfile;
      lines.push(`🏅 ${profile.sport}`, `⭐ ${profile.experienceLevel} · ${profile.experienceYears} yil tajriba`);
      if (profile.city || profile.country) lines.push(`📍 ${[profile.city, profile.country].filter(Boolean).join(', ')}`);
    } else if (user.coachProfile) {
      const profile = user.coachProfile;
      lines.push(`🏅 ${profile.sports.join(', ') || 'Sport tanlanmagan'}`, `⭐ ${profile.experienceYears} yil tajriba`);
      if (profile.city || profile.country) lines.push(`📍 ${[profile.city, profile.country].filter(Boolean).join(', ')}`);
    } else if (user.organization) {
      lines.push(`🏢 ${user.organization.name}`);
      if (user.organization.city || user.organization.country) {
        lines.push(`📍 ${[user.organization.city, user.organization.country].filter(Boolean).join(', ')}`);
      }
    }
    await ctx.reply(lines.join('\n'));
  });

  bot.command('achievements', async (ctx) => {
    const user = await findLinkedUser(ctx);
    if (!user) return;
    if (user.role !== 'athlete') return ctx.reply('Yutuqlar bo‘limi sportchi akkauntlari uchun.');

    const achievements = await prisma.achievement.findMany({
      where: { userId: user.id },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 10,
      select: { competitionName: true, sport: true, date: true, medal: true, place: true },
    });
    if (!achievements.length) return ctx.reply('Hozircha yutuqlaringiz yo‘q.');

    await ctx.reply(achievements.map((item, index) => {
      const result = item.place ? ` · #${item.place}` : '';
      return `${index + 1}. ${item.competitionName} · ${item.medal}${result}\n   ${item.sport || ''} · ${item.date.toLocaleDateString()}`;
    }).join('\n'));
  });

  bot.command('competitions', async (ctx) => {
    const competitions = await prisma.competition.findMany({
      where: { status: 'open', date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: 10,
      select: { title: true, sport: true, date: true, city: true, country: true },
    });
    if (!competitions.length) return ctx.reply('Hozircha yaqin ochiq musobaqalar yo‘q.');

    await ctx.reply(competitions.map((item, index) =>
      `${index + 1}. ${item.title} · ${item.sport}\n   ${item.date.toLocaleDateString()} · ${[item.city, item.country].filter(Boolean).join(', ') || 'Joy belgilanmagan'}`
    ).join('\n\n'));
  });

  bot.command('reset', async (ctx) => {
    if (!isPrivateChat(ctx)) return ctx.reply('Parol tiklash kodini shaxsiy chatda so‘rang.');
    const chatId = String(ctx.from.id);
    const lastRequest = resetCooldowns.get(chatId) || 0;
    if (Date.now() - lastRequest < 60_000) return ctx.reply('Yangi kod so‘rashdan oldin bir daqiqa kuting.');
    resetCooldowns.set(chatId, Date.now());
    const sent = await requestTelegramPasswordReset(chatId);
    if (!sent) return ctx.reply('Ulangan, tasdiqlangan ATHLETIX akkaunti topilmadi.');
    await ctx.reply('Parolni tiklash kodi ushbu chatga yuborildi. Saytdagi “Parolni unutdingizmi?” bo‘limida emailingiz va kodni kiriting.');
  });

  bot.catch((error) => logger.error('Telegram bot xatolik:', error));
  return bot;
}

export function startBot() {
  const runningBot = initBot();
  if (!runningBot) return;
  setTelegramSender((chatId, text) => runningBot.telegram.sendMessage(chatId, text));
  void runningBot.launch().then(
    () => logger.info('Telegram bot ishga tushdi'),
    (error) => {
      setTelegramSender(null);
      logger.error('Telegram bot ishga tushmadi:', error);
    },
  );
}

export async function stopBot(signal) {
  if (!bot) return;
  bot.stop(signal);
  setTelegramSender(null);
  bot = undefined;
  resetCooldowns.clear();
  linkAttempts.clear();
}
