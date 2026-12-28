import connectDb from '../../../utils/connectDb'
import Users from '../../../models/User'
import auth from '../../../middleware/auth'
import bcrypt from 'bcrypt'

connectDb()

export default async (req, res) => {
    switch (req.method) {
        case "PATCH":
            await resetPassword(req, res)
            break;
    }
}

const resetPassword = async (req, res) => {
    try {
        const { password, userId } = req.body;
        const passwordHash = await bcrypt.hash(password, 12);

        const user = await Users.findOneAndUpdate({ _id: userId }, { password: passwordHash });

        if (!user) {
            res.json({status: false, msg: "Password cannot be changed" });
        }

        res.json({status: true, msg: "Password has been successfully updated"});
    } catch (err) {
        console.error('Error during password reset:', err);
        return res.status(500).json({ err: err.message });
    }
};
