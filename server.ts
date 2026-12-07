import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Mailjet from 'node-mailjet';

interface UserRecord {
  id: string;
  phone: string;
  email: string;
  passwordHash: string;
  telegramChatId: string | null;
  telegramUsername?: string;
  telegramLinkCode: string | null;
  telegramLinkedAt?: string;
  highScore: number;
  completedLevels: number[];
  createdAt: string;
}

interface ChannelDeliveryResult {
  sent: boolean;
  target: string;
  error?: string;
}

interface OtpChallenge {
  email: string;
  phone: string;
  telegramOtpHash: string | null;
  emailOtpHash: string | null;
  challengeToken: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: UserRecord;
  authTokenJti?: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    chat: {
      id: number | string;
      type?: string;
    };
    from?: {
      id: number | string;
      username?: string;
      first_name?: string;
    };
    text?: string;
  };
}

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_EMAIL_REGEX = /^[^\s@]+@(gmail\.com|outlook\.com|hotmail\.com)$/i;
const E164_PHONE_REGEX = /^\+[1-9]\d{7,14}$/;
const TELEGRAM_USERNAME_REGEX = /^[a-zA-Z0-9_]{3,64}$/;
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_OTP_ATTEMPTS = 5;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Ephemeral fallback secret for signing tokens when SESSION_SECRET is unset
const SERVER_HMAC_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const USERS_FILE = path.resolve(DATA_DIR, 'users.json');

const otpChallenges = new Map<string, OtpChallenge>();
const activeSessions = new Map<string, { email: string; expiresAt: number }>();

let resolvedBotUsernameCache = '';

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readUsers(): UserRecord[] {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: UserRecord[]): void {
  ensureDataFile();
  const tempFile = path.resolve(DATA_DIR, `users.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tempFile, JSON.stringify(users, null, 2), 'utf8');
  fs.renameSync(tempFile, USERS_FILE);
}

function normalizeEmail(email: unknown): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function formatCambodianPhone(rawPhone: unknown): string {
  if (typeof rawPhone !== 'string') return '';
  const stripped = rawPhone.trim().replace(/[\s\-().]/g, '');
  if (!stripped) return '';

  if (stripped.startsWith('+855')) {
    const rest = stripped.slice(4).replace(/\D/g, '');
    const normalizedRest = rest.startsWith('0') ? rest.slice(1) : rest;
    return `+855${normalizedRest}`;
  }

  if (stripped.startsWith('+')) {
    const rest = stripped.slice(1).replace(/\D/g, '');
    return `+${rest}`;
  }

  const digitsOnly = stripped.replace(/\D/g, '');
  if (!digitsOnly) return '';

  if (digitsOnly.startsWith('855')) {
    const rest = digitsOnly.slice(3);
    const normalizedRest = rest.startsWith('0') ? rest.slice(1) : rest;
    return `+855${normalizedRest}`;
  }

  if (digitsOnly.startsWith('0')) {
    return `+855${digitsOnly.slice(1)}`;
  }

  return `+855${digitsOnly}`;
}

function isValidFormattedPhone(e164Phone: string): boolean {
  if (!E164_PHONE_REGEX.test(e164Phone)) return false;
  if (e164Phone.startsWith('+855')) {
    const localDigits = e164Phone.slice(4);
    return localDigits.length >= 8 && localDigits.length <= 10;
  }
  return true;
}

function getTelegramBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

function getTelegramBotUsername(): string {
  const raw = (process.env.TELEGRAM_BOT_USERNAME || resolvedBotUsernameCache || '').trim();
  const cleaned = raw.replace(/^@+/, '');
  return TELEGRAM_USERNAME_REGEX.test(cleaned) ? cleaned : '';
}

async function resolveTelegramBotUsername(): Promise<string> {
  const existing = getTelegramBotUsername();
  if (existing) return existing;

  const botToken = getTelegramBotToken();
  if (!botToken) return '';

  try {
    const me = await telegramApiCall<{ username?: string }>(botToken, 'getMe');
    if (me.ok && me.result?.username) {
      const cleaned = me.result.username.trim().replace(/^@+/, '');
      if (TELEGRAM_USERNAME_REGEX.test(cleaned)) {
        resolvedBotUsernameCache = cleaned;
        return cleaned;
      }
    }
  } catch {
    // Ignore transient Telegram getMe failure
  }
  return '';
}

function generateLinkCode(): string {
  return `LINK_${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
}

function buildTelegramDeepLink(linkCode: string, botUsernameOverride?: string): string {
  const username = botUsernameOverride || getTelegramBotUsername();
  if (!username || !linkCode) return '';
  return `https://t.me/${username}?start=${encodeURIComponent(linkCode)}`;
}

function signLinkStatusToken(email: string): string {
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ email, expiresAt })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(`link:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyLinkStatusToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(`link:${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      expiresAt?: number;
    };
    if (!decoded.email || typeof decoded.expiresAt !== 'number' || Date.now() > decoded.expiresAt) {
      return null;
    }
    return decoded.email;
  } catch {
    return null;
  }
}

