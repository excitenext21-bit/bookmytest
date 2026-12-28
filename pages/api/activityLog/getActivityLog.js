// pages/api/activityLog/getActivityLog.js

import ActivityLog from '../../../models/ActivityLog';
import User from '../../../models/User';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Fetch all activity logs from the database
      const activityLog = await ActivityLog.find().sort({ _id: -1 });
      const logsWithUserNames = await Promise.all(
        activityLog.map(async (log) => {
          // Fetch user name based on userId
          const user = await User.findById(log.userId);
          const userName = user ? user.userName : 'Unknown';
          return { ...log.toObject(), userName }; // toObject() to convert Mongoose document to plain object
        })
      );
      res.status(200).json({ success: true, data: logsWithUserNames });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
