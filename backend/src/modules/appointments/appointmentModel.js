const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Patient reference is required'],
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Doctor reference is required'],
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  time: {
    type: String, // E.g., '10:00 AM'
    required: [true, 'Appointment time is required'],
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending',
  },
  reason: {
    type: String,
    required: [true, 'Reason for appointment is required'],
  },
  notes: {
    type: String,
    default: '',
  }
}, { timestamps: true });

// Prevent double booking for a doctor at the same time
appointmentSchema.index({ doctor: 1, date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
