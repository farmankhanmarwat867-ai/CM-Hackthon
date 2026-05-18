const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  addMedicalHistory
} = require('./patientController');
const { protect } = require('../../middlewares/authMiddleware');
const { authorize } = require('../../middlewares/roleMiddleware');
const { checkSubscriptionLimit } = require('../../middlewares/subscriptionMiddleware');

// All patient routes are protected
router.use(protect);

router
  .route('/')
  .get(authorize('admin', 'doctor', 'receptionist'), getPatients)
  .post(authorize('admin', 'doctor', 'receptionist'), checkSubscriptionLimit('patients'), createPatient);

router
  .route('/:id')
  .get(getPatient) // Access control handled in controller for patients viewing themselves
  .put(authorize('admin', 'doctor', 'receptionist'), updatePatient)
  .delete(authorize('admin', 'doctor'), deletePatient);

router
  .route('/:id/history')
  .post(authorize('admin', 'doctor'), addMedicalHistory);

module.exports = router;
