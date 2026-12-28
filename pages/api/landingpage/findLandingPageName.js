import PackageByLandingPage from '../../../models/PackageByLandingPage';
import LandingPage from '../../../models/LandingPage'

export default async function handler(req, res) {
    if (req.method === 'POST') {
        try {
            const { title } = req.body;
            if (title == "") {
                res.status(200).json({ data: "data", message: "Landing page already exists" })
            }
            const landingPages = await LandingPage.findOne({ slug: title });

            // For duplicate error
            const packageLandingPage = await PackageByLandingPage.findOne({ landingPage: title })
            if (!landingPages && packageLandingPage) {
                await PackageByLandingPage.deleteMany({ landingPage: title })
            }

            if (landingPages) {
                res.status(200).json({ success: true, message: "Landing page already exists" });
            } else {
                res.status(200).json({ success: false, message: "Landing page not found" });
            }
        } catch (error) {
            console.error('This err:', error);
            res.status(500).json({ success: false, message: 'Error fetching landing pages' });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
