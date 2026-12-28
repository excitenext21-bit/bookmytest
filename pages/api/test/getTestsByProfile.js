// pages/api/profiles.js
import Profile from '../../../models/Profile';
import connectDb from '../../../utils/connectDb';

// Connect to your MongoDB database (you can create a separate utility for this)
connectDb();

export default async (req, res) => {
  if (req.method === 'GET') {
    try {
      const profileId = req.query.profileId;
      // Assuming Package is a model with 'profiles' as a reference field
      const profilez = await Profile.findById(profileId).populate('tests');

      if (!profilez) {
        return res.status(404).json({ message: 'Profile not found' });
      }

      // Extract profiles from the package
      const testz = profilez.tests;

      res.status(200).json(testz);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
};
