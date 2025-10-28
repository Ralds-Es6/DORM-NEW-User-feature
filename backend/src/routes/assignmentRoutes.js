import express from 'express';
import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getPendingAssignments
} from '../controllers/roomAssignmentController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes accessible by all authenticated users
router.get('/', protect, getAssignments);
router.post('/', protect, createAssignment);

// Admin only routes
router.get('/pending', protect, admin, getPendingAssignments);
router.get('/:id', protect, admin, getAssignmentById);
router.put('/:id', protect, admin, updateAssignment);
router.delete('/:id', protect, admin, deleteAssignment);

export default router;