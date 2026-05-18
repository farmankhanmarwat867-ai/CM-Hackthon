const User = require('./userModel');

// @desc    Get all doctors
// @route   GET /api/users/doctors
// @access  Private (Admin)
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single doctor
// @route   GET /api/users/doctors/:id
// @access  Private (Admin)
const getDoctor = async (req, res, next) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== 'doctor') {
      res.status(404);
      throw new Error('Doctor not found');
    }

    res.json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new doctor
// @route   POST /api/users/doctors
// @access  Private (Admin)
const createDoctor = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please add all fields');
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // Create doctor
    const doctor = await User.create({
      name,
      email,
      password,
      role: 'doctor'
    });

    res.status(201).json({
      success: true,
      data: {
        _id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        role: doctor.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor details
// @route   PUT /api/users/doctors/:id
// @access  Private (Admin)
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== 'doctor') {
      res.status(404);
      throw new Error('Doctor not found');
    }

    const { name, email, password } = req.body;

    if (name) doctor.name = name;
    if (email) {
      // Check if email already in use by someone else
      const emailExists = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (emailExists) {
        res.status(400);
        throw new Error('Email is already in use by another user');
      }
      doctor.email = email;
    }
    if (password) {
      if (password.length < 6) {
        res.status(400);
        throw new Error('Password must be at least 6 characters long');
      }
      doctor.password = password; // pre-save hook in userModel will automatically hash it!
    }

    const updatedDoctor = await doctor.save();

    res.json({
      success: true,
      data: {
        _id: updatedDoctor._id,
        name: updatedDoctor.name,
        email: updatedDoctor.email,
        role: updatedDoctor.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete doctor
// @route   DELETE /api/users/doctors/:id
// @access  Private (Admin)
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found');
    }

    if (doctor.role !== 'doctor') {
      res.status(400);
      throw new Error('User is not a doctor');
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor
};
