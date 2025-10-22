import mongoose from 'mongoose';
import Room from '../models/Room.js';

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({});
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:id
// @access  Private
export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (room) {
      res.json(room);
    } else {
      res.status(404).json({ message: 'Room not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private
export const createRoom = async (req, res) => {
  try {
    const { number, floor, capacity, type } = req.body;

    // Validation
    if (!number || !floor || !capacity || !type) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const roomExists = await Room.findOne({ number });
    if (roomExists) {
      return res.status(400).json({ message: 'Room number already exists' });
    }

    // Validate room type
    const validTypes = ['Standard', 'Single', 'Double', 'Suite'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid room type' });
    }

    // Validate capacity
    if (capacity < 1 || capacity > 6) {
      return res.status(400).json({ message: 'Capacity must be between 1 and 6' });
    }

    const room = await Room.create({
      number,
      floor,
      capacity,
      type,
      status: 'available'
    });

    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ 
      message: error.message || 'Failed to create room',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private
export const updateRoom = async (req, res) => {
  try {
    const { number, floor, capacity, type, status } = req.body;
    const room = await Room.findById(req.params.id);

    if (room) {
      room.number = number || room.number;
      room.floor = floor || room.floor;
      room.capacity = capacity || room.capacity;
      room.type = type || room.type;
      room.status = status || room.status;

      const updatedRoom = await room.save();
      res.json(updatedRoom);
    } else {
      res.status(404).json({ message: 'Room not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }

    // Check for active assignments
    const RoomAssignment = mongoose.model('RoomAssignment');
    const activeAssignment = await RoomAssignment.findOne({
      room: room._id,
      status: { $in: ['active', 'pending'] }
    });

    if (activeAssignment) {
      res.status(400).json({ message: 'Cannot delete room with active or pending assignments' });
      return;
    }

    if (room.occupied > 0) {
      res.status(400).json({ message: 'Cannot delete room with current occupants' });
      return;
    }

    await room.deleteOne();
    res.json({ message: 'Room removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};