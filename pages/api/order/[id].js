// pages/api/orders.js
import connectDb from "../../../utils/connectDb";
import OrderModel from "../../../models/Order"; 
import LangingPageModal from "../../../models/LandingPage"

connectDb();


export default async function handler(req, res) {
  if (req.method === "GET") {
    const { id } = req.query;
    try {
      const order = await OrderModel.findById(id).lean();
      const data = await LangingPageModal.findOne({"slug": order.OrderBy}).lean()
      order['contactMobile'] = data?.contactMobile
      order['whatsappMessage'] = data?.whatsappMessage
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.status(200).json({ order });
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
