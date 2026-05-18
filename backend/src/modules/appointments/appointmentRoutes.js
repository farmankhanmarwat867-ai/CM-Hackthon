const express = require('express');
const router = express.Router();
const {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment
} = require('./appointmentController');
const { protect } = require('../../middlewares/authMiddleware');
const { authorize } = require('../../middlewares/roleMiddleware');
const { checkSubscriptionLimit } = require('../../middlewares/subscriptionMiddleware');

router.use(protect);

router
  .route('/')
  .get(getAppointments)
  .post(checkSubscriptionLimit('appointments'), createAppointment);

router
  .route('/:id')
  .get(getAppointment)
  .put(updateAppointment)
  .delete(authorize('admin', 'receptionist'), deleteAppointment);

module.exports = router;
