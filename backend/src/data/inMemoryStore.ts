import bcrypt from 'bcryptjs';

export interface MemoryUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
  profilePic?: string;
  isVerified: boolean;
}

export interface MemoryPet {
  _id: string;
  ownerId: { _id: string; name: string; email: string } | string;
  name: string;
  species: string;
  breed: string;
  age: number;
  weight?: number;
  gender: 'male' | 'female';
  status: 'for_sale' | 'adoptable' | 'not_available';
  price?: number;
  images: string[];
  description?: string;
  healthRecords: string[];
  wellness?: number;
}

export interface MemoryProduct {
  _id: string;
  vendorId: { _id: string; name: string; email: string };
  category: 'food' | 'medicine' | 'accessory' | 'other' | 'Toys' | 'Beds' | 'Grooming' | 'Training' | 'Food';
  title: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  ratings: number;
  numReviews: number;
}

export interface MemoryOrder {
  _id: string;
  buyerId: string;
  orderItems: any[];
  shippingAddress: any;
  paymentMethod: string;
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
}

const demoPasswordHash = bcrypt.hashSync('password123', 10);

export const memoryStore = {
  users: [
    {
      _id: 'user-yash-1',
      name: 'Yash',
      email: 'yash@petatlas.local',
      password: demoPasswordHash,
      role: 'owner',
      phone: '+1-555-0101',
      profilePic: '',
      isVerified: true,
    },
  ] as MemoryUser[],

  pets: [
    {
      _id: 'pet-1',
      ownerId: { _id: 'user-yash-1', name: 'Yash', email: 'yash@smartpaws.local' },
      name: 'Buddy',
      species: 'Dog',
      breed: 'Golden Retriever',
      age: 3,
      weight: 28,
      gender: 'male',
      status: 'not_available',
      images: ['public/golden_retriever.jpg'],
      description: 'Friendly, energetic Golden Retriever who loves morning fetch and swimming.',
      healthRecords: ['Rabies Vaccination (Up to date)', 'Annual Wellness Exam - Healthy'],
      wellness: 92,
    },
    {
      _id: 'pet-2',
      ownerId: { _id: 'user-yash-1', name: 'Yash', email: 'yash@smartpaws.local' },
      name: 'Max',
      species: 'Dog',
      breed: 'Beagle',
      age: 2,
      weight: 11,
      gender: 'male',
      status: 'adoptable',
      images: ['public/pets_dataset/Beagle/Beagle_1.jpg'],
      description: 'Curious and affectionate Beagle looking for an active home.',
      healthRecords: ['DHPP Booster Complete', 'Microchipped'],
      wellness: 89,
    },
    {
      _id: 'pet-3',
      ownerId: { _id: 'user-yash-1', name: 'Yash', email: 'yash@smartpaws.local' },
      name: 'Bella',
      species: 'Dog',
      breed: 'Labrador Retriever',
      age: 4,
      weight: 26,
      gender: 'female',
      status: 'not_available',
      images: ['public/pets_dataset/Labrador_Retriever/Labrador Retriever_1.jpg'],
      description: 'Gentle family companion and certified therapy pup.',
      healthRecords: ['Heartworm Negative', 'Dental Cleaning (2026)'],
      wellness: 95,
    },
    {
      _id: 'pet-4',
      ownerId: { _id: 'user-yash-1', name: 'Yash', email: 'yash@smartpaws.local' },
      name: 'Rocky',
      species: 'Dog',
      breed: 'German Shepherd',
      age: 3,
      weight: 34,
      gender: 'male',
      status: 'adoptable',
      images: ['public/pets_dataset/German_Shepherd/German Shepherd_1.jpg'],
      description: 'Loyal, intelligent German Shepherd trained in basic obedience.',
      healthRecords: ['Full Vaccination Panel', 'Hip Check Normal'],
      wellness: 90,
    },
    {
      _id: 'pet-5',
      ownerId: { _id: 'user-yash-1', name: 'Yash', email: 'yash@smartpaws.local' },
      name: 'Coco',
      species: 'Dog',
      breed: 'Poodle',
      age: 2,
      weight: 8,
      gender: 'female',
      status: 'adoptable',
      images: ['public/pets_dataset/Poodle/Poodle_1.jpg'],
      description: 'Hypoallergenic, playful Poodle who loves agility games.',
      healthRecords: ['Rabies & Bordetella Current'],
      wellness: 94,
    },
  ] as MemoryPet[],

  products: [
    {
      _id: 'prod-1',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Food',
      title: 'Organic Salmon & Oats Kibble',
      description: 'Complete grain-friendly daily nutrition formulated for shiny coats and joint support.',
      price: 34.99,
      stock: 42,
      images: ['public/golden_retriever.jpg'],
      ratings: 4.9,
      numReviews: 128,
    },
    {
      _id: 'prod-2',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Toys',
      title: 'Braided Natural Chew Rope Toy',
      description: 'Durable cotton-blend tug and chew rope that helps clean teeth during play.',
      price: 14.99,
      stock: 85,
      images: ['public/chew_rope_toy.png'],
      ratings: 4.8,
      numReviews: 94,
    },
    {
      _id: 'prod-3',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Beds',
      title: 'Orthopedic Cloud Lounger Bed',
      description: 'Memory-foam bolster bed with machine-washable breathable cover.',
      price: 89.99,
      stock: 19,
      images: ['public/dog_bed.png'],
      ratings: 4.9,
      numReviews: 211,
    },
    {
      _id: 'prod-4',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Training',
      title: 'Handcrafted Leather Collar',
      description: 'Full-grain leather collar with solid brass hardware and engraved tag ring.',
      price: 38.50,
      stock: 30,
      images: ['public/leather_dog_collar.png'],
      ratings: 4.7,
      numReviews: 67,
    },
    {
      _id: 'prod-5',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Grooming',
      title: 'Botanical Oat & Aloe Coat Brush Kit',
      description: 'Gentle deshedding slicker brush and soothing grooming mist for sensitive skin.',
      price: 22.99,
      stock: 54,
      images: ['public/rope_toys.jpg'],
      ratings: 4.8,
      numReviews: 73,
    },
    {
      _id: 'prod-6',
      vendorId: { _id: 'user-yash-1', name: 'Pet Atlas Store', email: 'store@smartpaws.local' },
      category: 'Food',
      title: 'Daily Probiotic & Omega Soft Chews',
      description: 'Vet-formulated digestive and immune support chews for dogs of all ages.',
      price: 26.00,
      stock: 61,
      images: ['public/hero_image.png'],
      ratings: 4.9,
      numReviews: 145,
    },
  ] as MemoryProduct[],

  orders: [] as MemoryOrder[],

  posts: [
    {
      id: 1,
      author: 'Sarah M.',
      pet: 'Luna',
      avatar: 'S',
      time: '2h ago',
      content: 'Luna just mastered fetch at Golden Gate Park! 🎾',
      image: '/public/golden_retriever.jpg',
      likes: 247,
      liked: false,
      comments: ['Way to go Luna!'],
    },
    {
      id: 2,
      author: 'John D.',
      pet: 'Max',
      avatar: 'J',
      time: '4h ago',
      content: 'Morning checkup complete with zero stress! Love having all vaccine records in one place.',
      image: '/public/pets_dataset/Beagle/Beagle_1.jpg',
      likes: 512,
      liked: false,
      comments: [],
    },
    {
      id: 3,
      author: 'Emily K.',
      pet: 'Coco',
      avatar: 'E',
      time: '6h ago',
      content: 'Fresh groom and new braided chew rope from the marketplace!',
      image: '/public/pets_dataset/Poodle/Poodle_1.jpg',
      likes: 189,
      liked: false,
      comments: [],
    },
  ],

  appointments: [] as any[],
  adoptions: [] as any[],
  activityLogs: [
    { id: 'log-1', petId: 'pet-1', date: 'Today, 7:30 AM', title: 'Morning Walk — 45 mins (3.4 km)', type: 'Activity' },
    { id: 'log-2', petId: 'pet-1', date: 'Yesterday', title: 'Weight Check — 28.0 kg (Ideal)', type: 'Health' },
    { id: 'log-3', petId: 'pet-1', date: '3 days ago', title: 'Heartworm Chewable Administered', type: 'Medication' },
  ] as any[],
};
