import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends mongoose.Document {
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'owner' | 'breeder' | 'vet' | 'shop' | 'trainer' | 'groomer' | 'shelter' | 'delivery';
  phone?: string;
  profilePic?: string;
  isVerified: boolean;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
    },
    role: {
      type: String,
      enum: ['admin', 'owner', 'breeder', 'vet', 'shop', 'trainer', 'groomer', 'shelter', 'delivery'],
      default: 'owner',
    },
    phone: {
      type: String,
    },
    profilePic: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    location: {
      lat: Number,
      lng: Number,
      address: String,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.matchPassword = async function (enteredPassword: string) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model<IUser>('User', userSchema);

export default User;
