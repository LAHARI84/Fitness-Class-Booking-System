import { Router } from 'express';
import { z } from 'zod';
import { getPrisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = getPrisma();

router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const me = await prisma.user.findUnique({ where: { id: req.userId! }, select: { id: true, email: true, name: true, twoFASecret: true } });
  if (!me) return res.status(404).json({ message: 'User not found' });
  return res.json({ ...me, twoFAEnabled: Boolean(me.twoFASecret), twoFASecret: undefined });
});

const updateSchema = z.object({ name: z.string().min(1).optional() });
router.patch('/me', requireAuth, async (req: AuthRequest, res) => {
  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload' });
  const updated = await prisma.user.update({ where: { id: req.userId! }, data: parse.data });
  return res.json({ id: updated.id, email: updated.email, name: updated.name });
});

export default router;
