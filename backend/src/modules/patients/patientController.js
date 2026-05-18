const Patient = require('./patientModel');

// @desc    Get all patients (with search & pagination)
// @route   GET /api/patients
// @access  Private (Admin, Doctor, Receptionist)
const getPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Search query
    let query = {};
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = {
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { phone: searchRegex },
          { email: searchRegex }
        ]
      };
    }

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: patients.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: patients
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
const getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('medicalHistory.recordedBy', 'name role');
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }

    // Role-based access check if logged in user is a patient
    if (req.user.role === 'patient' && patient.userId?.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to access this record');
    }

    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new patient
// @route   POST /api/patients
// @access  Private (Admin, Doctor, Receptionist)
const createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Private (Admin, Doctor, Receptionist)
const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private (Admin)
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Add medical history
// @route   POST /api/patients/:id/history
// @access  Private (Doctor)
const addMedicalHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      res.status(404);
      throw new Error('Patient not found');
    }

    const newHistory = {
      title: req.body.title,
      description: req.body.description,
      recordedBy: req.user._id
    };

    patient.medicalHistory.unshift(newHistory); // add to beginning
    await patient.save();

    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  addMedicalHistory
};
