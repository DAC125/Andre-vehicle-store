import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { vehiclesRouter } from './routes/vehicles.routes.js';
import { brandsRouter } from './routes/brands.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { errorHandler } from './middleware/error.js';

export const app = express();

// Detrás del proxy del hosting (Render, Railway...) req.ip sería siempre el del proxy;
// con esto el límite de intentos de login distingue a cada visitante
app.set('trust proxy', 1);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/vehicles', vehiclesRouter);
app.use('/brands', brandsRouter);
app.use('/auth', authRouter);
app.use('/admin', adminRouter);
 
app.use(errorHandler);