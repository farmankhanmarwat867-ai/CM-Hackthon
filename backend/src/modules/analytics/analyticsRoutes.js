const express = require('express');
const router = express.Router();
const {
  getAdminAnalytics,
  getDoctorAnalytics
} = require('./analyticsController');
const { protect } = require('../../middlewares/authMiddleware');
const { authorize } = require('../../middlewares/roleMiddleware');

router.use(protect);

router.get('/admin', authorize('admin'), getAdminAnalytics);
router.get('/doctor', authorize('doctor'), getDoctorAnalytics);

module.exports = router;
