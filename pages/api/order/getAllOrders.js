// pages/api/orders.js
import connectDb from "../../../utils/connectDb";
import OrderModel from "../../../models/Order"; 



export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      // Connect to MongoDB using Mongoose
      await connectDb();

      // Use Mongoose model to query orders
    //  const orders = await OrderModel.find({}).lean();
    const orders = await OrderModel.find({}).sort({ createdAt: -1 }).lean();

      res.status(200).json({ orders });
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
