import type { Request, Response } from 'express';
import {
  adminListQuerySchema,
  idParamSchema,
  nameSchema,
  offerSchema,
  statusSchema,
} from '../schemas/vehicle.schema.js';
import * as service from '../services/vehicles.service.js';

export async function list(req: Request, res: Response) {
  res.json(await service.listVehiclesAdmin(adminListQuerySchema.parse(req.query)));
}

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await service.getVehicleAdmin(id));
}

export async function setStatus(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const { status } = statusSchema.parse(req.body);
  res.json(await service.updateVehicle(id, { status }));
}

export async function setOffer(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json(await service.setOffer(id, offerSchema.parse(req.body)));
}

export async function listExtras(_req: Request, res: Response) {
  res.json(await service.listExtras());
}

export async function createExtra(req: Request, res: Response) {
  const { name } = nameSchema.parse(req.body);
  res.status(201).json(await service.createExtra(name));
}

export async function createBrand(req: Request, res: Response) {
  const { name } = nameSchema.parse(req.body);
  res.status(201).json(await service.createBrand(name));
}
