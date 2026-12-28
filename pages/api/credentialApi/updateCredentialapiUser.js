import connectDb from "../../../utils/connectDb";
import Credential from "../../../models/Credential";

connectDb();

export default async function handler(req, res) {
    if (req.method === "PUT") {
        // Create a new blog post
        const { id, userName, password } = req.body;
        console.log(req.body, 'body');
        try {
            const updatedcredentialuser = await Credential.findByIdAndUpdate(
                id,
                { userName: userName, password: password },
                { new: true }
            );
            if (updatedcredentialuser) {
                return res.status(200).json({ success: true, message: 'User information updated successfully', data: updatedcredentialuser });
            } else {
                return res.status(404).json({ success: false, message: 'User information not found' });
            }
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    } else {
        res.status(404).json({ message: 'Method not found' });
    }
}