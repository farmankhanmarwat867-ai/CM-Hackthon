const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a medicine name']
  },
  dosage: {
    type: String,
    required: [true, 'Please add a dosage (e.g., 500mg)']
  },
  frequency: {
    type: String,
    required: [true, 'Please add frequency (e.g., 1-0-1 or Twice daily)']
  },
  duration: {
    type: String,
    required: [true, 'Please add duration (e.g., 7 days)']
  },
  instructions: {
    type: String,
    default: ''
  }
});

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Please add a patient']
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add a doctor']
  },
  date: {
    type: Date,
    default: Date.now
  },
  diagnosis: {
    type: String,
    required: [true, 'Please add a diagnosis']
  },
  medicines: [medicineSchema],
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);
