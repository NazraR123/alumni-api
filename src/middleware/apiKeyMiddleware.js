const ApiKey = require('../models/ApiKey');

// Basic API key check
const checkApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'API key required. Use Authorization: Bearer YOUR_API_KEY' });
    }
    const token = authHeader.split(' ')[1];
    const apiKey = await ApiKey.findOne({ token, isActive: true });
    if (!apiKey) {
      return res.status(401).json({ error: 'Invalid or revoked API key' });
    }
    apiKey.usageLogs.push({ timestamp: new Date(), endpoint: req.path, ipAddress: req.ip });
    await apiKey.save();
    req.apiKey = apiKey;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error during API key validation' });
  }
};

// Check if API key has specific permission
const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'API key required' });
      }
      const token = authHeader.split(' ')[1];
      const apiKey = await ApiKey.findOne({ token, isActive: true });
      if (!apiKey) {
        return res.status(401).json({ error: 'Invalid or revoked API key' });
      }
      // Check permission
      if (!apiKey.permissions.includes(permission)) {
        return res.status(403).json({
          error: 'Forbidden - insufficient permissions',
          required: permission,
          yourPermissions: apiKey.permissions
        });
      }
      apiKey.usageLogs.push({ timestamp: new Date(), endpoint: req.path, ipAddress: req.ip });
      await apiKey.save();
      req.apiKey = apiKey;
      next();
    } catch (error) {
      res.status(500).json({ error: 'Server error during permission check' });
    }
  };
};

module.exports = { checkApiKey, requirePermission };
