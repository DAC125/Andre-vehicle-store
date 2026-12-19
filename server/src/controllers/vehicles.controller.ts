import type { Request, Response } from 'express';
import {
  idParamSchema,
  listQuerySchema,
  createVehicleSchema,
  updateVehicleSchema,
} from '../schemas/vehicle.schema.js';
import * as service from '../services/vehicles.service.js';

export async function list(req: Request, res: Response) {
  const query = listQuerySchema.parse(req.query);
  res.json(await service.listVehicles(query));
}

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await service.getVehicle(id));
}

export async function filters(_req: Request, res: Response) {
  res.json(await service.getFilterOptions());
}

export async function create(req: Request, res: Response) {
  const input = createVehicleSchema.parse(req.body);
  res.status(201).json(await service.createVehicle(input));
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const input = updateVehicleSchema.parse(req.body);
  res.json(await service.updateVehicle(id, input));
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteVehicle(id);
  res.status(204).send();
}