function hashOtp(otp: string, email: string, channel: 'telegram' | 'email'): string {
  return crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(`${email}:${channel}:${otp}`)
    .digest('hex');
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length === 0 || aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function signSessionToken(email: string, jti: string, expiresAt: number): string {
  const payload = Buffer.from(JSON.stringify({ email, jti, expiresAt })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { email: string; jti: string; expiresAt: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SERVER_HMAC_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      jti?: string;
      expiresAt?: number;
    };
    if (!decoded.email || !decoded.jti || typeof decoded.expiresAt !== 'number') {
      return null;
    }
    if (Date.now() > decoded.expiresAt) {
      activeSessions.delete(decoded.jti);
      return null;
    }
    const active = activeSessions.get(decoded.jti);
    if (!active || active.email !== decoded.email || Date.now() > active.expiresAt) {
      return null;
    }
    return { email: decoded.email, jti: decoded.jti, expiresAt: decoded.expiresAt };
  } catch {
    return null;
  }
}

async function telegramApiCall<T>(
  botToken: string,
  method: string,
  body?: Record<string, unknown>
): Promise<{ ok: boolean; result?: T; error_code?: number; description?: string }> {
  const response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await response.json()) as {
    ok: boolean;
    result?: T;
    error_code?: number;
    description?: string;
  };
  return data;
}

