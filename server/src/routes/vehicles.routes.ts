import { Router } from 'express';
import * as controller from '../controllers/vehicles.controller.js';

export const vehiclesRouter = Router();

vehiclesRouter.get('/', controller.list);
vehiclesRouter.get('/filters', controller.filters); // antes de '/:id'
vehiclesRouter.get('/:id', controller.getOne);