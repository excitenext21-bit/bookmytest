
import Users from '../../../models/User'
import bcrypt from 'bcrypt'
import { createAccessToken, createRefreshToken } from '../../../utils/generateToken'
import connectDb from "../../../utils/connectDb";
import logActivity from '../../../utils/logActivity';

connectDb()

export default async (req, res) => {
    await connectDb();
    switch (req.method) {
        case "POST":
            await login(req, res)
            break;
    }
}

const login = async (req, res) => {
    try {
        const { userName, password } = req.body

        const user = await Users.findOne({ userName })
            .select('userName password role root is_active')
            .lean()

        if (!user) return res.status(400).json({ err: 'You are not registerd!' })
        if (user.is_active == 0) {
            return res.status(400).json({ err: 'Your email blocked by admin' });
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) return res.status(400).json({ err: 'Incorrect Password, Check again!' })

        const access_token = createAccessToken({ id: user._id })
        const refresh_token = createRefreshToken({ id: user._id })
        // Log asynchronously so it does not delay the login response
        logActivity(user._id, 'login').catch((err) =>
            console.error('Login activity log error:', err.message)
        );
        res.json({
            msg: "Login Successful!!",
            access_token,
            refresh_token,
            user: {
                userId: user._id,
                userName: user.userName,
                role: user.role,
                root: user.root,
            }
        })

    } catch (err) {
        console.log("Server Error: ", err.message);
        return res.status(500).json({ err: err.message })
    }
}