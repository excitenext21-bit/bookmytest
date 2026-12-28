// pages/api/orders.js
import connectDb from '../../../utils/connectDb';
import ActivityLog from '../../../models/ActivityLog';

export default async function handler(req, res) {
    const { startTime, endTime } = req.query;

    if (!startTime || !endTime) {
        return res.status(400).json({ error: 'Missing time parameters' });
    }

    try {
        // Connect to MongoDB using Mongoose
        await connectDb();

        // Extract date from startTime and endTime
        const startDate = new Date(startTime);
        const endDate = new Date(endTime);

        // Adjust the dates to represent the entire day
        startDate.setUTCHours(0, 0, 0, 0);
        endDate.setUTCHours(23, 59, 59, 999);

        // Use Mongoose model to query orders
        const activityLog = await ActivityLog.find({
            timestamp: {
                $gte: startDate,
                $lte: endDate,
            },
        }).populate({
            path: 'userId',
            select: 'userName',
        }).lean().sort({ _id: -1 }); // Using .lean() to get plain JavaScript objects

        res.status(200).json({ status: 200, activityLog });
    } catch (error) {
        console.error('Error fetching activity Log:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}
