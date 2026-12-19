import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const brandsRouter = Router();

brandsRouter.get('/', async (_req, res) => {
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { vehicles: {where:{ status: 'AVAILABLE'} } } } },
  });
  res.json(brands);
});