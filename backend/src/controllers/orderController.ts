import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

const sendOrderEmail = (email: string, orderId: string, status: string) => {
  console.log(`[Email Service] To: ${email} | Subject: Order ${status} | Body: Your order ${orderId} is now ${status}.`);
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const { items } = req.body;

  try {
    let totalAmount = 0;
    const orderItemsData: any[] = [];

    // Use a transaction for consistent state
    await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stock < item.quantity) {
          throw new Error(`Product ${item.productId} is out of stock`);
        }
        totalAmount += product.price * item.quantity;
        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });

        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - item.quantity },
        });
      }

      const order = await tx.order.create({
        data: {
          userId,
          totalAmount,
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true, user: true },
      });

      sendOrderEmail(order.user.email, order.id, order.status);
      res.status(201).json(order);
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to create order' });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getAllOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: { user: true, items: { include: { product: true } } },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  try {
    const order = await prisma.order.update({
      where: { id: req.params.id as string },
      data: { status },
      include: { user: true }
    });

    sendOrderEmail(order.user.email, order.id, order.status);

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};
