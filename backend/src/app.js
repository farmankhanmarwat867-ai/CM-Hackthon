const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic Route for testing
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Modular Routes
app.use('/api/auth', require('./modules/auth/authRoutes'));
app.use('/api/users', require('./modules/users/userRoutes'));
app.use('/api/patients', require('./modules/patients/patientRoutes'));
app.use('/api/appointments', require('./modules/appointments/appointmentRoutes'));
app.use('/api/prescriptions', require('./modules/prescriptions/prescriptionRoutes'));
app.use('/api/analytics', require('./modules/analytics/analyticsRoutes'));
app.use('/api/subscriptions', require('./modules/subscriptions/subscriptionRoutes'));

// Global Error Handler
app.use(errorHandler);

module.exports = app;
