// pages/api/packageByLandingPage.js

import PackageByLandingPage from "../../../models/PackageByLandingPage";
import mongoose from "mongoose";

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const {
        packageRef,
        landingPage,
        profilesByLandingPage,
        mrp,
        discount,
        productCode,
        productContent,
        optionalTestsContent,
        otherTests,
        optionalTests,
        perPersonData,
        margin,
        packageData,
        selectedTest,
        page
      } = req.body;

      const otherTestsObjectId = otherTests?.map(
        (testId) => new mongoose.Types.ObjectId(testId)
      );
      let optionalTestsObjectId;
      if (optionalTests && Array.isArray(optionalTests)) {
        const optionalTestsData = optionalTests.map(
          (teszId) => new mongoose.Types.ObjectId(teszId)
        );
        optionalTestsObjectId = optionalTestsData
      } else {
        optionalTestsObjectId = [];
      }

      const newPackageByLandingPage = new PackageByLandingPage({
        packageRef,
        landingPage,
        selectedProfiles: profilesByLandingPage,
        mrp,
        discount,
        productCode,
        otherTests: otherTestsObjectId,
        optionalTests: optionalTestsObjectId,
        productContent,
        optionalTestsContent,
        perPersonData,
        margin,
        packageData,
        selectedTest,
        page
      });
      await newPackageByLandingPage.save();

      res.status(201).json({
        message: "PackageByLandingPage created successfully",
        data: {
          _id: newPackageByLandingPage._id,
          landingPage: newPackageByLandingPage.landingPage,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server Error", err: error });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
