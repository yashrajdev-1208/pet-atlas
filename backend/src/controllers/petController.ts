import { Request, Response } from 'express';
import Pet from '../models/Pet';
import { isDbConnected } from '../config/db';
import { memoryStore } from '../data/inMemoryStore';

export const getPets = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const pets = await Pet.find({}).populate('ownerId', 'name email');
      res.json(pets);
      return;
    }
    res.json(memoryStore.pets);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getPetById = async (req: Request, res: Response): Promise<void> => {
  try {
    if (isDbConnected()) {
      const pet = await Pet.findById(req.params.id).populate('ownerId', 'name email');
      if (pet) {
        res.json(pet);
      } else {
        res.status(404).json({ message: 'Pet not found' });
      }
      return;
    }

    const pet = memoryStore.pets.find((p) => p._id === req.params.id);
    if (pet) {
      res.json(pet);
    } else {
      res.status(404).json({ message: 'Pet not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createPet = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name = 'Sample Pet',
      species = 'Dog',
      breed = 'Golden Retriever',
      age = 1,
      weight = 15,
      gender = 'male',
      status = 'not_available',
      price = 0,
      images = ['public/golden_retriever.jpg'],
      description = 'Healthy, happy companion.',
    } = req.body || {};

    if (isDbConnected()) {
      const pet = new Pet({
        ownerId: (req as any).user._id,
        name,
        species,
        breed,
        age,
        gender,
        status,
        price,
        images,
        description,
      });

      const createdPet = await pet.save();
      res.status(201).json(createdPet);
      return;
    }

    const owner = (req as any).user;
    const newPet = {
      _id: `pet-${Date.now()}`,
      ownerId: {
        _id: owner?._id || 'user-yash-1',
        name: owner?.name || 'Yash',
        email: owner?.email || 'yash@smartpaws.local',
      },
      name: String(name),
      species: String(species),
      breed: String(breed),
      age: Number(age) || 1,
      weight: Number(weight) || 15,
      gender: gender === 'female' ? ('female' as const) : ('male' as const),
      status: status as 'for_sale' | 'adoptable' | 'not_available',
      price: Number(price) || 0,
      images: Array.isArray(images) && images.length ? images : ['public/golden_retriever.jpg'],
      description: String(description),
      healthRecords: ['Initial Wellness Checkup'],
      wellness: 90,
    };

    memoryStore.pets.unshift(newPet);
    res.status(201).json(newPet);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePet = async (req: Request, res: Response): Promise<void> => {
  try {
    const petId = req.params.id;
    const { name, species, breed, age, weight, gender, status, description, wellness, addHealthRecord } = req.body || {};

    if (isDbConnected()) {
      const pet = await Pet.findById(petId);
      if (!pet) {
        res.status(404).json({ message: 'Pet not found' });
        return;
      }
      if (name !== undefined) pet.name = String(name);
      if (species !== undefined) pet.species = String(species);
      if (breed !== undefined) pet.breed = String(breed);
      if (age !== undefined) pet.age = Number(age);
      if (gender !== undefined) pet.gender = gender === 'female' ? 'female' : 'male';
      if (status !== undefined) pet.status = status;
      if (description !== undefined) pet.description = String(description);
      if (addHealthRecord) pet.healthRecords.unshift(String(addHealthRecord));

      const updated = await pet.save();
      res.json(updated);
      return;
    }

    const pet = memoryStore.pets.find((p) => p._id === petId);
    if (!pet) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }
    if (name !== undefined) pet.name = String(name);
    if (species !== undefined) pet.species = String(species);
    if (breed !== undefined) pet.breed = String(breed);
    if (age !== undefined) pet.age = Number(age);
    if (weight !== undefined) pet.weight = Number(weight);
    if (gender !== undefined) pet.gender = gender === 'female' ? 'female' : 'male';
    if (status !== undefined) pet.status = status;
    if (description !== undefined) pet.description = String(description);
    if (wellness !== undefined) pet.wellness = Math.max(0, Math.min(100, Number(wellness)));
    if (addHealthRecord) pet.healthRecords.unshift(String(addHealthRecord));

    res.json(pet);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePet = async (req: Request, res: Response): Promise<void> => {
  try {
    const petId = req.params.id;

    if (isDbConnected()) {
      const pet = await Pet.findByIdAndDelete(petId);
      if (!pet) {
        res.status(404).json({ message: 'Pet not found' });
        return;
      }
      res.json({ message: 'Pet profile removed', id: petId });
      return;
    }

    const idx = memoryStore.pets.findIndex((p) => p._id === petId);
    if (idx === -1) {
      res.status(404).json({ message: 'Pet not found' });
      return;
    }
    memoryStore.pets.splice(idx, 1);
    res.json({ message: 'Pet profile removed', id: petId });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
