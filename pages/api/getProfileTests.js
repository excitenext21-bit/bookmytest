// api/getTest.js

import connectDb from '../../utils/connectDb';
import Profile from '../../models/Profile';



export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const profiles = await Profile.find().populate('tests');
      res.status(200).json({ success: true, data: profiles });
    } catch (error) {
      console.error('Error fetching profiles:', error);
      res.status(500).json({ success: false, message: 'Error fetching profiles' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
