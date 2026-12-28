import connectDb from '../../../../utils/connectDb';
import Users from '../../../../models/User';


export default async function handler(req, res) {
    const { id } = req.query;
    if (req.method === 'DELETE') {
        if (!id) {
            return res.status(400).json({ error: 'Missing required parameter: id' });
        }
        try {
            await connectDb();

            const deletedUser = await Users.findByIdAndDelete(id);

            if (!deletedUser) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.status(200).json({ success: true, data: deletedUser, msg: "User deleted successfully" });
        } catch (error) {
            console.error('Error deleting user:', error);
            res.status(500).json({ error: 'Internal Server Error',err: error     });
        }
    } else {
        res.status(404).json({ message: 'Method not found' });
    }
}