// api/deleteTest.js

import connectDb from "../../../utils/connectDb";
import Test from "../../../models/Test";
import logActivity from "../../../utils/logActivity";
import PackageByLandingPage from "../../../models/PackageByLandingPage";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === "DELETE") {
    const { id, userId, userName } = req.query;

    try {
      // Fetch the test record before deletion
      const testRecord = await Test.findById(id);
      const testName = testRecord ? testRecord.test : "Unknown Test";
      const deletedRecord = await Test.findByIdAndDelete(id);

      if (deletedRecord) {
        await PackageByLandingPage.deleteMany({ selectedTest: id });
        res.status(200).json({ success: true, data: deletedRecord });
      } else {
        res.status(404).json({ success: false, message: "Test not found" });
      }
      await logActivity(userId, "deleteTest", {
        details: userName + " deleted a test named " + testName,
      });
    } catch (error) {
      console.error("Error deleting test:", error);
      res.status(500).json({ success: false, message: "Error deleting test" });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
