// pages/api/profiles.js
import Package from '../../models/Package';
import connectDb from '../../utils/connectDb';

// Connect to your MongoDB database (you can create a separate utility for this)
connectDb();

export default async (req, res) => {
  if (req.method === 'GET') {
    try {
      const packageId = req.query.packageId;
      // Assuming Package is a model with 'profiles' as a reference field
      const packagez = await Package
        .findById(packageId)
        .populate({
          path: 'profiles',
          populate: {
            path: 'tests',
            model: 'test' // Assuming 'test' is the name of the model for tests
          }
        });


      if (!packagez) {
        return res.status(404).json({ message: 'Package not found' });
      }

      // Extract profiles from the package
      const profiles = packagez.profiles;

      res.status(200).json(profiles);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
};