async function sendTelegramMessage(
  chatId: string | number,
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const botToken = getTelegramBotToken();
  if (!botToken) {
    return {
      ok: false,
      error: 'Telegram Bot មិនទាន់បានកំណត់រចនាសម្ព័ន្ធទេ (ខ្វះ TELEGRAM_BOT_TOKEN)។',
    };
  }

  try {
    const data = await telegramApiCall(botToken, 'sendMessage', {
      chat_id: chatId,
      text,
    });
    if (!data.ok) {
      const code = data.error_code ? `[${data.error_code}] ` : '';
      return {
        ok: false,
        error: `Telegram API ${code}${data.description || 'Failed to send message.'}`,
      };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error calling Telegram API';
    return { ok: false, error: `Telegram API: ${msg}` };
  }
}

async function sendOtpViaTelegram(
  user: UserRecord,
  otpCode: string
): Promise<ChannelDeliveryResult> {
  const targetLabel = user.telegramUsername
    ? `@${user.telegramUsername}`
    : `Telegram Chat #${user.telegramChatId}`;

  if (!user.telegramChatId) {
    return {
      sent: false,
      target: targetLabel,
      error: 'គណនីនេះមិនទាន់បានភ្ជាប់ជាមួយ Telegram នៅឡើយទេ។',
    };
  }

  const text = [
    '🔐 ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ',
    '',
    `លេខកូដ OTP របស់អ្នកគឺ៖ ${otpCode}`,
    '',
    '⏳ លេខកូដនេះមានសុពលភាព ៥ នាទី។ សូមកុំចែករំលែកទៅអ្នកដទៃ។',
  ].join('\n');

  const res = await sendTelegramMessage(user.telegramChatId, text);
  if (!res.ok) {
    return {
      sent: false,
      target: targetLabel,
      error: res.error,
    };
  }

  return { sent: true, target: targetLabel };
}

function getMailjetConfig(): { publicKey: string; privateKey: string; senderEmail: string } | null {
  const publicKey = (process.env.MJ_APIKEY_PUBLIC || '').trim();
  const privateKey = (process.env.MJ_APIKEY_PRIVATE || '').trim();
  const senderEmail = (process.env.SENDER_EMAIL || '').trim();
  if (!publicKey || !privateKey || !senderEmail) {
    return null;
  }
  return { publicKey, privateKey, senderEmail };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendBackupOtpEmailViaMailjet(
  recipientEmail: string,
  otpCode: string
): Promise<ChannelDeliveryResult | null> {
  const config = getMailjetConfig();
  if (!config) return null;

  try {
    const mailjet = Mailjet.apiConnect(config.publicKey, config.privateKey);
    const safeOtp = escapeHtml(otpCode);
    const safeRecipient = escapeHtml(recipientEmail);

    const response = await mailjet.post('send', { version: 'v3.1' }).request({
      Messages: [
        {
          From: {
            Email: config.senderEmail,
            Name: 'ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ',
          },
          To: [{ Email: recipientEmail }],
          Subject: 'លេខកូដផ្ទៀងផ្ទាត់ OTP - ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ',
          TextPart: `លេខកូដ OTP របស់អ្នកគឺ៖ ${otpCode} (មានសុពលភាព ៥ នាទី)។`,
          HTMLPart: `<div style="font-family:Arial,sans-serif;padding:24px;background:#070d1f;color:#fff;border-radius:16px;"><h2>ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ</h2><p>សួស្តី ${safeRecipient}! លេខកូដ OTP របស់អ្នកគឺ៖</p><div style="font-size:28px;font-weight:bold;letter-spacing:8px;margin:16px 0;">${safeOtp}</div><p>លេខកូដមានសុពលភាព ៥ នាទី។</p></div>`,
        },
      ],
    });

    const body = response.body as {
      Messages?: Array<{
        Status?: string;
        Errors?: Array<{ ErrorCode?: string; ErrorMessage?: string }>;
      }>;
    };
    const firstMsg = body?.Messages?.[0];
    if (firstMsg?.Status && firstMsg.Status !== 'success') {
      const firstErr = firstMsg.Errors?.[0];
      return {
        sent: false,
        target: recipientEmail,
        error: `Mailjet: ${firstErr?.ErrorMessage || firstMsg.Status}`,
      };
    }

    return { sent: true, target: recipientEmail };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Mailjet send failed';
    return { sent: false, target: recipientEmail, error: `Mailjet: ${msg}` };
  }
}

async function startTelegramPolling(): Promise<void> {
  const botToken = getTelegramBotToken();
  if (!botToken) {
    return;
  }

  try {
    const me = await telegramApiCall<{ username?: string }>(botToken, 'getMe');
    if (me.ok && me.result?.username && !process.env.TELEGRAM_BOT_USERNAME) {
      resolvedBotUsernameCache = me.result.username;
    }
  } catch {
    // Non-fatal; polling loop below handles retries
  }

  let offset = 0;

  const pollOnce = async () => {
    while (true) {
      try {
        const res = await telegramApiCall<TelegramUpdate[]>(botToken, 'getUpdates', {
          offset,
          timeout: 25,
          allowed_updates: ['message'],
        });

        if (!res.ok) {
          // Wait before retrying on Telegram API errors (e.g. 409 conflict or invalid token)
          await new Promise((r) => setTimeout(r, 4000));
          continue;
        }

        const updates = Array.isArray(res.result) ? res.result : [];
        for (const update of updates) {
          offset = Math.max(offset, update.update_id + 1);
          const msg = update.message;
          const text = msg?.text?.trim();
          const chatId = msg?.chat?.id;

          if (!text || chatId === undefined || chatId === null) continue;

          if (text.startsWith('/start')) {
            const parts = text.split(/\s+/);
            const startParam = (parts[1] || '').trim().toUpperCase();

            if (!startParam) {
              await sendTelegramMessage(
                chatId,
                'សួស្តី! សូមចូលទៅកាន់វេបសាយ «ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ» ហើយចុចប៊ូតុង «ភ្ជាប់ Telegram ដើម្បីទទួល OTP» ដើម្បីភ្ជាប់គណនីរបស់អ្នក។'
              );
              continue;
            }

            const users = readUsers();
            const userIdx = users.findIndex(
              (u) => u.telegramLinkCode && u.telegramLinkCode.toUpperCase() === startParam
            );

            if (userIdx === -1) {
              await sendTelegramMessage(
                chatId,
                'លេខកូដភ្ជាប់គណនីនេះមិនត្រឹមត្រូវ ឬត្រូវបានប្រើប្រាស់រួចហើយ។ សូមត្រឡប់ទៅវេបសាយហើយសាកល្បងម្តងទៀត។'
              );
              continue;
            }

            users[userIdx].telegramChatId = String(chatId);
            users[userIdx].telegramUsername = msg?.from?.username || '';
            users[userIdx].telegramLinkedAt = new Date().toISOString();
            users[userIdx].telegramLinkCode = null;
            writeUsers(users);

            await sendTelegramMessage(
              chatId,
              'ភ្ជាប់គណនីជោគជ័យ! អ្នកអាចត្រឡប់ទៅវេបសាយដើម្បីចូលលេងហ្គេមបានហើយ។'
            );
          }
        }
      } catch {
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  };

  void pollOnce();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'សូមចូលគណនីជាមុនសិន។' });
    return;
  }

  const token = authHeader.slice(7).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'សម័យប្រើប្រាស់ផុតកំណត់ ឬមិនត្រឹមត្រូវ។ សូមចូលគណនីម្តងទៀត។' });
    return;
  }

  const users = readUsers();
  const normalizedVerifiedEmail = normalizeEmail(verified.email);
  const user = users.find((u) => normalizeEmail(u.email) === normalizedVerifiedEmail);
  if (!user) {
    res.status(401).json({ error: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។' });
    return;
  }

  req.authUser = user;
  req.authTokenJti = verified.jti;
  next();
}

function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    telegramLinked: Boolean(user.telegramChatId),
    telegramUsername: user.telegramUsername || '',
    highScore: user.highScore,
    completedLevels: user.completedLevels,
  };
}

