import express from 'express';
import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment
} from '../controllers/roomAssignmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getAssignments)
  .post(protect, createAssignment);

router.route('/:id')
  .get(protect, getAssignmentById)
  .put(protect, updateAssignment)
  .delete(protect, deleteAssignment);

export default router;