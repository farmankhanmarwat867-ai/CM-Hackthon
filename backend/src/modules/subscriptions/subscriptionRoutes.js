const express = require('express');
const router = express.Router();
const {
  getSubscriptionInfo,
  upgradeToPro,
  cancelSubscription
} = require('./subscriptionController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);

router.get('/me', getSubscriptionInfo);
router.post('/upgrade', upgradeToPro);
router.post('/cancel', cancelSubscription);

module.exports = router;
