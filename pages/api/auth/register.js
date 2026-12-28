import connectDb from "../../../utils/connectDb";
import Users from '../../../models/User'
import bcrypt from 'bcrypt'

connectDb()

export default async (req, res) => {
    switch (req.method) {
        case "POST":
            await register(req, res)
            break;
    }
}


const register = async (req, res) => {
    try {
        const { userName, password, email } = req.body

        // Add  validation
        if (!userName) {
            return res.status(400).json({ err: 'Username is required' });
        }
        if (!email) {
            return res.status(400).json({ err: 'Email is required' });
        }
        if (!password) {
            return res.status(400).json({ err: 'Password is required' });
        }

        const emailRegex = /^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/;

        // Check email valid 
        if (!emailRegex.test(email)) {
            return res.status(400).json({ err: 'Invalid email format' });
        }

        const passwordHash = await bcrypt.hash(password, 12)

        const user = await Users.findOne({ email })
        if (user) return res.status(400).json({ err: 'Email already exists' })

        const existsUser = await Users.findOne({ userName })
        if (existsUser) return res.status(400).json({ err: 'username already exists' })

        const newUser = new Users(
            { userName, password: passwordHash, email })

        await newUser.save()
        res.json({ msg: "Successful Registration!", "data": newUser })
    } catch (err) {
        console.log(err);
        return res.status(500).json({ err: err.message })

    }
}