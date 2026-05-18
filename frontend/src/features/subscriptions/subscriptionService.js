import axios from '../../config/axios';

const getSubscriptionInfo = async () => {
  const response = await axios.get('/subscriptions/me');
  return response.data;
};

const upgradeToPro = async () => {
  const response = await axios.post('/subscriptions/upgrade');
  return response.data;
};

const cancelSubscription = async () => {
  const response = await axios.post('/subscriptions/cancel');
  return response.data;
};

const subscriptionService = {
  getSubscriptionInfo,
  upgradeToPro,
  cancelSubscription
};

export default subscriptionService;
