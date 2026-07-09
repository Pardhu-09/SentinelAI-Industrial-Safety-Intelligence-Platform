import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { isFallbackDB, fallbackUsers } from '../config/db';
import UserModel from '../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretcyberkeysentinelai2026';

// Helper to generate token
const generateToken = (userId: string, email: string, role: string) => {
  return jwt.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: '7d' });
};

export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  try {
    let existingUser = null;

    if (isFallbackDB) {
      existingUser = await fallbackUsers.findOne({ email });
    } else {
      existingUser = await UserModel.findOne({ email });
    }

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser = null;
    if (isFallbackDB) {
      newUser = await fallbackUsers.create({
        name,
        email,
        password: hashedPassword,
        role: 'user',
        twoFAEnabled: false
      });
    } else {
      newUser = await UserModel.create({
        name,
        email,
        password: hashedPassword,
        role: 'user',
        twoFAEnabled: false
      });
    }

    const token = generateToken(newUser._id.toString(), newUser.email, newUser.role);

    res.status(201).json({
      token,
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        twoFAEnabled: newUser.twoFAEnabled
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Error signing up user', error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    let user = null;

    if (isFallbackDB) {
      user = await fallbackUsers.findOne({ email });
    } else {
      user = await UserModel.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id.toString(), user.email, user.role);

    res.status(200).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        twoFAEnabled: user.twoFAEnabled
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  const { otp } = req.body;
  
  if (!otp) {
    return res.status(400).json({ message: 'OTP is required' });
  }

  // Accept a demo OTP 123456
  if (otp === '123456') {
    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
  }

  res.status(400).json({ success: false, message: 'Invalid verification code' });
};
