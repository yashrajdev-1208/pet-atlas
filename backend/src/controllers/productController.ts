import { Request, Response } from 'express';
import Product from '../models/Product';
import { isDbConnected } from '../config/db';
import { memoryStore } from '../data/inMemoryStore';

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const products = await Product.find({}).populate('vendorId', 'name email');
      res.json(products);
      return;
    }
    res.json(memoryStore.products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const product = await Product.findById(req.params.id).populate('vendorId', 'name email');
      if (product) {
        res.json(product);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
      return;
    }

    const product = memoryStore.products.find((p) => p._id === req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
