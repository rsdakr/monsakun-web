import { Router } from 'express';
import {
  registerGuru,
  loginGuru,
  getCurrentGuru,
} from '../controllers/authController.js';
import { verifyGuruToken } from '../middlewares/authMiddleware.js';

const router = Router();

// POST /api/auth/register
router.post('/register', registerGuru);

// POST /api/auth/login
router.post('/login', loginGuru);

// GET /api/auth/me
router.get('/me', verifyGuruToken, getCurrentGuru);

export default router;
