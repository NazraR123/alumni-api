const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerificationEmail = async (toEmail, token) => {
  const link = `${process.env.BASE_URL}/api/auth/verify-email?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: 'Verify your Alumni Account',
    html: `<h2>Welcome!</h2><p>Click to verify:</p><a href="${link}">${link}</a><p>Expires in 24 hours.</p>`
  });
};

const sendPasswordResetEmail = async (toEmail, token) => {
  const link = `${process.env.BASE_URL}/api/auth/reset-password?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: 'Reset your Alumni Password',
    html: `<h2>Password Reset</h2><p>Click to reset:</p><a href="${link}">${link}</a><p>Expires in 1 hour.</p>`
  });
};

const sendWinnerEmail = async (toEmail, date) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: 'You won Alumni of the Day!',
    html: `<h2>Congratulations!</h2><p>You are Alumni of the Day for ${date}!</p>`
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendWinnerEmail };