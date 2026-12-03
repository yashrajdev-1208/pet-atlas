import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

interface PetIndexEntry {
  id: string;
  image: string;
  dataset: string;
  species: string;
  breed: string;
  metadata?: Record<string, any>;
}

let cachedIndex: PetIndexEntry[] | null = null;
let cachedDatasets: Record<string, number> = {};
let cachedBreeds: string[] = [];

function normalizeImagePath(entry: PetIndexEntry): string {
  const raw = entry.image || '';
  if (raw.startsWith('/archive_processed/')) return raw;
  if (raw.startsWith('/archive/PetImages/')) return raw;
  if (raw.startsWith('/pets_dataset/')) return raw;
  if (raw.startsWith('/')) return raw;
  return `/${raw}`;
}

function loadPetIndex(): PetIndexEntry[] {
  if (cachedIndex) return cachedIndex;

  const indexPath = path.resolve(__dirname, '../../../frontend/public/pet-index.json');
  if (!fs.existsSync(indexPath)) {
    cachedIndex = [];
    return cachedIndex;
  }

  try {
    const raw = fs.readFileSync(indexPath, 'utf8');
    const parsed = JSON.parse(raw);
    const list: PetIndexEntry[] = Array.isArray(parsed.pets) ? parsed.pets : [];

    // Filter out thumbnail duplicates so users see crisp full photos while keeping all datasets
    const cleaned: PetIndexEntry[] = [];
    const dsCounts: Record<string, number> = {};
    const breedSet = new Set<string>();

    for (const item of list) {
      if (item.image && item.image.includes('_thumb.')) continue;
      const normalized = {
        ...item,
        image: normalizeImagePath(item),
        species: item.species || (item.dataset === 'public_dataset' ? 'dog' : 'pet'),
        breed: (item.breed || 'Mixed').replace(/_/g, ' '),
      };
      cleaned.push(normalized);
      dsCounts[normalized.dataset] = (dsCounts[normalized.dataset] || 0) + 1;
      if (normalized.breed && normalized.breed.toLowerCase() !== 'unclassified') {
        breedSet.add(normalized.breed);
      }
    }

    cachedIndex = cleaned;
    cachedDatasets = dsCounts;
    cachedBreeds = Array.from(breedSet).sort();
    return cachedIndex;
  } catch (err) {
    console.error('Failed to load pet-index.json:', err);
    cachedIndex = [];
    return cachedIndex;
  }
}

export const getGalleryImages = (req: Request, res: Response): void => {
  const items = loadPetIndex();
  const dataset = String(req.query.dataset || 'all').trim();
  const species = String(req.query.species || 'all').trim().toLowerCase();
  const breed = String(req.query.breed || 'all').trim().toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(60, Math.max(6, parseInt(String(req.query.limit || '24'), 10) || 24));
  const shuffle = String(req.query.shuffle || '').toLowerCase() === 'true';

  const filtered = items.filter((item) => {
    if (dataset !== 'all' && item.dataset !== dataset) return false;
    if (species !== 'all' && item.species.toLowerCase() !== species) return false;
    if (breed !== 'all' && item.breed.toLowerCase() !== breed) return false;
    if (q) {
      const hay = `${item.id} ${item.breed} ${item.species} ${item.dataset}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  let pageItems: PetIndexEntry[];
  if (shuffle && filtered.length > limit) {
    const pool = [...filtered];
    for (let i = pool.length - 1; i > 0 && i >= pool.length - limit - 1; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    pageItems = pool.slice(pool.length - limit);
  } else {
    const start = (safePage - 1) * limit;
    pageItems = filtered.slice(start, start + limit);
  }

  res.json({
    total,
    totalUploaded: items.length,
    page: safePage,
    limit,
    totalPages,
    datasets: cachedDatasets,
    breeds: cachedBreeds,
    items: pageItems,
  });
};
