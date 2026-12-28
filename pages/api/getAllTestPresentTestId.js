// api/getAllTestPresentTestId.js

import Test from '../../models/Test';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const tests = await Test.find({
                isActive: true, $and: [
                    { testID: { $ne: null } },
                    { testID: { $ne: '' } }
                ]
            }).sort({ _id: -1 });
            res.status(200).json({ success: true, data: tests });
        } catch (error) {
            console.error('Error fetching tests:', error);
            res.status(500).json({ success: false, message: 'Error fetching tests' });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
