const cron = require('node-cron');
const { selectWinner } = require('./controllers/bidController');
const Profile = require('./models/Profile');

// Runs every day at midnight to select winner
cron.schedule('0 0 * * *', async () => {
  console.log('Running midnight winner selection...');
  await selectWinner();
});

// Runs 1st of every month to reset monthly counts
cron.schedule('1 0 1 * *', async () => {
  console.log('Resetting monthly appearance counts...');
  await Profile.updateMany({}, {
    monthlyAppearances: 0,
    attendedEventThisMonth: false,
    lastAppearanceReset: new Date()
  });
  console.log('Monthly counts reset successfully');
});

console.log('Cron jobs scheduled successfully');
