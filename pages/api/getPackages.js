// pages/api/getPackages.js

import connectDb from '../../utils/connectDb';
import Package from '../../models/Package';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDb();
      const packages = await Package.find()
        .populate({
          path: 'profiles',
          populate: {
            path: 'tests',
            model: 'test'
          }
        })
        .sort({ _id: -1 })
        .lean();

      res.status(200).json({ success: true, data: packages });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
