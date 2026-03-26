const crypto = require('crypto');
const ApiKey = require('../models/ApiKey');
const Profile = require('../models/Profile');
const User = require('../models/User');

// -- GENERATE API KEY ------------------------------------------
const generateKey = async (req, res) => {
  try {
    const { keyName } = req.body;
    const token = crypto.randomBytes(32).toString('hex');
    const apiKey = await ApiKey.create({
      owner: req.user._id,
      keyName: keyName || 'My API Key',
      token
    });
    res.status(201).json({
      message: 'API key generated successfully',
      keyName: apiKey.keyName,
      token: apiKey.token,
      id: apiKey._id,
      warning: 'Save this token now! It will not be shown again.'
    });
  } catch (error) {
    console.error('Generate key error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- LIST MY API KEYS ------------------------------------------
const listKeys = async (req, res) => {
  try {
    const keys = await ApiKey.find({ owner: req.user._id });
    res.json({
      totalKeys: keys.length,
      keys: keys.map(k => ({
        id: k._id,
        keyName: k.keyName,
        isActive: k.isActive,
        createdAt: k.createdAt,
        totalUsage: k.usageLogs.length
      }))
    });
  } catch (error) {
    console.error('List keys error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- REVOKE API KEY --------------------------------------------
const revokeKey = async (req, res) => {
  try {
    const { keyId } = req.params;
    const apiKey = await ApiKey.findOne({ _id: keyId, owner: req.user._id });
    if (!apiKey) return res.status(404).json({ error: 'API key not found' });
    apiKey.isActive = false;
    await apiKey.save();
    res.json({ message: 'API key revoked successfully' });
  } catch (error) {
    console.error('Revoke key error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- VIEW KEY STATISTICS ---------------------------------------
const getKeyStats = async (req, res) => {
  try {
    const { keyId } = req.params;
    const apiKey = await ApiKey.findOne({ _id: keyId, owner: req.user._id });
    if (!apiKey) return res.status(404).json({ error: 'API key not found' });
    res.json({
      keyName: apiKey.keyName,
      isActive: apiKey.isActive,
      totalUsage: apiKey.usageLogs.length,
      usageLogs: apiKey.usageLogs.slice(-20) // last 20 uses
    });
  } catch (error) {
    console.error('Key stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// -- GET ALUMNI OF THE DAY (public endpoint) -------------------
const getAlumniOfDay = async (req, res) => {
  try {
    // Find currently active alumni profile
    const profile = await Profile.findOne({ isActiveToday: true })
      .populate('user', 'email');

    if (!profile) {
      return res.status(404).json({ error: 'No Alumni of the Day selected yet' });
    }

    res.json({
      alumniOfDay: {
        fullName: profile.fullName,
        bio: profile.bio,
        linkedinUrl: profile.linkedinUrl,
        profileImage: profile.profileImage,
        degrees: profile.degrees,
        certifications: profile.certifications,
        licences: profile.licences,
        professionalCourses: profile.professionalCourses,
        employmentHistory: profile.employmentHistory
      }
    });
  } catch (error) {
    console.error('Get alumni of day error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { generateKey, listKeys, revokeKey, getKeyStats, getAlumniOfDay };
