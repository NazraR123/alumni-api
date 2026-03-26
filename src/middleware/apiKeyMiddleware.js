const ApiKey = require('../models/ApiKey');

// Checks if request has a valid API key in Authorization header
// Used to protect public endpoints accessed by AR client
const checkApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'API key required. Use Authorization: Bearer YOUR_API_KEY' });
    }

    const token = authHeader.split(' ')[1];

    // Find the API key in database
    const apiKey = await ApiKey.findOne({ token, isActive: true });
    if (!apiKey) {
      return res.status(401).json({ error: 'Invalid or revoked API key' });
    }

    // Log this usage for statistics
    apiKey.usageLogs.push({
      timestamp: new Date(),
      endpoint: req.path,
      ipAddress: req.ip
    });
    await apiKey.save();

    req.apiKey = apiKey;
    next();

  } catch (error) {
    res.status(500).json({ error: 'Server error during API key validation' });
  }
};

module.exports = { checkApiKey };
