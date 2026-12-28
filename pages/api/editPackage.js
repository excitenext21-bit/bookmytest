// pages/api/editPackage.js
import connectDb from "../../utils/connectDb";
import PackageModel from "../../models/Package"; // Assuming you have a Mongoose model for Packages
import logActivity from '../../utils/logActivity';
import PackageByLandingPage from '../../models/PackageByLandingPage';
import ProfileByLandingPage from "../../models/ProfileByLandingPage";

export default async function handler(req, res) {
  const { id, title, userId, userName, defaultMrp, profiles, tests } = req.body;

  if (!id || !title) {
    return res.status(400).json({ status: 400, error: "Missing required parameters" });
  }

  try {
    if (isNaN(defaultMrp)) {
      return res.status(200).json({ status: 400, error: "Invalid value for defaultMrp" });
    }
    const packageRecord = await PackageModel.findById(id);
    const packageName = packageRecord ? packageRecord.title : "Unknown Package";
    await connectDb();

    const data = await PackageByLandingPage.find({ packageRef: id });
    const selectedProfiles = data.flatMap(item => item.selectedProfiles);
    
    for (const profileId of selectedProfiles) {
      const profile = await ProfileByLandingPage.findOne({ _id: profileId });

      if (profile) {
          profile.profileRef = profiles;
          profile.selectedTests = tests;
          await profile.save();
      }
  }
   
    // Update and logActivity package
    const updatedPackage = await PackageModel.findByIdAndUpdate(
      id,
      { title, defaultMrp, profiles, tests },
      { new: true }
    );
    // Update packageByLandingPage price
    await PackageByLandingPage.updateMany({ packageRef: id }, { $set: { mrp: defaultMrp } });

    // Add in ActivityLog
    await logActivity(userId, "editPackage", {
      details:
        userName + " edited a package " + packageName + "to" + " " + title,
    });
    res.status(200).json({ success: true, data: updatedPackage });
  } catch (error) {
    console.error("Error editing package:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
