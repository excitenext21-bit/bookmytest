// pages/api/packageByLandingPage.js

import connectDb from "../../../utils/connectDb"; // You may need to adjust the path to your database connection
import ProfileByLandingPage from "../../../models/ProfileByLandingPage"; // Assuming the model is defined in this path

// Connect to your MongoDB database (you can create a separate utility for this)
connectDb();

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      // Extract data from the request body
      const { profileRef, selectedTests } = req.body;
      // Create a new PackageByLandingPage document
      const newProfileByLandingPage = new ProfileByLandingPage({
        profileRef,
        selectedTests,
      });

      // Save the document to the database
      await newProfileByLandingPage.save();

      res.status(201).json({
        message: "ProfileByLandingPage created successfully",
        data: {
          _id: newProfileByLandingPage._id, // Include the _id here
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server Error" });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
