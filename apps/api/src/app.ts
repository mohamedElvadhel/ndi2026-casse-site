import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { z } from 'zod';
import { createStore, type ScoreStore } from './store';

/** Barème du jeu : 10 pts × combo (max ×5) par brique, + 100 pts par vie restante (max 3). */
export const MAX_POINTS_PER_BRICK = 50;
export const MAX_LIFE_BONUS = 300;

export const scoreSchema = z
  .strictObject({
    pseudo: z
      .string()
      .trim()
      .min(1, 'pseudo requis')
      .max(20, '20 caractères maximum')
      .regex(/^[\p{L}\p{N} _.-]+$/u, 'caractères non autorisés'),
    score: z.number().int().min(0).max(100_000),
    bricks: z.number().int().min(0).max(200),
    durationMs: z.number().int().min(1_000).max(3_600_000),
  })
  .refine((s) => s.score <= s.bricks * MAX_POINTS_PER_BRICK + MAX_LIFE_BONUS, {
    message: 'score incohérent avec le nombre de briques',
    path: ['score'],
  });

export function createApp(store: ScoreStore = createStore()) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '4kb' }));

  const writeLimiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'trop_de_requetes' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, storage: store.kind });
  });

  app.get('/api/scores', async (_req, res, next) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json(await store.top(10));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/scores', writeLimiter, async (req, res, next) => {
    const parsed = scoreSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'donnees_invalides', details: z.flattenError(parsed.error).fieldErrors });
      return;
    }
    try {
      res.status(201).json(await store.add(parsed.data));
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'introuvable' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'erreur_serveur' });
  });

  return app;
}
