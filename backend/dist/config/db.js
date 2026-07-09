"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = exports.fallbackCases = exports.fallbackScans = exports.fallbackUsers = exports.FallbackStore = exports.isFallbackDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
exports.isFallbackDB = false;
// Custom JSON File Database for fallback demo-mode
const DATA_DIR = path_1.default.join(__dirname, '../../data');
class FallbackStore {
    filePath;
    constructor(collectionName) {
        this.filePath = path_1.default.join(DATA_DIR, `${collectionName}.json`);
        this.initFile();
    }
    initFile() {
        if (!fs_1.default.existsSync(DATA_DIR)) {
            fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (!fs_1.default.existsSync(this.filePath)) {
            fs_1.default.writeFileSync(this.filePath, JSON.stringify([]));
        }
    }
    async find(query) {
        const data = JSON.parse(fs_1.default.readFileSync(this.filePath, 'utf-8'));
        if (!query)
            return data;
        return data.filter((item) => {
            for (const key in query) {
                if (item[key] !== query[key])
                    return false;
            }
            return true;
        });
    }
    async findOne(query) {
        const items = await this.find(query);
        return items.length > 0 ? items[0] : null;
    }
    async findById(id) {
        return this.findOne({ _id: id });
    }
    async create(doc) {
        const data = await this.find();
        const newDoc = {
            _id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...doc
        };
        data.push(newDoc);
        fs_1.default.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
        return newDoc;
    }
    async findByIdAndUpdate(id, update, options = { new: true }) {
        const data = await this.find();
        const index = data.findIndex(item => item._id === id);
        if (index === -1)
            return null;
        // Support either direct update or $set-like structure
        const updatedFields = update.$set ? update.$set : update;
        data[index] = {
            ...data[index],
            ...updatedFields,
            updatedAt: new Date().toISOString()
        };
        fs_1.default.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
        return data[index];
    }
    async deleteOne(query) {
        const data = await this.find();
        const beforeCount = data.length;
        const filtered = data.filter((item) => {
            for (const key in query) {
                if (item[key] === query[key])
                    return false;
            }
            return true;
        });
        fs_1.default.writeFileSync(this.filePath, JSON.stringify(filtered, null, 2));
        return filtered.length < beforeCount;
    }
}
exports.FallbackStore = FallbackStore;
// Fallback DB handles
exports.fallbackUsers = new FallbackStore('users');
exports.fallbackScans = new FallbackStore('scans');
exports.fallbackCases = new FallbackStore('cases');
const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sentinel-ai';
    try {
        mongoose_1.default.set('strictQuery', true);
        await mongoose_1.default.connect(mongoURI, {
            serverSelectionTimeoutMS: 2000 // Quick timeout to trigger fallback
        });
        console.log('MongoDB Connected successfully.');
    }
    catch (error) {
        exports.isFallbackDB = true;
        console.warn('⚠️ MongoDB connection failed. Falling back to local JSON database.');
        console.warn(`Local DB path: ${DATA_DIR}`);
    }
};
exports.connectDB = connectDB;
