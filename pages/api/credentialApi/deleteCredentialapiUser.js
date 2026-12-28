import connectDb from "../../../utils/connectDb";
import Credential from "../../../models/Credential";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === "DELETE") {
    const { id } = req.query;

    try {
      // Fetch the test record before deletion
      
      const deletedCredential = await Credential.findByIdAndDelete(id);

      if (deletedCredential) {
        res.status(200).json({ success: true, data: deletedCredential });
      } else {
        res.status(404).json({ success: false, message: "Test not found" });
      }
    } catch (error) {
      console.error("Error deleting test:", error);
      res.status(500).json({ success: false, message: "Error deleting test" });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
