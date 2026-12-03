import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User, { IUser } from '../models/User';
import generateToken from '../utils/generateToken';
import { isDbConnected } from '../config/db';
import { memoryStore } from '../data/inMemoryStore';

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawName = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const allowedRoles = ['owner', 'vet', 'breeder', 'shop', 'shelter', 'trainer', 'groomer'];
    const requestedRole = String(req.body?.role || 'owner').toLowerCase();
    const role = allowedRoles.includes(requestedRole) ? requestedRole : 'owner';
    const phone = String(req.body?.phone || '').trim();

    if (!rawName || !email || !password) {
      res.status(400).json({ message: 'Name, email, and password are required' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ message: 'Please enter a valid email address' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters' });
      return;
    }

    if (isDbConnected()) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        res.status(400).json({ message: 'An account with this email already exists' });
        return;
      }

      const user = await User.create({
        name: rawName,
        email,
        password,
        role: role as IUser['role'],
        phone,
      });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        token: generateToken(String(user._id)),
      });
      return;
    }

    const exists = memoryStore.users.find((u) => u.email.toLowerCase() === email);
    if (exists) {
      res.status(400).json({ message: 'An account with this email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      _id: `user-${Date.now()}`,
      name: rawName,
      email,
      password: hashedPassword,
      role,
      phone,
      profilePic: '',
      isVerified: true,
    };
    memoryStore.users.push(newUser);

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      token: generateToken(newUser._id),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
export const authUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    if (isDbConnected()) {
      const user = await User.findOne({ email });
      if (user && (await user.matchPassword(password))) {
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone || '',
          token: generateToken(String(user._id)),
        });
      } else {
        res.status(401).json({ message: 'Invalid email or password' });
      }
      return;
    }

    const memUser = memoryStore.users.find((u) => u.email.toLowerCase() === email);
    if (memUser && (await bcrypt.compare(password, memUser.password))) {
      res.json({
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        phone: memUser.phone || '',
        token: generateToken(memUser._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/v1/auth/profile
// @access  Private
export const getUserProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const user = await User.findById((req as any).user._id);
      if (user) {
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone || '',
          profilePic: user.profilePic,
          isVerified: user.isVerified,
        });
      } else {
        res.status(404).json({ message: 'User not found' });
      }
      return;
    }

    const memUser = memoryStore.users.find((u) => u._id === (req as any).user._id);
    if (memUser) {
      res.json({
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        phone: memUser.phone || '',
        profilePic: memUser.profilePic,
        isVerified: memUser.isVerified,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/v1/auth/profile
// @access  Private
export const updateUserProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user._id;
    const allowedRoles = ['owner', 'vet', 'breeder', 'shop', 'shelter', 'trainer', 'groomer'];
    const name = req.body?.name !== undefined ? String(req.body.name).trim() : undefined;
    const phone = req.body?.phone !== undefined ? String(req.body.phone).trim() : undefined;
    const requestedRole = req.body?.role !== undefined ? String(req.body.role).toLowerCase() : undefined;
    const role = requestedRole && allowedRoles.includes(requestedRole) ? requestedRole : undefined;
    const newPassword = req.body?.password ? String(req.body.password) : undefined;

    if (newPassword && newPassword.length < 6) {
      res.status(400).json({ message: 'New password must be at least 6 characters' });
      return;
    }

    if (isDbConnected()) {
      const user = await User.findById(userId);
      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }
      if (name) user.name = name;
      if (phone !== undefined) user.phone = phone;
      if (role) user.role = role as any;
      if (newPassword) user.password = newPassword;

      const updated = await user.save();
      res.json({
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        phone: updated.phone || '',
        token: generateToken(String(updated._id)),
      });
      return;
    }

    const memUser = memoryStore.users.find((u) => u._id === userId);
    if (!memUser) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    if (name) memUser.name = name;
    if (phone !== undefined) memUser.phone = phone;
    if (role) memUser.role = role;
    if (newPassword) memUser.password = await bcrypt.hash(newPassword, 10);

    res.json({
      _id: memUser._id,
      name: memUser.name,
      email: memUser.email,
      role: memUser.role,
      phone: memUser.phone || '',
      token: generateToken(memUser._id),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
