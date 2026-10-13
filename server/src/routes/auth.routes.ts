import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiados intentos, intenta de nuevo en unos minutos' },
});

authRouter.post('/login', loginLimiter, controller.login);
authRouter.get('/me', requireAuth, controller.me);
authRouter.post('/logout', controller.logout);