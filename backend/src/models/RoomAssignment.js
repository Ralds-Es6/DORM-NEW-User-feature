import mongoose from 'mongoose';

const roomAssignmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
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
      enum: ['pending', 'active', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Middleware to update room occupancy when assignment is created/updated
roomAssignmentSchema.pre('save', async function(next) {
  if (this.isNew && this.status === 'active') {
    const room = await this.model('Room').findById(this.room);
    if (room) {
      room.occupied = room.occupied + 1;
      room.status = room.occupied >= room.capacity ? 'occupied' : 'available';
      await room.save();
    }
  }
  next();
});

// Middleware to update room occupancy when assignment is cancelled/completed
roomAssignmentSchema.pre('findOneAndUpdate', async function(next) {
  const assignment = await this.model.findOne(this.getQuery());
  if (assignment && assignment.status === 'active' && 
      (this._update.status === 'cancelled' || this._update.status === 'completed')) {
    const room = await this.model('Room').findById(assignment.room);
    if (room) {
      room.occupied = Math.max(0, room.occupied - 1);
      room.status = room.occupied >= room.capacity ? 'occupied' : 'available';
      await room.save();
    }
  }
  next();
});

const RoomAssignment = mongoose.model('RoomAssignment', roomAssignmentSchema);
export default RoomAssignment;