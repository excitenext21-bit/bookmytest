// pages/api/getPackages.js

import connectDb from '../../utils/connectDb';
import LandingPage from '../../models/LandingPage';


export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Fetch all packages from the database
      const landingpages = await LandingPage.find();

      res.status(200).json({ success: true, data: landingpages });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
