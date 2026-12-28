// api/editTest.js

import connectDb from "../../../utils/connectDb";
import Test from "../../../models/Test";
import logActivity from "../../../utils/logActivity";
import { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey } from '../../../utils/thyrocareLoginApi';
import thyrocareApiEndPoint from "../../../utils/thyrocareApiEndpoint";
import axios from "axios";
import PackageByLandingPage from "../../../models/PackageByLandingPage";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === "PUT") {

    // Thyrocare api
    if (!isApiKeyValid()) {
      await getThyrocareApiKey();
    }

    const thyrocareTestApi = process.env.THYROCARE_API_URL + thyrocareApiEndPoint.Product;
    if (!thyrocareApiKey) {
      console.error('Error: API key is not available');
      return res.status(500).json({ error: 'API key is not available' });
    }

    const thyrocareApiResponse = await axios.post(
      thyrocareTestApi,
      { ApiKey: thyrocareApiKey, ProductType: "Test" },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${thyrocareApiKey}`,
        },
      }
    );


    const { id, updatedTest, updatedMrp, isActive, userId, userName, testID } =
      req.body;
    if (testID) {
      const testFound = thyrocareApiResponse?.data?.master?.tests.some((test) => test?.code === testID);

      if (!testFound) {
        return res.status(200).json({ status: 400, message: "Test ID not found" });
      }
    }
    try {
      const testRecord = await Test.findById(id);
      const testName = testRecord ? testRecord.test : "Unknown Test";

      const updatedRecord = await Test.findByIdAndUpdate(
        id,
        { test: updatedTest, mrp: updatedMrp, testID: testID, isActive },
        { new: true }
      );

      if (updatedRecord) {
        await PackageByLandingPage.updateMany({ selectedTest: id },
          { productContent: testID, packageData: updatedTest, mrp: updatedMrp });
        res.status(200).json({ success: true, data: updatedRecord });
      } else {
        res.status(404).json({ success: false, message: "Test not found" });
      }
      await logActivity(userId, "editTest", {
        details: userName + " edited a test " + testName + " to" + " " + updatedTest,
      });
    } catch (error) {
      console.error("Error updating test:", error);
      res.status(500).json({ success: false, message: "Error updating test", "error": error.message });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
