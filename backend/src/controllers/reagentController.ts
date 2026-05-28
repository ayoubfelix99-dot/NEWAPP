import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getReagents = async (req: Request, res: Response) => {
  try {
    const reagents = await prisma.reagent.findMany();
    res.json(reagents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reagents' });
  }
};

export const createReagent = async (req: Request, res: Response) => {
  const { name, supplier, catalogNumber, productUrl, price, stock, minStockThreshold, expirationDate, storagePlacement, fileAttachments } = req.body;
  try {
    const reagent = await prisma.reagent.create({
      data: {
        name,
        supplier,
        catalogNumber,
        productUrl,
        price,
        stock,
        minStockThreshold,
        expirationDate: expirationDate ? new Date(expirationDate) : null,
        storagePlacement,
        fileAttachments
      },
    });
    res.status(201).json(reagent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create reagent' });
  }
};

export const updateReagentStock = async (req: Request, res: Response) => {
  const { operation } = req.body; // expected: "add" or "use"

  if (operation !== 'add' && operation !== 'use') {
    return res.status(400).json({ error: 'Invalid operation' });
  }

  try {
    // We use Prisma's atomic operations
    const reagent = await prisma.reagent.update({
      where: { id: req.params.id as string },
      data: {
        stock: {
          increment: operation === 'add' ? 1 : -1
        }
      }
    });
    res.json(reagent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
};
