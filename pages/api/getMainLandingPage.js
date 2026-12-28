
import connectDb from '../../utils/connectDb';
import LandingPage from "../../models/LandingPage"

connectDb();

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const data = await LandingPage.findById("65f28eb8590fe88a7436c3ef");

            res.status(201).json({ success: true, data: data });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
