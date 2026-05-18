const User = require('../users/userModel');

// @desc    Get current user's subscription metadata
// @route   GET /api/subscriptions/me
// @access  Private
const getSubscriptionInfo = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: {
        plan: user.plan,
        subscriptionStatus: user.subscriptionStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate upgrading plan to Pro
// @route   POST /api/subscriptions/upgrade
// @access  Private
const upgradeToPro = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { plan: 'pro', subscriptionStatus: 'active' },
      { new: true }
    );
    res.json({
      success: true,
      message: 'Successfully upgraded to Pro! You now have unlimited access.',
      data: {
        plan: user.plan,
        subscriptionStatus: user.subscriptionStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate cancelling subscription (downgrade to Free)
// @route   POST /api/subscriptions/cancel
// @access  Private
const cancelSubscription = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { plan: 'free', subscriptionStatus: 'none' },
      { new: true }
    );
    res.json({
      success: true,
      message: 'Subscription downgraded successfully.',
      data: {
        plan: user.plan,
        subscriptionStatus: user.subscriptionStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubscriptionInfo,
  upgradeToPro,
  cancelSubscription
};
