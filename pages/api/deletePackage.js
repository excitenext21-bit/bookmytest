// pages/api/deletePackage.js
import connectDb from '../../utils/connectDb';
import PackageModel from '../../models/Package'; // Assuming you have a Mongoose model for Packages
import logActivity from '../../utils/logActivity'
import PackageByLandingPage from '../../models/PackageByLandingPage'

export default async function handler(req, res) {
  const { id, userId, userName, title } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Missing required parameter: id' });
  }

  try {
    // Connect to MongoDB using Mongoose
    await connectDb();

    // Use Mongoose model to delete the package
    await PackageByLandingPage.deleteMany({ packageRef: id});
    const deletedPackage = await PackageModel.findByIdAndDelete(id);

    if (!deletedPackage) {
      return res.status(404).json({ error: 'Package not found' });
    }
    await logActivity(userId, "deletePackage", {
      details:
        userName + " deleted a package " + "named " + title,
    });
    res.status(200).json({ success: true, data: deletedPackage });
  } catch (error) {
    console.error('Error deleting package:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