async function createServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Start Telegram Bot long-polling if configured
  void startTelegramPolling();

  // 1. Register new player account & generate Telegram deep-link code
  app.post('/api/register', async (req: Request, res: Response) => {
    try {
      const formattedPhone = formatCambodianPhone(req.body?.phone);
      const email = normalizeEmail(req.body?.email);
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!formattedPhone || !isValidFormattedPhone(formattedPhone)) {
        res.status(400).json({
          error:
            'សូមបញ្ចូលលេខទូរស័ព្ទកម្ពុជាឱ្យបានត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678 ឬ +85512345678)។',
        });
        return;
      }

      if (!email || !ALLOWED_EMAIL_REGEX.test(email)) {
        res.status(400).json({
          error: 'សូមប្រើប្រាស់អ៊ីមែល @gmail.com, @outlook.com ឬ @hotmail.com តែប៉ុណ្ណោះ។',
        });
        return;
      }

      if (password.length < 6 || password.length > 128) {
        res.status(400).json({
          error: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។',
        });
        return;
      }

      const users = readUsers();
      if (users.some((u) => normalizeEmail(u.email) === email)) {
        res.status(409).json({
          error: 'អ៊ីមែលនេះត្រូវបានចុះឈ្មោះរួចហើយ។ សូមចូលគណនីជំនួសវិញ។',
        });
        return;
      }
      if (users.some((u) => u.phone === formattedPhone)) {
        res.status(409).json({
          error: 'លេខទូរស័ព្ទនេះត្រូវបានចុះឈ្មោះរួចហើយ។ សូមចូលគណនីជំនួសវិញ។',
        });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const linkCode = generateLinkCode();

      const newUser: UserRecord = {
        id: crypto.randomUUID(),
        phone: formattedPhone,
        email,
        passwordHash,
        telegramChatId: null,
        telegramLinkCode: linkCode,
        highScore: 0,
        completedLevels: [],
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      writeUsers(users);

      const botUsername = await resolveTelegramBotUsername();
      const botTokenConfigured = Boolean(getTelegramBotToken());
      const telegramDeepLink = buildTelegramDeepLink(linkCode, botUsername);
      const linkStatusToken = signLinkStatusToken(newUser.email);

      res.status(201).json({
        accountCreated: true,
        email: newUser.email,
        phone: newUser.phone,
        linkCode,
        telegramBotUsername: botUsername,
        telegramDeepLink,
        telegramConfigured: botTokenConfigured && Boolean(botUsername),
        linkStatusToken,
        message:
          'បង្កើតគណនីបានជោគជ័យ! សូមចុច «ភ្ជាប់ Telegram ដើម្បីទទួល OTP» រួចចុច Start ក្នុង Telegram។',
      });
    } catch {
      res.status(500).json({ error: 'មានបញ្ហាបច្ចេកទេសក្នុងការបង្កើតគណនី។' });
    }
  });

  // 2. Check whether Telegram account has completed /start linking
  app.get('/api/telegram-status', (req: Request, res: Response) => {
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    const email = verifyLinkStatusToken(token);
    if (!email) {
      res.status(401).json({ error: 'សម័យពិនិត្យការភ្ជាប់ Telegram មិនត្រឹមត្រូវ ឬផុតកំណត់ហើយ។' });
      return;
    }

    const normalizedStatusEmail = normalizeEmail(email);
    const users = readUsers();
    const user = users.find((u) => normalizeEmail(u.email) === normalizedStatusEmail);
    if (!user) {
      res.status(404).json({ error: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។' });
      return;
    }

    res.json({
      linked: Boolean(user.telegramChatId),
      telegramUsername: user.telegramUsername || '',
      email: normalizeEmail(user.email),
    });
  });

  // 3. Step 1 Login: Verify credentials (Email OR Phone) & send REAL 6-digit OTP via Telegram Bot
  app.post('/api/login', async (req: Request, res: Response) => {
    try {
      const rawIdentifier =
        typeof req.body?.identifier === 'string'
          ? req.body.identifier
          : typeof req.body?.email === 'string'
          ? req.body.email
          : '';
      const trimmedIdentifier = rawIdentifier.trim();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!trimmedIdentifier) {
        res.status(400).json({
          error: 'សូមបញ្ចូលអ៊ីមែល (@gmail.com / @outlook.com) ឬលេខទូរស័ព្ទកម្ពុជារបស់អ្នក។',
        });
        return;
      }

      if (!password) {
        res.status(400).json({ error: 'សូមបញ្ចូលពាក្យសម្ងាត់។' });
        return;
      }

      const users = readUsers();
      let userIndex = -1;

      if (trimmedIdentifier.includes('@')) {
        const cleanEmail = normalizeEmail(trimmedIdentifier);
        if (!ALLOWED_EMAIL_REGEX.test(cleanEmail)) {
          res.status(400).json({
            error: 'សូមបញ្ចូលអ៊ីមែល @gmail.com, @outlook.com ឬ @hotmail.com ឱ្យបានត្រឹមត្រូវ។',
          });
          return;
        }
        userIndex = users.findIndex((u) => normalizeEmail(u.email) === cleanEmail);
      } else {
        const formattedPhone = formatCambodianPhone(trimmedIdentifier);
        if (!isValidFormattedPhone(formattedPhone)) {
          res.status(400).json({
            error: 'សូមបញ្ចូលលេខទូរស័ព្ទឱ្យបានត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678 ឬ +85512345678)។',
          });
          return;
        }
        userIndex = users.findIndex((u) => u.phone === formattedPhone);
      }

      if (userIndex === -1) {
        res.status(401).json({ error: 'អ៊ីមែល/លេខទូរស័ព្ទ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។' });
        return;
      }

      const user = users[userIndex];
      const canonicalEmail = normalizeEmail(user.email);
      const passwordValid = await bcrypt.compare(password, user.passwordHash);
      if (!passwordValid) {
        res.status(401).json({ error: 'អ៊ីមែល/លេខទូរស័ព្ទ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។' });
        return;
      }

      // If user hasn't linked Telegram yet, return their Telegram deep link automatically
      if (!user.telegramChatId) {
        const linkCode = user.telegramLinkCode || generateLinkCode();
        if (!user.telegramLinkCode) {
          users[userIndex].telegramLinkCode = linkCode;
          writeUsers(users);
        }

        const botUsername = await resolveTelegramBotUsername();
        const telegramDeepLink = buildTelegramDeepLink(linkCode, botUsername);
        const linkStatusToken = signLinkStatusToken(canonicalEmail);

        res.status(403).json({
          needsTelegramLink: true,
          email: canonicalEmail,
          linkCode,
          telegramBotUsername: botUsername,
          telegramDeepLink,
          telegramConfigured: Boolean(getTelegramBotToken()) && Boolean(botUsername),
          linkStatusToken,
          error: 'សូមភ្ជាប់គណនី Telegram របស់អ្នកជាមុនសិន ដើម្បីទទួលលេខកូដ OTP ដោយឥតគិតថ្លៃ។',
        });
        return;
      }

      const existingChallenge = otpChallenges.get(canonicalEmail);
      const now = Date.now();
      if (existingChallenge && now - existingChallenge.lastSentAt < RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existingChallenge.lastSentAt)) / 1000);
        res.status(429).json({
          error: `សូមរង់ចាំ ${waitSeconds} វិនាទីមុនពេលស្នើសុំលេខកូដ OTP ម្តងទៀត។`,
        });
        return;
      }

      const telegramOtp = crypto.randomInt(100000, 1000000).toString();
      const emailOtp = crypto.randomInt(100000, 1000000).toString();

      const [telegramDelivery, emailBackupDelivery] = await Promise.all([
        sendOtpViaTelegram(user, telegramOtp),
        sendBackupOtpEmailViaMailjet(canonicalEmail, emailOtp),
      ]);

      const anySent = telegramDelivery.sent || Boolean(emailBackupDelivery?.sent);
      if (!anySent) {
        const linkCode = user.telegramLinkCode || generateLinkCode();
        users[userIndex].telegramLinkCode = linkCode;
        writeUsers(users);

        const botUsername = await resolveTelegramBotUsername();
        const telegramDeepLink = buildTelegramDeepLink(linkCode, botUsername);
        const linkStatusToken = signLinkStatusToken(canonicalEmail);

        res.status(502).json({
          error: 'មិនអាចផ្ញើលេខកូដ OTP តាម Telegram បានទេ។ សូមពិនិត្យកំហុសខាងក្រោម ឬភ្ជាប់ Telegram ឡើងវិញ៖',
          telegramDelivery,
          emailDelivery: emailBackupDelivery,
          canRelinkTelegram: true,
          email: canonicalEmail,
          linkCode,
          telegramBotUsername: botUsername,
          telegramDeepLink,
          telegramConfigured: Boolean(getTelegramBotToken()) && Boolean(botUsername),
          linkStatusToken,
        });
        return;
      }

      const challengeToken = crypto.randomBytes(32).toString('hex');
      otpChallenges.set(canonicalEmail, {
        email: canonicalEmail,
        phone: user.phone,
        telegramOtpHash: telegramDelivery.sent ? hashOtp(telegramOtp, canonicalEmail, 'telegram') : null,
        emailOtpHash: emailBackupDelivery?.sent ? hashOtp(emailOtp, canonicalEmail, 'email') : null,
        challengeToken,
        expiresAt: now + OTP_TTL_MS,
        lastSentAt: now,
        attempts: 0,
      });

      res.json({
        email: canonicalEmail,
        phone: user.phone,
        challengeToken,
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        telegramDelivery,
        emailDelivery: emailBackupDelivery,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown server error';
      res.status(500).json({ error: `មានបញ្ហាម៉ាស៊ីនមេ៖ ${msg}` });
    }
  });

  // 4. Resend real OTP via Telegram Bot (+ optional Mailjet backup)
  app.post('/api/resend-otp', async (req: Request, res: Response) => {
    try {
      const email = normalizeEmail(req.body?.email);
      const challengeToken = typeof req.body?.challengeToken === 'string' ? req.body.challengeToken : '';

      if (!email || !challengeToken) {
        res.status(400).json({ error: 'សំណើមិនត្រឹមត្រូវ។ សូមចូលគណនីម្តងទៀត។' });
        return;
      }

      const existingChallenge = otpChallenges.get(email);
      if (!existingChallenge || existingChallenge.challengeToken !== challengeToken) {
        res.status(401).json({ error: 'សម័យផ្ទៀងផ្ទាត់ OTP មិនត្រឹមត្រូវ ឬផុតកំណត់ហើយ។' });
        return;
      }

      const users = readUsers();
      const user = users.find((u) => normalizeEmail(u.email) === email);
      if (!user) {
        res.status(404).json({ error: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។' });
        return;
      }

      const now = Date.now();
      if (now - existingChallenge.lastSentAt < RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existingChallenge.lastSentAt)) / 1000);
        res.status(429).json({
          error: `សូមរង់ចាំ ${waitSeconds} វិនាទីមុនពេលផ្ញើលេខកូដម្តងទៀត។`,
        });
        return;
      }

      const telegramOtp = crypto.randomInt(100000, 1000000).toString();
      const emailOtp = crypto.randomInt(100000, 1000000).toString();

      const [telegramDelivery, emailBackupDelivery] = await Promise.all([
        sendOtpViaTelegram(user, telegramOtp),
        sendBackupOtpEmailViaMailjet(email, emailOtp),
      ]);

      const anySent = telegramDelivery.sent || Boolean(emailBackupDelivery?.sent);
      if (!anySent) {
        res.status(502).json({
          error: 'មិនអាចផ្ញើលេខកូដ OTP ម្តងទៀតបានទេ។ សូមពិនិត្យកំហុសខាងក្រោម៖',
          telegramDelivery,
          emailDelivery: emailBackupDelivery,
        });
        return;
      }

      if (telegramDelivery.sent) {
        existingChallenge.telegramOtpHash = hashOtp(telegramOtp, email, 'telegram');
      }
      if (emailBackupDelivery?.sent) {
        existingChallenge.emailOtpHash = hashOtp(emailOtp, email, 'email');
      }
      existingChallenge.expiresAt = now + OTP_TTL_MS;
      existingChallenge.lastSentAt = now;
      existingChallenge.attempts = 0;

      res.json({
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        telegramDelivery,
        emailDelivery: emailBackupDelivery,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown server error';
      res.status(500).json({ error: `មិនអាចផ្ញើលេខកូដ OTP ម្តងទៀតបានទេ៖ ${msg}` });
    }
  });

  // 5. Verify 6-digit Telegram OTP (or optional Mailjet backup OTP) & unlock game
  app.post('/api/verify-otp', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
    const challengeToken = typeof req.body?.challengeToken === 'string' ? req.body.challengeToken : '';

    if (!email || !/^\d{6}$/.test(otp) || !challengeToken) {
      res.status(400).json({ error: 'សូមបញ្ចូលលេខកូដ OTP ៦ ខ្ទង់ឱ្យបានត្រឹមត្រូវ។' });
      return;
    }

    const challenge = otpChallenges.get(email);
    if (!challenge || challenge.challengeToken !== challengeToken) {
      res.status(401).json({ error: 'សម័យផ្ទៀងផ្ទាត់ OTP មិនត្រឹមត្រូវ ឬផុតកំណត់ហើយ។ សូមចូលម្តងទៀត។' });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(email);
      res.status(401).json({ error: 'លេខកូដ OTP ផុតកំណត់ ៥ នាទីហើយ។ សូមផ្ញើលេខកូដម្តងទៀត ឬចូលថ្មី។' });
      return;
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      otpChallenges.delete(email);
      res.status(429).json({ error: 'អ្នកបានបញ្ចូលខុសច្រើនដងពេក។ សូមចូលគណនីម្តងទៀត។' });
      return;
    }

    const telegramCandidate = hashOtp(otp, email, 'telegram');
    const emailCandidate = hashOtp(otp, email, 'email');

    const matchesTelegram =
      Boolean(challenge.telegramOtpHash) &&
      timingSafeHexEqual(telegramCandidate, challenge.telegramOtpHash as string);
    const matchesEmail =
      Boolean(challenge.emailOtpHash) &&
      timingSafeHexEqual(emailCandidate, challenge.emailOtpHash as string);

    if (!matchesTelegram && !matchesEmail) {
      challenge.attempts += 1;
      const remaining = MAX_OTP_ATTEMPTS - challenge.attempts;
      if (remaining <= 0) {
        otpChallenges.delete(email);
        res.status(401).json({ error: 'លេខកូដ OTP មិនត្រឹមត្រូវ ហើយអស់ឱកាសព្យាយាមហើយ។ សូមចូលម្តងទៀត។' });
        return;
      }
      res.status(401).json({ error: `លេខកូដ OTP មិនត្រឹមត្រូវទេ។ នៅសល់ ${remaining} ដងទៀត។` });
      return;
    }

    otpChallenges.delete(email);

    const users = readUsers();
    const user = users.find((u) => normalizeEmail(u.email) === email);
    if (!user) {
      res.status(404).json({ error: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។' });
      return;
    }

    const canonicalEmail = normalizeEmail(user.email);
    const jti = crypto.randomUUID();
    const expiresAt = Date.now() + SESSION_TTL_MS;
    activeSessions.set(jti, { email: canonicalEmail, expiresAt });
    const token = signSessionToken(canonicalEmail, jti, expiresAt);

    const verifiedVia = matchesTelegram ? 'telegram' : 'email';
    res.json({
      verifiedVia,
      message:
        verifiedVia === 'telegram'
          ? 'ផ្ទៀងផ្ទាត់តាម Telegram ជោគជ័យ! សូមស្វាគមន៍មកកាន់ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ។'
          : 'ផ្ទៀងផ្ទាត់តាមអ៊ីមែលជោគជ័យ! សូមស្វាគមន៍មកកាន់ល្បែងផ្គុំរូបទាយពាក្យខ្មែរ។',
      token,
      user: sanitizeUser(user),
    });
  });

  // 6. Protected user profile & progress routes
  app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'សូមចូលគណនីជាមុនសិន។' });
      return;
    }
    res.json({ user: sanitizeUser(req.authUser) });
  });

  const maskPhoneNumber = (rawPhone: string): string => {
    const cleaned = (rawPhone || '').replace(/[\s\-()]/g, '');
    const local = cleaned.startsWith('+855') ? `0${cleaned.slice(4)}` : cleaned;
    if (local.length >= 7) {
      return `${local.slice(0, 3)}***${local.slice(-3)}`;
    }
    if (local.length >= 4) {
      return `${local.slice(0, 2)}***${local.slice(-1)}`;
    }
    return '***';
  };

  const getKhmerRankTitle = (score: number): string => {
    if (score >= 160) return 'កំពូលអ្នកប្រាជ្ញខ្មែរ';
    if (score >= 60) return 'អ្នកប្រាជ្ញវ័យក្មេង';
    return 'អ្នកចាប់ផ្ដើម';
  };

  const handleSaveScore = (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'សូមចូលគណនីជាមុនសិន។' });
      return;
    }

    const score =
      typeof req.body?.score === 'number' && Number.isFinite(req.body.score)
        ? Math.max(0, Math.floor(req.body.score))
        : 0;
    const completedLevelId =
      typeof req.body?.completedLevelId === 'number' && Number.isInteger(req.body.completedLevelId)
        ? req.body.completedLevelId
        : null;

    const users = readUsers();
    const authEmail = normalizeEmail(req.authUser?.email);
    const idx = users.findIndex((u) => normalizeEmail(u.email) === authEmail);
    if (idx === -1) {
      res.status(404).json({ error: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។' });
      return;
    }

    if (score > users[idx].highScore) {
      users[idx].highScore = score;
    }
    if (completedLevelId !== null && !users[idx].completedLevels.includes(completedLevelId)) {
      users[idx].completedLevels.push(completedLevelId);
    }

    writeUsers(users);
    res.json({ user: sanitizeUser(users[idx]) });
  };

  app.post('/api/score', requireAuth, handleSaveScore);
  app.post('/api/progress', requireAuth, handleSaveScore);

  app.get('/api/leaderboard', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'សូមចូលគណនីជាមុនសិន។' });
      return;
    }

    const users = readUsers();
    const sorted = [...users].sort((a, b) => {
      if (b.highScore !== a.highScore) return b.highScore - a.highScore;
      if (b.completedLevels.length !== a.completedLevels.length) {
        return b.completedLevels.length - a.completedLevels.length;
      }
      return a.createdAt.localeCompare(b.createdAt);
    });

    const authEmail = normalizeEmail(req.authUser.email);
    const currentIndex = sorted.findIndex((u) => normalizeEmail(u.email) === authEmail);
    const currentUserRecord = currentIndex !== -1 ? sorted[currentIndex] : req.authUser;

    const top10 = sorted.slice(0, 10).map((u, idx) => ({
      rank: idx + 1,
      maskedPhone: maskPhoneNumber(u.phone),
      score: u.highScore,
      completedLevelsCount: u.completedLevels.length,
      rankTitle: getKhmerRankTitle(u.highScore),
      isCurrentUser: normalizeEmail(u.email) === authEmail,
    }));

    res.json({
      leaderboard: top10,
      totalPlayers: sorted.length,
      currentUser: {
        rank: currentIndex !== -1 ? currentIndex + 1 : sorted.length + 1,
        maskedPhone: maskPhoneNumber(currentUserRecord.phone),
        score: currentUserRecord.highScore,
        completedLevelsCount: currentUserRecord.completedLevels.length,
        rankTitle: getKhmerRankTitle(currentUserRecord.highScore),
      },
    });
  });

  app.post('/api/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.authTokenJti) {
      activeSessions.delete(req.authTokenJti);
    }
    res.json({ message: 'បានចាកចេញពីគណនីដោយជោគជ័យ។' });
  });

  // Vite middleware in development, static dist serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
