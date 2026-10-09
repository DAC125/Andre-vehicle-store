import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { vehiclesRouter } from './routes/vehicles.routes.js';
import { brandsRouter } from './routes/brands.routes.js';
import { errorHandler } from './middleware/error.js';

export const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/vehicles', vehiclesRouter);
app.use('/brands', brandsRouter);

app.use(errorHandler);