const Patient = require('../modules/patients/patientModel');
const Appointment = require('../modules/appointments/appointmentModel');
const Prescription = require('../modules/prescriptions/prescriptionModel');

const checkSubscriptionLimit = (resource) => {
  return async (req, res, next) => {
    try {
      // Admins have unrestricted access
      if (req.user.role === 'admin') {
        return next();
      }

      // If Pro plan is active, bypass limits
      if (req.user.plan === 'pro') {
        return next();
      }

      // Free Plan is limited to exactly 3 documents per key resource
      const LIMIT = 3;
      let count = 0;

      if (resource === 'patients') {
        count = await Patient.countDocuments();
      } else if (resource === 'appointments') {
        // Check doctor-specific booking count
        count = await Appointment.countDocuments({ doctor: req.user._id });
      } else if (resource === 'prescriptions') {
        count = await Prescription.countDocuments({ doctor: req.user._id });
      }

      if (count >= LIMIT) {
        res.status(403);
        return next(new Error(`Subscription Limit Reached: Free plan is limited to a maximum of ${LIMIT} ${resource}. Please upgrade your plan to Pro to unlock unlimited usage!`));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { checkSubscriptionLimit };
