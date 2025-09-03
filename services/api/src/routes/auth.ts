import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { getPrisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = getPrisma();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

router.post('/register', async (req, res) => {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload', issues: parse.error.issues });
  const { name, email, password } = parse.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: 'Email already registered' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });
  return res.status(201).json({ id: user.id, email: user.email, name: user.name });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  totpCode: z.string().optional(),
});

router.post('/login', async (req, res) => {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload', issues: parse.error.issues });
  const { email, password, totpCode } = parse.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  if (user.twoFASecret) {
    if (!totpCode || !authenticator.check(totpCode, user.twoFASecret)) {
      return res.status(401).json({ message: '2FA required or invalid TOTP' });
    }
  }
  const jwtSecret = process.env.JWT_SECRET || 'devsecret';
  const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '1d' });
  return res.json({ token, user: { id: user.id, email: user.email, name: user.name, twoFAEnabled: Boolean(user.twoFASecret) } });
});

router.post('/2fa/setup', requireAuth, async (req: AuthRequest, res) => {
  const me = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!me) return res.status(404).json({ message: 'User not found' });
  const secret = authenticator.generateSecret();
  const service = 'FitnessTracker';
  const otpauth = authenticator.keyuri(me.email, service, secret);
  const qr = await QRCode.toDataURL(otpauth);
  await prisma.user.update({ where: { id: me.id }, data: { twoFASecret: secret } });
  return res.json({ otpauthUrl: otpauth, qr });
});

const verifySchema = z.object({ code: z.string() });
router.post('/2fa/verify', requireAuth, async (req: AuthRequest, res) => {
  const parse = verifySchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload' });
  const me = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!me || !me.twoFASecret) return res.status(400).json({ message: '2FA not set up' });
  const valid = authenticator.check(parse.data.code, me.twoFASecret);
  if (!valid) return res.status(400).json({ message: 'Invalid code' });
  return res.json({ message: '2FA verified' });
});

router.post('/2fa/disable', requireAuth, async (req: AuthRequest, res) => {
  await prisma.user.update({ where: { id: req.userId! }, data: { twoFASecret: null } });
  return res.json({ message: '2FA disabled' });
});

export default router;
