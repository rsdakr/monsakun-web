import { Router } from 'express';
import { verifyGuruToken } from '../middlewares/authMiddleware.js';
import {
  getSessions,
  createSession,
  updateSession,
  deleteSession,
  duplicateSession,
  getSessionQuestionsAdmin,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getSessionProgress,
} from '../controllers/adminController.js';

const router = Router();

// Semua endpoint guru/admin diproteksi dengan JWT
router.use(verifyGuruToken);

// Sesi / Kelas (t_sesi)
router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.patch('/sessions/:id', updateSession);
router.delete('/sessions/:id', deleteSession);
router.post('/sessions/:id/duplicate', duplicateSession);

// Bank Soal per Sesi (t_soal, t_opsi, t_kunci)
router.get('/sessions/:sessionId/questions', getSessionQuestionsAdmin);
router.post('/sessions/:sessionId/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

// Progres Siswa per Sesi
router.get('/sessions/:sessionId/progress', getSessionProgress);

export default router;
