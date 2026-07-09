import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

export let isFallbackDB = false;

// Custom JSON File Database for fallback demo-mode
const DATA_DIR = path.join(__dirname, '../../data');

export class FallbackStore {
  private filePath: string;

  constructor(collectionName: string) {
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.initFile();
  }

  private initFile() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]));
    }
  }

  public async find(query?: any): Promise<any[]> {
    const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    if (!query) return data;
    return data.filter((item: any) => {
      for (const key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  public async findOne(query: any): Promise<any | null> {
    const items = await this.find(query);
    return items.length > 0 ? items[0] : null;
  }

  public async findById(id: string): Promise<any | null> {
    return this.findOne({ _id: id });
  }

  public async create(doc: any): Promise<any> {
    const data = await this.find();
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    data.push(newDoc);
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    return newDoc;
  }

  public async findByIdAndUpdate(id: string, update: any, options: any = { new: true }): Promise<any | null> {
    const data = await this.find();
    const index = data.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    // Support either direct update or $set-like structure
    const updatedFields = update.$set ? update.$set : update;
    data[index] = {
      ...data[index],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    return data[index];
  }

  public async deleteOne(query: any): Promise<boolean> {
    const data = await this.find();
    const beforeCount = data.length;
    const filtered = data.filter((item: any) => {
      let matchesAll = true;
      for (const key in query) {
        if (item[key] !== query[key]) {
          matchesAll = false;
          break;
        }
      }
      return !matchesAll;
    });
    fs.writeFileSync(this.filePath, JSON.stringify(filtered, null, 2));
    return filtered.length < beforeCount;
  }
}

// Fallback DB handles
export const fallbackUsers = new FallbackStore('users');
export const fallbackScans = new FallbackStore('scans');
export const fallbackCases = new FallbackStore('cases');
export const fallbackDigitalArrestCases = new FallbackStore('digital_arrest_cases');
export const fallbackChats = new FallbackStore('ai_chats');

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sentinel-ai';
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000 // Quick timeout to trigger fallback
    });
    console.log('MongoDB Connected successfully.');
  } catch (error) {
    isFallbackDB = true;
    console.warn('⚠️ MongoDB connection failed. Falling back to local JSON database.');
    console.warn(`Local DB path: ${DATA_DIR}`);
  }
};
