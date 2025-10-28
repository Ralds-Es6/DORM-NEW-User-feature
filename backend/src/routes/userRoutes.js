import express from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  createAdmin,
  getUsers,
  updateUserStatus,
  getPendingApprovals
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', registerUser);
router.post('/login', loginUser);
router.post('/create-admin', createAdmin);
router.get('/profile', protect, getUserProfile);
router.get('/', protect, admin, getUsers);
router.get('/pending-approvals', protect, admin, getPendingApprovals);
router.put('/:id/status', protect, admin, updateUserStatus);

export default router;