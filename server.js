require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const setupSwagger = require('./src/swagger');
const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: { error: 'Too many requests, please slow down.' } });
app.use('/api/', limiter);
app.use('/uploads', express.static('uploads'));
setupSwagger(app);
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/profile', require('./src/routes/profileRoutes'));
app.use('/api/bids', require('./src/routes/bidRoutes'));
app.use('/api/developer', require('./src/routes/developerRoutes'));
app.get('/', (req, res) => { res.json({ message: 'Alumni API is running!' }); });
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
    app.listen(process.env.PORT, () => { console.log('Server running on http://localhost:' + process.env.PORT); });
  })
  .catch((err) => { console.error('Failed to connect to MongoDB:', err.message); });
