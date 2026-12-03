import { Request, Response } from 'express';
import Order from '../models/Order';
import { isDbConnected } from '../config/db';
import { memoryStore } from '../data/inMemoryStore';

export const addOrderItems = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;

    if (!orderItems || orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    if (isDbConnected()) {
      const order = new Order({
        buyerId: (req as any).user._id,
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
      });

      const createdOrder = await order.save();
      res.status(201).json(createdOrder);
      return;
    }

    const createdOrder = {
      _id: `order-${Date.now()}`,
      buyerId: (req as any).user?._id || 'user-yash-1',
      orderItems,
      shippingAddress: shippingAddress || { address: 'Local Pickup', city: 'Local', postalCode: '00000', country: 'US' },
      paymentMethod: paymentMethod || 'card',
      itemsPrice: Number(itemsPrice) || 0,
      taxPrice: Number(taxPrice) || 0,
      shippingPrice: Number(shippingPrice) || 0,
      totalPrice: Number(totalPrice) || 0,
      isPaid: false,
      isDelivered: false,
      createdAt: new Date().toISOString(),
    };
    memoryStore.orders.push(createdOrder);
    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const order = await Order.findById(req.params.id).populate('buyerId', 'name email');
      if (order) {
        res.json(order);
      } else {
        res.status(404).json({ message: 'Order not found' });
      }
      return;
    }

    const order = memoryStore.orders.find((o) => o._id === req.params.id);
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawUserId = (req as any).user._id;
    if (isDbConnected()) {
      const orders = await Order.find({ buyerId: rawUserId }).sort({ createdAt: -1 });
      res.json(orders);
      return;
    }
    const buyerId = String(rawUserId);
    const orders = memoryStore.orders
      .filter((o) => String(o.buyerId) === buyerId)
      .slice()
      .reverse();
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
