import packageLandingPage from '../../../../models/PackageByLandingPage';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'POST') {
    try {
      const updatedLandingPage = await packageLandingPage.findByIdAndUpdate(
        id,
        { $set: req.body },
        { new: true }
      );

      res.status(200).json({ success: true, data: updatedLandingPage });
      // }
    } catch (error) {
      console.error('Error updating landing page:', error);
      res.status(500).json({ success: false, message: 'Error updating landing page' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
