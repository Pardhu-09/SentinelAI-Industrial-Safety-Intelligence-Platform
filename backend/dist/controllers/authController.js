"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOTP = exports.login = exports.signup = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../config/db");
const User_1 = __importDefault(require("../models/User"));
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretcyberkeysentinelai2026';
// Helper to generate token
const generateToken = (userId, email, role) => {
    return jsonwebtoken_1.default.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: '7d' });
};
const signup = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    try {
        let existingUser = null;
        if (db_1.isFallbackDB) {
            existingUser = await db_1.fallbackUsers.findOne({ email });
        }
        else {
            existingUser = await User_1.default.findOne({ email });
        }
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        let newUser = null;
        if (db_1.isFallbackDB) {
            newUser = await db_1.fallbackUsers.create({
                name,
                email,
                password: hashedPassword,
                role: 'user',
                twoFAEnabled: false
            });
        }
        else {
            newUser = await User_1.default.create({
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
    }
    catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Error signing up user', error: error.message });
    }
};
exports.signup = signup;
const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    try {
        let user = null;
        if (db_1.isFallbackDB) {
            user = await db_1.fallbackUsers.findOne({ email });
        }
        else {
            user = await User_1.default.findOne({ email });
        }
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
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
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
};
exports.login = login;
const verifyOTP = async (req, res) => {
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
exports.verifyOTP = verifyOTP;
