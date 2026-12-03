import express from 'express';
import { getPets, getPetById, createPet, updatePet, deletePet } from '../controllers/petController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(getPets).post(protect, createPet);
router.route('/:id').get(getPetById).put(protect, updatePet).delete(protect, deletePet);

export default router;
