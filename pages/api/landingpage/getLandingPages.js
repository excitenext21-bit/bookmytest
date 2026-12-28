// api/getTest.js

import LandingPage from '../../../models/LandingPage';
import connectDb from '../../../utils/connectDb';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDb();
      const landingPagess = await LandingPage.find({ _id: { $ne: "65f28eb8590fe88a7436c3ef" } })
        .sort({_id:-1})
        .lean();
      res.status(200).json({ success: true, data: landingPagess });
    } catch (error) {
      console.error('Error fetching landing pages:', error);
      res.status(500).json({ success: false, message: 'Error fetching landing pages' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
