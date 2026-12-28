// api/deleteLandingPage/[id].js

import PackageByLandingPage from '../../../../models/PackageByLandingPage';
import ProfileByLandingPage from "../../../../models/ProfileByLandingPage";

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'DELETE') {
    try {
      let packageData = await PackageByLandingPage.findById(id);
      // console.log("packageData", packageData);
      if (packageData?.selectedProfiles && packageData.selectedProfiles.length > 0) {
        for (const profileId of packageData.selectedProfiles) {
          await ProfileByLandingPage.findByIdAndDelete(profileId);
        }
      }
      const packageName = packageData.landingPage;
      await PackageByLandingPage.findByIdAndDelete(id);
      res.status(200).json({ success: true, message: 'Landing page deleted successfully', data: packageName });

    } catch (error) {
      console.error('Error deleting landing page:', error);
      res.status(500).json({ success: false, message: 'Error deleting landing page' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
