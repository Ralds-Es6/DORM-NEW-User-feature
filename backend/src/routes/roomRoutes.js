import express from 'express';
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  requestRoom,
  getAvailableRooms,
  getMyRoom
} from '../controllers/roomController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes - both regular users and admins can access
router.get('/', protect, getRooms);
router.get('/available', protect, getAvailableRooms);
router.get('/:id', protect, getRoomById);

// User routes - any authenticated user can access
router.get('/my-room', protect, getMyRoom);
router.post('/:id/request', protect, requestRoom);

// Admin only routes
router.post('/', protect, admin, createRoom);
router.put('/:id', protect, admin, updateRoom);
router.delete('/:id', protect, admin, deleteRoom);

export default router;