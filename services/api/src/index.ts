import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

import authRoutes from './routes/auth';
import workoutsRoutes from './routes/workouts';
import goalsRoutes from './routes/goals';
import profileRoutes from './routes/profile';

app.use('/auth', authRoutes);
app.use('/workouts', workoutsRoutes);
app.use('/goals', goalsRoutes);
app.use('/profile', profileRoutes);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on :${port}`);
});
