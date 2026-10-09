import { Router } from 'express';
import * as controller from '../controllers/vehicles.controller.js';

export const vehiclesRouter = Router();

vehiclesRouter.get('/', controller.list);
vehiclesRouter.get('/:id', controller.getOne);
vehiclesRouter.post('/', controller.create);
vehiclesRouter.put('/:id', controller.update);
vehiclesRouter.delete('/:id', controller.remove);