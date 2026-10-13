import { Router } from 'express';
import * as controller from '../controllers/vehicles.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const vehiclesRouter = Router();


vehiclesRouter.get('/', controller.list);
vehiclesRouter.get('/:id', controller.getOne);

vehiclesRouter.post('/', requireAuth, requireRole('ADMIN', 'EDITOR'), controller.create);
vehiclesRouter.put('/:id', requireAuth, requireRole('ADMIN', 'EDITOR'), controller.update);
vehiclesRouter.delete('/:id', requireAuth, requireRole('ADMIN'), controller.remove);