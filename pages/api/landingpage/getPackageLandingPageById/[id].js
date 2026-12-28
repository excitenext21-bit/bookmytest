
import connectDb from '../../../../utils/connectDb';
import PackageByLandingPage from "../../../../models/PackageByLandingPage"

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const { id } = req.query;

            const data = await PackageByLandingPage.findById(id)
            .populate({path: 'optionalTests', model: 'test'}); 

                res.status(201).json({ success: true, data: data });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
