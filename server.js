require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const flash = require('connect-flash');
const xss = require('xss-clean');
const path = require('path');
const setupSwagger = require('./src/swagger');
const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(xss());
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: { error: 'Too many requests' } });
app.use('/api/', limiter);
app.use(session({ secret: process.env.JWT_SECRET || 'session_secret', resave: false, saveUninitialized: false, cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } }));
app.use(flash());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'dashboard/views'));
app.use('/uploads', express.static('uploads'));
app.use('/public', express.static(path.join(__dirname, 'dashboard/public')));
setupSwagger(app);
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/profile', require('./src/routes/profileRoutes'));
app.use('/api/bids', require('./src/routes/bidRoutes'));
app.use('/api/developer', require('./src/routes/developerRoutes'));
app.use('/api/analytics', require('./src/routes/analyticsRoutes'));
app.use('/', require('./dashboard/routes/dashboardRoutes'));
app.get('/test/activate', async (req, res) => {
  const Profile = require('./src/models/Profile');
  await Profile.updateMany({}, { isActiveToday: false });
  await Profile.findOneAndUpdate({ fullName: 'John Smith' }, { isActiveToday: true });
  res.json({ message: 'Profile activated for testing!' });
});
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
    require('./src/cron');
    app.listen(process.env.PORT, () => {
      console.log('Server running on http://localhost:' + process.env.PORT);
      console.log('Dashboard: http://localhost:' + process.env.PORT + '/login');
      console.log('API Docs: http://localhost:' + process.env.PORT + '/api-docs');
    });
  })
  .catch((err) => { console.error('Failed to connect to MongoDB:', err.message); });
