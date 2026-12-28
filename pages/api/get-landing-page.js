// pages/api/get-landing-page.js
import connectDb from '../../utils/connectDb'
import LandingPage from '../../models/LandingPage';

connectDb();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { slug } = req.query;

      // Find the landing page by slug
      const landingPage = await LandingPage.findOne({ slug });

      if (!landingPage) {
        return res.status(404).json({ success: false, message: 'Landing page not found' });
      }

      res.status(200).json({ success: true, data: landingPage });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
