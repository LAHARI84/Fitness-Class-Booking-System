import { Router } from 'express';
import { z } from 'zod';
import { getPrisma } from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = getPrisma();

const createSchema = z.object({
  date: z.string(),
  type: z.string().min(1),
  durationMin: z.number().int().positive(),
  intensity: z.number().int().min(1).max(10),
  notes: z.string().optional(),
});

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload', issues: parse.error.issues });
  const { date, type, durationMin, intensity, notes } = parse.data;
  const workout = await prisma.workout.create({
    data: { userId: req.userId!, date: new Date(date), type, durationMin, intensity, notes },
  });
  return res.status(201).json(workout);
});

router.get('/', requireAuth, async (req: AuthRequest, res) => {
  const workouts = await prisma.workout.findMany({ where: { userId: req.userId! }, orderBy: { date: 'desc' } });
  return res.json(workouts);
});

const updateSchema = z.object({
  date: z.string().optional(),
  type: z.string().min(1).optional(),
  durationMin: z.number().int().positive().optional(),
  intensity: z.number().int().min(1).max(10).optional(),
  notes: z.string().optional(),
});

router.patch('/:id', requireAuth, async (req: AuthRequest, res) => {
  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: 'Invalid payload', issues: parse.error.issues });
  const { id } = req.params;
  const data: any = { ...parse.data };
  if (data.date) data.date = new Date(data.date);
  const updated = await prisma.workout.update({ where: { id }, data });
  return res.json(updated);
});

router.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  const { id } = req.params;
  await prisma.workout.delete({ where: { id } });
  return res.status(204).send();
});

export default router;
