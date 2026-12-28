import connectDb from "../../../utils/connectDb";
import logActivity from "../../../utils/logActivity";
import Test from "../../../models/Test";
import { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey } from '../../../utils/thyrocareLoginApi';
import thyrocareApiEndPoint from "../../../utils/thyrocareApiEndpoint";
import axios from "axios";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === "POST") {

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

    // Create a new blog post
    const { test, mrp, userId, userName, testID } = req.body;
    if (testID) {
      const testFound = thyrocareApiResponse?.data?.master?.tests.some((test) => test?.code === testID);

      if (!testFound) {
        return res.status(200).json({ status: 400, message: "Test ID not found" });
      }
    }
    try {
      const booktest = new Test({
        test,
        mrp,
        testID
      });
      
      await booktest.save();
      await logActivity(userId, "createTest", { details: userName + " created a test named " + test });
      res.status(201).json({ success: true, data: booktest });
    } catch (error) {
      console.log(error)
      res.status(400).json({ success: false });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
