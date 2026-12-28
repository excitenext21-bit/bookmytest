
import LandingPage from '../../../models/LandingPage';

// Connect to MongoDB

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
     
      const landingPages = await LandingPage.find({_id: "65f28eb8590fe88a7436c3ef"});


      
      res.status(200).json({ success: true, data: landingPages });
    } catch (error) {
      console.error('Error fetching landing pages:', error);
      res.status(500).json({ success: false, message: 'Error fetching landing pages' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
