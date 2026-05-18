const express = require('express');
const router = express.Router();
const {
  getPrescriptions,
  getPrescription,
  createPrescription,
  deletePrescription,
  downloadPDF
} = require('./prescriptionController');
const { protect } = require('../../middlewares/authMiddleware');
const { authorize } = require('../../middlewares/roleMiddleware');
const { checkSubscriptionLimit } = require('../../middlewares/subscriptionMiddleware');

// All prescription routes require authentication
router.use(protect);

router
  .route('/')
  .get(getPrescriptions)
  .post(authorize('admin', 'doctor'), checkSubscriptionLimit('prescriptions'), createPrescription);

router
  .route('/:id')
  .get(getPrescription)
  .delete(authorize('admin', 'doctor'), deletePrescription);

router
  .route('/:id/pdf')
  .get(downloadPDF);

module.exports = router;
