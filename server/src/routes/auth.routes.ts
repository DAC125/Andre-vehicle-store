import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();

authRouter.post('/login', loginLimiter(), controller.login);
authRouter.get('/me', requireAuth, controller.me);
