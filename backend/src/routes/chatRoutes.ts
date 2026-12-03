import express from 'express';
import { getChatStatus, sendChatMessage } from '../controllers/chatController';

const router = express.Router();

router.get('/status', getChatStatus);
router.post('/', sendChatMessage);

export default router;
