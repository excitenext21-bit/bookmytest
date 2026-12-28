// pages/api/orders/deleteAll.js
import connectDb from "../../../utils/connectDb";
import OrderModel from "../../../models/Order"; // Assuming you have a Mongoose model for Orders

export default async function handler(req, res) {
  if (req.method === "DELETE") {
    try {
      // Connect to MongoDB using Mongoose
      await connectDb();

      // Delete all orders
      await OrderModel.deleteMany({});

      res.status(200).json({ message: "All orders deleted successfully" });
    } catch (error) {
      console.error("Error deleting orders:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
