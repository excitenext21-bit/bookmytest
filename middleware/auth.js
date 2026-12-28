import jwt from 'jsonwebtoken'
import Users from '../models/User'

const auth = async (req, res, next) =>{
    const token = req.headers.authorization
    if(!token) return res.status(400).json({err: 'Invalid Authentication'})

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

    if (!decoded) return res.status(400).json({err:'Invalid Authentication'})

    const user = await Users.findOne({_id: decoded.id})
    if (!user) return res.status(401).json({ err: 'User not found' });

    req.user = user; // Attach the user object to the request
    next(); // Move to the next middleware
}

export default auth 