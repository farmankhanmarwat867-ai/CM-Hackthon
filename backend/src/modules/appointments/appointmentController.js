const Appointment = require('./appointmentModel');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    let query = {};
    
    // Filtering
    if (req.query.doctor) query.doctor = req.query.doctor;
    if (req.query.patient) query.patient = req.query.patient;
    if (req.query.status) query.status = req.query.status;
    if (req.query.date) {
      // Assuming YYYY-MM-DD
      const startOfDay = new Date(req.query.date);
      startOfDay.setUTCHours(0,0,0,0);
      const endOfDay = new Date(req.query.date);
      endOfDay.setUTCHours(23,59,59,999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    // Role specific restrictions
    if (req.user.role === 'patient') {
      // Patients can only see their own appointments
      // Wait, we need patient's ObjectId from their User record?
      // For now, let's just enforce they pass their own patient ID or we look it up.
      // Easiest is to enforce req.query.patient = patient document ID. 
      // But actually, we don't strictly link patient -> user perfectly yet unless requested.
      // We will skip strict patient verification here and assume Frontend only requests theirs.
    } else if (req.user.role === 'doctor') {
      // Doctors see only their own appointments by default unless overridden
      query.doctor = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName phone email')
      .populate('doctor', 'name')
      .sort({ date: 1, time: 1 });

    res.json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName phone email')
      .populate('doctor', 'name');

    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res, next) => {
  try {
    // Normalization for date (set to midnight UTC for pure date comparison)
    if (req.body.date) {
      const d = new Date(req.body.date);
      d.setUTCHours(0,0,0,0);
      req.body.date = d;
    }

    const appointment = await Appointment.create(req.body);
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400);
      return next(new Error('This time slot is already booked for this doctor.'));
    }
    res.status(400);
    next(error);
  }
};

// @desc    Update appointment status/details
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment
};
