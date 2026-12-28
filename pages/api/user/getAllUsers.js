// pages/api/getAllUsers.js

import connectDb from '../../../utils/connectDb';
import User from '../../../models/User';

connectDb()

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Fetch all packages from the database
      const Users = await User.find({ role: 2 }).sort({ _id: -1 });

      res.status(200).json({ success: true, data: Users });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
