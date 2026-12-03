import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { connectDB, isDbConnected } from './config/db';
import authRoutes from './routes/authRoutes';
import petRoutes from './routes/petRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import placesRoutes from './routes/placesRoutes';
import galleryRoutes from './routes/galleryRoutes';
import communityRoutes from './routes/communityRoutes';
import chatRoutes from './routes/chatRoutes';

dotenv.config();

const app = express();

// Middleware
app.use(express.json({ limit: '15mb' }));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// Health Check
app.get(['/api/health', '/api/v1/health'], (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    storage: isDbConnected() ? 'mongodb' : 'memory-fallback',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/pets', petRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/places', placesRoutes);
app.use('/api/v1/gallery', galleryRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1', communityRoutes);

// Merged Frontend & All Uploaded Dataset Directories
const rootDir = path.resolve(__dirname, '../..');
const frontendDir = path.join(rootDir, 'frontend');

app.use('/archive_processed', express.static(path.join(rootDir, 'archive_processed')));
app.use('/archive', express.static(path.join(rootDir, 'archive')));
app.use('/pets_dataset', express.static(path.join(frontendDir, 'public/pets_dataset')));
app.use('/models', express.static(path.join(frontendDir, 'public/models')));
app.use('/public', express.static(path.join(frontendDir, 'public')));
app.use(express.static(frontendDir));

app.get('/api', (_req: Request, res: Response) => {
  res.send('PETATLAS API is running...');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`PetAtlas Full-Stack Server running at http://localhost:${PORT}`);
  });
};

startServer();
