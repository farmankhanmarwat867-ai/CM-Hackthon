const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor
} = require('./userController');
const { protect } = require('../../middlewares/authMiddleware');
const { authorize } = require('../../middlewares/roleMiddleware');

// Protect all routes and restrict to admin
router.use(protect);
router.use(authorize('admin'));

router
  .route('/doctors')
  .get(getDoctors)
  .post(createDoctor);

router
  .route('/doctors/:id')
  .get(getDoctor)
  .put(updateDoctor)
  .delete(deleteDoctor);

module.exports = router;
