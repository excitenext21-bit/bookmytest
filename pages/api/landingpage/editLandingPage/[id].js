// api/editLandingPage/[id].js

import LandingPage from '../../../../models/LandingPage';
import PackageByLandingPage from "../../../../models/PackageByLandingPage";

export default async function handler(req, res) {
  const { id } = req.query;
  const { userName, title } = req.body
  if (req.method === 'POST') {
    try {

      const landingPage = await LandingPage.findById(id)

      await PackageByLandingPage.updateMany(
        { landingPage: landingPage.slug },
        {
          $set: { landingPage: title }
        }
      )

      const updatedLandingPage = await LandingPage.findByIdAndUpdate(
        id,
        { $set: { ...req.body, updatedBy: userName, slug: title } },
        { new: true }
      );

      res.status(200).json({ success: true, data: updatedLandingPage });
    } catch (error) {
      console.error('Error updating landing page:', error);
      res.status(500).json({ success: false, message: 'Error updating landing page' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
