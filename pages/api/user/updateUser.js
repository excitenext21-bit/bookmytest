import connectDb from '../../.././utils/connectDb'
import Users from '../../../models/User';

export default async function handler(req, res) {
    const { id, userName, email } = req.body;

    if (req.method === 'POST') {
        try {
            await connectDb();

            const updatedUser = await Users.findByIdAndUpdate(
                id,
                { userName, email },
                { new: true }
            );

            if (updatedUser) {
                return res.status(200).json({ success: true, message: 'User updated successfully', data: updatedUser });
            } else {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    } else {
        res.status(404).json({ message: 'Method not found' });
    }
}
