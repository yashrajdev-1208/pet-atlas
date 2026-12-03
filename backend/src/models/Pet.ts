import mongoose from 'mongoose';

export interface IPet extends mongoose.Document {
  ownerId: mongoose.Schema.Types.ObjectId;
  name: string;
  species: string;
  breed: string;
  age: number;
  gender: 'male' | 'female';
  healthRecords: string[];
  status: 'for_sale' | 'adoptable' | 'not_available';
  price?: number;
  images: string[];
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const petSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    name: {
      type: String,
      required: true,
    },
    species: {
      type: String,
      required: true,
    },
    breed: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female'],
      required: true,
    },
    healthRecords: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: ['for_sale', 'adoptable', 'not_available'],
      default: 'not_available',
    },
    price: {
      type: Number,
    },
    images: [
      {
        type: String,
      },
    ],
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Pet = mongoose.model<IPet>('Pet', petSchema);

export default Pet;
