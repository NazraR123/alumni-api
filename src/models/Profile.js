const mongoose = require('mongoose');

const credentialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  institution: { type: String },
  url: { type: String },
  completionDate: { type: Date }
});

const employmentSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String },
  startDate: { type: Date },
  endDate: { type: Date },
  description: { type: String }
});

const profileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fullName: { type: String },
  bio: { type: String },
  linkedinUrl: { type: String },
  profileImage: { type: String },
  degrees: [credentialSchema],
  certifications: [credentialSchema],
  licences: [credentialSchema],
  professionalCourses: [credentialSchema],
  employmentHistory: [employmentSchema],
  monthlyAppearances: { type: Number, default: 0 },
  lastAppearanceReset: { type: Date },
  attendedEventThisMonth: { type: Boolean, default: false },
  isActiveToday: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);