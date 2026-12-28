// pages/api/create-landing-page.js

import LandingPage from "../../../models/LandingPage";
import connectDb from "../../../utils/connectDb";
import logActivity from "../../../utils/logActivity";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const {
        title,
        header,
        faqs,
        testimonials,
        media,
        slug,
        userId,
        userName,
        mobileNumber,
        whatsappMessage,
        description,
        contactMobile,
      } = req.body;
      // Create a new landing page
      const newLandingPage = new LandingPage({
        title,
        header,
        faqs,
        testimonials,
        media,
        slug,
        contactMobile,
        mobileNumber,
        description,
        whatsappMessage,
        createdBy: userName
      });
      const existsLandingPage = await LandingPage.findOne({ slug });
      if (existsLandingPage) {
        return res.status(200).json({ status: 400, message: "LandingPage already exists" });
      }
      // Save the landing page to the database
      await newLandingPage.save();
      newLandingPage.creationTime = new Date().toLocaleString();
      await logActivity(userId, "createLandingPage", { details: userName + "created a Landing Page named " + title });

      res.status(201).json({ success: true, data: newLandingPage });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
