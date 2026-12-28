// authMiddleware.js

import jwt from 'jsonwebtoken';

const authenticateUser = (handler) => async (req, res) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET); // Replace with your secret key
    req.userId = decoded.userId;
    return handler(req, res);x
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export default authenticateUser;
