// activityLogger.js

const ActivityLog = require('../models/ActivityLog');

const logActivity = async (userId, activityType, details = {}) => {
  try {
    await ActivityLog.create({ userId, activityType, details });
  } catch (error) {
    console.error('Error logging activity:', error.message);
  }
};

module.exports = logActivity;
