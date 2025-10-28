import mongoose from 'mongoose';

const roomAssignmentSchema = new mongoose.Schema(
  {
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'approved', 'rejected', 'active', 'completed'],
      default: 'pending',
    },
    notes: {
      type: String,
    }
  },
  {
    timestamps: true,
  }
);

// Middleware to handle room status updates when assignment status changes
roomAssignmentSchema.pre('save', async function(next) {
  if (this.isModified('status')) {
    const Room = this.model('Room');
    const room = await Room.findById(this.room);
    
    if (!room) {
      next(new Error('Room not found'));
      return;
    }

    // Store previous status for comparison
    const previousStatus = this._previousStatus || this.status;

    // Handle different status transitions
    switch (this.status) {
      case 'pending':
        room.status = 'pending';
        break;
        
      case 'approved':
        if (previousStatus === 'pending') {
          room.status = 'pending'; // Keep room pending until actual check-in
        }
        break;

      case 'active':
        if (['approved', 'pending'].includes(previousStatus)) {
          room.occupied = room.occupied + 1;
          if (!room.currentOccupants.includes(this.requestedBy)) {
            room.currentOccupants.push(this.requestedBy);
          }
          room.status = room.occupied >= room.capacity ? 'occupied' : 'available';
        }
        break;

      case 'completed':
      case 'rejected':
        if (['active', 'approved', 'pending'].includes(previousStatus)) {
          if (previousStatus === 'active') {
            room.occupied = Math.max(0, room.occupied - 1);
            room.currentOccupants = room.currentOccupants.filter(
              occupant => occupant.toString() !== this.requestedBy.toString()
            );
          }
          room.status = room.occupied >= room.capacity ? 'occupied' : 'available';
        }
        break;
    }

    await room.save();
    // Store the current status for next comparison
    this._previousStatus = this.status;
  }
  next();
});

const RoomAssignment = mongoose.model('RoomAssignment', roomAssignmentSchema);
export default RoomAssignment;