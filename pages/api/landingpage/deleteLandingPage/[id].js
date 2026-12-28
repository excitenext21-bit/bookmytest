// api/deleteLandingPage/[id].js

import PackageByLandingPage from '../../../../models/PackageByLandingPage';
import LandingPage from '../../../../models/LandingPage';
import logActivity from '../../../../utils/logActivity';

export default async function handler(req, res) {
  const { id } = req.query;
  const userId = req.query.userId;
  const userName = req.query.userName;

  if (req.method === 'DELETE') {
    try {
      const landingPage = await LandingPage.findById(id);

      if (!landingPage) {
        return res.status(404).json({ success: false, message: 'Landing page not found' });
      }

      await PackageByLandingPage.deleteMany({ landingPage: landingPage.slug });
      await LandingPage.findByIdAndDelete(id);

      res.status(200).json({ success: true, message: 'Landing page deleted successfully' });

      await logActivity(userId, "deleteLandingPage", {
        details: userName + " deleted a landing page named " + landingPage.title,
      });
    } catch (error) {
      console.error('Error deleting landing page:', error);
      res.status(500).json({ success: false, message: 'Error deleting landing page' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
