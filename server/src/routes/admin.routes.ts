import { Router } from 'express';
import * as vehicles from '../controllers/vehicles.controller.js';
import * as admin from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const adminRouter = Router();

// Todo lo de /admin exige sesión iniciada
adminRouter.use(requireAuth);

adminRouter.get('/vehicles', admin.list);
adminRouter.get('/vehicles/:id', admin.getOne);
adminRouter.post('/vehicles', vehicles.create);
adminRouter.put('/vehicles/:id', vehicles.update);
adminRouter.patch('/vehicles/:id/status', admin.setStatus);
adminRouter.patch('/vehicles/:id/offer', admin.setOffer);
adminRouter.delete('/vehicles/:id', requireRole('ADMIN'), vehicles.remove); // solo ADMIN elimina

adminRouter.get('/extras', admin.listExtras);
adminRouter.post('/extras', admin.createExtra);
adminRouter.post('/brands', admin.createBrand);
