import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { isDbConnected } from '../config/db';
import { memoryStore } from '../data/inMemoryStore';

export const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Not authorized, no token' });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET || 'supersecretjwtkeyforlocaldev123';
    const decoded = jwt.verify(token, secret) as { id?: string };
    if (!decoded.id) {
      res.status(401).json({ message: 'Not authorized, invalid token' });
      return;
    }

    if (isDbConnected()) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }
      (req as any).user = user;
    } else {
      const memUser = memoryStore.users.find((u) => u._id === decoded.id);
      if (!memUser) {
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }
      const { password: _, ...safeUser } = memUser;
      (req as any).user = safeUser;
    }

    next();
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

export const admin = (req: Request, res: Response, next: NextFunction): void => {
  if ((req as any).user && (req as any).user.role === 'admin') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};
