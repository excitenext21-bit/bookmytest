import Order from '../../../models/Order';
import connectDb from "../../../utils/connectDb";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const orders = await Order.find().sort({ createdAt: -1 }); // Retrieve all orders from the database
      res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error('Error fetching tests:', error);
      res.status(500).json({ success: false, message: 'Error fetching tests' });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
