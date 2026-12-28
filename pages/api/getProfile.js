// api/getTest.js


import Profile from '../../models/Profile';
import connectDb from '../../utils/connectDb';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDb();
      const profiles = await Profile.find().populate('tests').sort({ _id: -1 }).lean(); // Retrieve all tests from the database
      res.status(200).json({ success: true, data: profiles });
    } catch (error) {
      console.error('Error fetching profiles:', error);
      res.status(500).json({ success: false, message: 'Error fetching profiles' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
