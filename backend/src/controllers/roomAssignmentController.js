import RoomAssignment from '../models/RoomAssignment.js';
import Student from '../models/Student.js';
import Room from '../models/Room.js';

// @desc    Get all room assignments
// @route   GET /api/assignments
// @access  Private
export const getAssignments = async (req, res) => {
  try {
    const assignments = await RoomAssignment.find({})
      .populate('student', 'name studentId')
      .populate('room', 'number floor');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
export const getAssignmentById = async (req, res) => {
  try {
    const assignment = await RoomAssignment.findById(req.params.id)
      .populate('student', 'name studentId')
      .populate('room', 'number floor');
    
    if (assignment) {
      res.json(assignment);
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new room assignment
// @route   POST /api/assignments
// @access  Private
export const createAssignment = async (req, res) => {
  try {
    const { studentId, roomId, startDate, endDate } = req.body;

    // Check if room exists and has capacity
    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }
    if (room.occupied >= room.capacity) {
      res.status(400).json({ message: 'Room is at full capacity' });
      return;
    }

    // Check if student exists and isn't already assigned
    const student = await Student.findById(studentId);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    if (student.currentRoom) {
      res.status(400).json({ message: 'Student already has a room assignment' });
      return;
    }

    // Create assignment
    const assignment = await RoomAssignment.create({
      student: studentId,
      room: roomId,
      startDate,
      endDate,
      status: 'active'
    });

    // Update student's current room
    student.currentRoom = roomId;
    await student.save();

    // Populate the response
    const populatedAssignment = await assignment.populate([
      { path: 'student', select: 'name studentId' },
      { path: 'room', select: 'number floor' }
    ]);

    res.status(201).json(populatedAssignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update room assignment
// @route   PUT /api/assignments/:id
// @access  Private
export const updateAssignment = async (req, res) => {
  try {
    const { status, endDate } = req.body;
    const assignment = await RoomAssignment.findById(req.params.id);

    if (assignment) {
      // If completing or cancelling assignment, update student's current room
      if ((status === 'completed' || status === 'cancelled') && assignment.status === 'active') {
        const student = await Student.findById(assignment.student);
        if (student) {
          student.currentRoom = null;
          await student.save();
        }
      }

      assignment.status = status || assignment.status;
      assignment.endDate = endDate || assignment.endDate;

      const updatedAssignment = await assignment.save();
      const populatedAssignment = await updatedAssignment.populate([
        { path: 'student', select: 'name studentId' },
        { path: 'room', select: 'number floor' }
      ]);

      res.json(populatedAssignment);
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete room assignment
// @route   DELETE /api/assignments/:id
// @access  Private
export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await RoomAssignment.findById(req.params.id);

    if (assignment) {
      if (assignment.status === 'active') {
        res.status(400).json({ message: 'Cannot delete active assignment' });
        return;
      }
      await assignment.deleteOne();
      res.json({ message: 'Assignment removed' });
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};