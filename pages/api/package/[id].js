
import connectDb from '../../../utils/connectDb';
import Package from '../../../models/Package';

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const { id } = req.query;

            const data = await Package.findById(id)
                .populate({
                    path: 'profiles',
                    populate: {
                        path: 'tests',
                        model: 'test'
                    }
                })
                .populate('tests').lean();
            let ProfileTestsCount = 0;
            let totalTestsCount = 0;
            let testCount = data.tests.length;
            if (data.profiles && data.profiles.length > 0) {
                data.profiles.forEach(profile => {
                    ProfileTestsCount += profile.tests.length;
                })
            }
            totalTestsCount = testCount + ProfileTestsCount;
            res.status(201).json({ success: true, data: data, "testsCount": totalTestsCount });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    } else {
        res.status(404).json({ message: 'Not found' });
    }
}
