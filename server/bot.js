// Telegram bot: telefon raqamni tasdiqlaydi (SMS o'rniga)
// sayt -> t.me/<bot>?start=<kod> -> "Raqamni ulashish" -> saytdagi forma ochiladi
import { randomBytes } from 'node:crypto';
import { Bot, InlineKeyboard, Keyboard } from 'grammy';
import { hashToken, normalizePhone } from './util.js';

export const TTL_MIN = 30;

export function createVerification(db, telegramId = null) {
  const code = randomBytes(12).toString('hex');
  return db.q(
    `INSERT INTO phone_verifications (code, purpose, telegram_id, expires_at)
     VALUES ($1, 'register', $2, now() + make_interval(mins => ${TTL_MIN})) RETURNING *`,
    [code, telegramId],
  ).then((r) => r[0]);
}

export async function markVerified(db, id, phone) {
  const token = randomBytes(24).toString('hex');
  await db.q(
    `UPDATE phone_verifications SET status = 'verified', phone = $2, verified_at = now(), resume_token_hash = $3 WHERE id = $1`,
    [id, phone, hashToken(token)],
  );
  return token;
}

let bot = null;
let username = null;
export const botUsername = () => username;

export async function startBot(db, log) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) { log.warn('TELEGRAM_BOT_TOKEN yo\'q: bot ishga tushmadi'); return; }
  const site = process.env.SITE_URL || 'http://localhost:4000';
  const ask = (ctx) => ctx.reply("Korxona saytida ro'yxatdan o'tish uchun telefon raqamingizni tasdiqlang 👇", {
    reply_markup: new Keyboard().requestContact('📱 Raqamni ulashish').resized().oneTime(),
  });

  const b = new Bot(token);
  b.command('start', async (ctx) => {
    if (!ctx.from) return;
    const code = ctx.match?.trim();
    if (code) {
      const r = await db.q(
        `UPDATE phone_verifications SET telegram_id = $2 WHERE code = $1 AND status = 'pending' AND expires_at > now() RETURNING id`,
        [code, ctx.from.id],
      );
      if (!r.length) { await ctx.reply("Bu havola eskirgan. Saytga qaytib, qaytadan urinib ko'ring."); return; }
    } else {
      await createVerification(db, ctx.from.id);
    }
    await ask(ctx);
  });

  b.on('message:contact', async (ctx) => {
    const c = ctx.message.contact;
    // Faqat o'z raqamini: boshqa odamning kontaktini yuborib bo'lmaydi
    if (!ctx.from || c.user_id !== ctx.from.id) { await ctx.reply("Iltimos, pastdagi tugma orqali o'zingizning raqamingizni yuboring."); return; }
    const phone = normalizePhone(c.phone_number);
    const done = { reply_markup: { remove_keyboard: true } };
    if (!phone) { await ctx.reply('Faqat +998 bilan boshlanadigan raqamlar qabul qilinadi.', done); return; }
    const v = (await db.q(
      `SELECT id FROM phone_verifications WHERE telegram_id = $1 AND status = 'pending' AND expires_at > now() ORDER BY created_at DESC LIMIT 1`,
      [ctx.from.id],
    ))[0];
    if (!v) { await ctx.reply("Tasdiqlash muddati o'tgan. Saytdan qaytadan boshlang yoki /start bosing.", done); return; }
    const taken = (await db.q('SELECT 1 FROM users WHERE phone = $1 OR telegram_id = $2', [phone, ctx.from.id])).length;
    if (taken) { await ctx.reply('Bu raqam bilan akkaunt allaqachon bor. Saytda telefon raqam va parol bilan kiring.', done); return; }
    const t = await markVerified(db, v.id, phone);
    await ctx.reply('✅ Raqamingiz tasdiqlandi.', done);
    const url = `${site}/#register-${t}`;
    const text = "Saytga qaytsangiz, forma ochilgan bo'ladi. Boshqa qurilmada bo'lsangiz, shu havoladan davom eting.";
    // Telegram tugmalari faqat https manzilni qabul qiladi
    if (url.startsWith('https://')) await ctx.reply(text, { reply_markup: new InlineKeyboard().url("Ro'yxatdan o'tishni davom ettirish", url) });
    else await ctx.reply(`${text}\n\n${url}`, { link_preview_options: { is_disabled: true } });
  });

  b.catch((e) => log.error({ err: e.error }, 'Telegram bot xatosi'));
  try {
    await b.init();
    username = b.botInfo.username;
    bot = b;
    void b.start({ drop_pending_updates: true });
    log.info(`Telegram bot ishga tushdi: @${username}`);
  } catch (e) {
    log.error({ err: e }, 'Telegram botga ulanib bo\'lmadi');
  }
}

export const stopBot = () => bot?.stop();
