const Patient = require('../patients/patientModel');
const User = require('../users/userModel');
const Appointment = require('../appointments/appointmentModel');
const Prescription = require('../prescriptions/prescriptionModel');

// @desc    Get Admin Analytics (Metrics & charts data)
// @route   GET /api/analytics/admin
// @access  Private (Admin)
const getAdminAnalytics = async (req, res, next) => {
  try {
    // 1. Core KPIs
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalAppointments = await Appointment.countDocuments();
    
    // Revenue simulation: $100 per completed appointment
    const completedAptsCount = await Appointment.countDocuments({ status: 'completed' });
    const simulatedRevenue = completedAptsCount * 100;

    // 2. Monthly Appointments Trend (Aggregation Pipeline)
    const appointmentsTrend = await Appointment.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ]);

    // Map month numbers to readable names
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedTrend = appointmentsTrend.map(item => ({
      month: `${monthNames[item._id.month - 1]}`,
      appointments: item.count,
      revenue: item.count * 100 // Simulated monthly revenue trend
    }));

    // 3. Most Common Diagnosis (Aggregation Pipeline on Prescriptions)
    const commonDiagnoses = await Prescription.aggregate([
      {
        $group: {
          _id: '$diagnosis',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const formattedDiagnoses = commonDiagnoses.map(item => ({
      name: item._id,
      value: item.count
    }));

    res.json({
      success: true,
      data: {
        kpis: {
          totalPatients,
          totalDoctors,
          totalAppointments,
          simulatedRevenue
        },
        appointmentsTrend: formattedTrend,
        commonDiagnoses: formattedDiagnoses
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Doctor Analytics
// @route   GET /api/analytics/doctor
// @access  Private (Doctor)
const getDoctorAnalytics = async (req, res, next) => {
  try {
    const doctorId = req.user._id;

    // 1. Core stats
    const totalPrescriptions = await Prescription.countDocuments({ doctor: doctorId });
    const pendingAppointmentsCount = await Appointment.countDocuments({ doctor: doctorId, status: 'pending' });
    const completedAppointmentsCount = await Appointment.countDocuments({ doctor: doctorId, status: 'completed' });
    const totalDoctorAppointments = await Appointment.countDocuments({ doctor: doctorId });

    // 2. Daily Appointments trend for this doctor
    const startOfWeek = new Date();
    startOfWeek.setHours(0,0,0,0);
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const dailyAppointments = await Appointment.aggregate([
      {
        $match: {
          doctor: doctorId,
          date: { $gte: startOfWeek }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: '$date' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const formattedDaily = dailyAppointments.map(item => ({
      day: days[item._id - 1],
      appointments: item.count
    }));

    // 3. Status Breakdown
    const statusStats = await Appointment.aggregate([
      { $match: { doctor: doctorId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStatus = statusStats.map(item => ({
      name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
      value: item.count
    }));

    res.json({
      success: true,
      data: {
        kpis: {
          totalPrescriptions,
          pendingAppointmentsCount,
          completedAppointmentsCount,
          totalDoctorAppointments
        },
        dailyAppointments: formattedDaily,
        statusStats: formattedStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminAnalytics,
  getDoctorAnalytics
};
