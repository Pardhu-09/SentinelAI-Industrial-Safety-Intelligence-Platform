import { Schema, model } from 'mongoose';

export interface IUser {
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'user';
  twoFAEnabled: boolean;
  twoFASecret?: string;
  createdAt?: string;
  updatedAt?: string;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  twoFAEnabled: { type: Boolean, default: false },
  twoFASecret: { type: String }
}, {
  timestamps: true
});

export const UserModel = model<IUser>('User', UserSchema);
export default UserModel;
