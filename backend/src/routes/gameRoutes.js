import { Router } from 'express';
import {
  previewSessionByCode,
  joinSession,
  getSessionQuestions,
  checkAnswer,
  getLeaderboard,
} from '../controllers/gameController.js';

const router = Router();

// GET /api/game/preview/:kodeKelas
router.get('/preview/:kodeKelas', previewSessionByCode);

// POST /api/game/join
router.post('/join', joinSession);

// GET /api/game/sessions/:kodeKelas/questions
router.get('/sessions/:kodeKelas/questions', getSessionQuestions);

// POST /api/game/check-answer
router.post('/check-answer', checkAnswer);

// GET /api/game/leaderboard/:kodeKelas
router.get('/leaderboard/:kodeKelas', getLeaderboard);

export default router;
