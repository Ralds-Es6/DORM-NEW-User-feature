import RoomAssignment from '../models/RoomAssignment.js';
import Room from '../models/Room.js';
import Student from '../models/Student.js';

// @desc    Get all assignments (filtered by role)
// @route   GET /api/assignments
// @access  Private
export const getAssignments = async (req, res) => {
  try {
    let assignments;
    if (req.user.isAdmin || req.user.role === 'admin') {
      // Admins see all assignments
      assignments = await RoomAssignment.find()
        .populate('requestedBy', 'name email')
        .populate('room', 'number floor type')
        .sort('-createdAt');
    } else {
      // Users see only their own assignments
      assignments = await RoomAssignment.find({ requestedBy: req.user._id })
        .populate('room', 'number floor type')
        .sort('-createdAt');
    }
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assignment by ID
// @route   GET /api/assignments/:id
// @access  Private/Admin
export const getAssignmentById = async (req, res) => {
  try {
    const assignment = await RoomAssignment.findById(req.params.id)
      .populate('room', 'number floor type')
      .populate('userId', 'name email');

    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    res.json(assignment);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message || 'Server Error',
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Create new assignment
// @route   POST /api/assignments
// @access  Private
export const createAssignment = async (req, res) => {
  try {
    const { roomId, startDate, endDate } = req.body;

    // Check if room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }
    if (room.status !== 'available') {
      res.status(400);
      throw new Error('Room is not available for assignment');
    }

    // Check if user already has an active or pending assignment
    const existingAssignment = await RoomAssignment.findOne({
      requestedBy: req.user._id,
      status: { $in: ['pending', 'active'] }
    });

    if (existingAssignment) {
      res.status(400);
      throw new Error('You already have a pending or active room assignment');
    }

    const assignment = await RoomAssignment.create({
      requestedBy: req.user._id,
      room: roomId,
      startDate,
      endDate,
      status: 'pending'
    });

    const populatedAssignment = await RoomAssignment.findById(assignment._id)
      .populate('requestedBy', 'name email')
      .populate('room', 'number floor type');

    res.status(201).json(populatedAssignment);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({ message: error.message });
  }
};

// @desc    Update assignment status
// @route   PUT /api/assignments/:id
// @access  Private/Admin
export const updateAssignment = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const assignment = await RoomAssignment.findById(req.params.id);

    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    // Update assignment
    assignment.status = status || assignment.status;
    if (notes) assignment.notes = notes;

    const updatedAssignment = await assignment.save();
    const populatedAssignment = await RoomAssignment.findById(updatedAssignment._id)
      .populate('requestedBy', 'name email')
      .populate('room', 'number floor type');

    res.json(populatedAssignment);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({ message: error.message });
  }
};

// @desc    Get pending assignments
// @route   GET /api/assignments/pending
// @access  Private/Admin
export const getPendingAssignments = async (req, res) => {
  try {
    const assignments = await RoomAssignment.find({ status: 'pending' })
      .populate('requestedBy', 'name email')
      .populate('room', 'number floor type')
      .sort('-createdAt');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private/Admin
export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await RoomAssignment.findById(req.params.id);

    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    if (assignment.status === 'active') {
      res.status(400);
      throw new Error('Cannot delete an active assignment');
    }

    await assignment.remove();
    res.json({ message: 'Assignment removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({ message: error.message });
  }
};