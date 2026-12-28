// api/getActiveTest.js

import Test from '../../models/Test';
import connectDb from '../../utils/connectDb';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            await connectDb();
            const tests = await Test.find({ isActive: true }).sort({ _id: -1 }).lean();
            res.status(200).json({ success: true, data: tests });
        } catch (error) {
            console.error('Error fetching tests:', error);
            res.status(500).json({ success: false, message: 'Error fetching tests' });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
