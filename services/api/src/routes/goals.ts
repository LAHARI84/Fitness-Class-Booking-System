import { Router } from 'express';
import { z } from 'zod';
import { getPrisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = getPrisma();

const upsertSchema = z.object({
  weekStart: z.string(),
  targetWorkouts: z.number().int().nonnegative(),
  targetMinutes: z.number().int().nonnegative(),
});

router.post('/upsert', requireAuth, async (req: AuthRequest, res) => {
  const parse = upsertSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload', issues: parse.error.issues });
  const { weekStart, targetWorkouts, targetMinutes } = parse.data;
  const ws = new Date(weekStart);
  const goal = await prisma.goal.upsert({
    where: { userId_weekStart: { userId: req.userId!, weekStart: ws } },
    update: { targetWorkouts, targetMinutes },
    create: { userId: req.userId!, weekStart: ws, targetWorkouts, targetMinutes },
  });
  return res.json(goal);
});

router.get('/current', requireAuth, async (req: AuthRequest, res) => {
  const now = new Date();
  const ws = new Date(now);
  ws.setDate(now.getDate() - now.getDay());
  ws.setHours(0,0,0,0);
  const goal = await prisma.goal.findFirst({ where: { userId: req.userId!, weekStart: ws } });
  return res.json(goal);
});

router.post('/:id/progress', requireAuth, async (req: AuthRequest, res) => {
  const schema = z.object({ completedWorkouts: z.number().int().nonnegative().optional(), completedMinutes: z.number().int().nonnegative().optional() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload' });
  const { id } = req.params;
  const updated = await prisma.goal.update({ where: { id }, data: parse.data });
  return res.json(updated);
});

export default router;
