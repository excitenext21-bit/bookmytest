import connectDb from "../../../../utils/connectDb";
import Profile from "../../../../models/Profile";
import { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey } from "../../../../utils/thyrocareLoginApi";
import thyrocareApiEndPoint from "../../../../utils/thyrocareApiEndpoint"
import axios from "axios";
import logActivity from "../../../../utils/logActivity";
import ProfileByLandingPage from "../../../../models/ProfileByLandingPage";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";

connectDb();

export default async function handler(req, res) {
  if (req.method === "PUT") {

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
      { ApiKey: thyrocareApiKey, ProductType: "Profile" },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${thyrocareApiKey}`,
        },
      }
    );
    const { id, name, profileId, Profilemrp, tests, isActive, userId, userName } = req.body;

    if (profileId) {
      const ProfileIdFound = thyrocareApiResponse?.data?.master?.profile.some((profile) => profile?.code === profileId);

      if (!ProfileIdFound) {
        return res.status(200).json({ status: 400, message: "Profile ID not found" });
      }
    }

    try {
      const profileRecord = await Profile.findById(id);
      const profileName = profileRecord ? profileRecord.name : "Unknown Profile";

      const updatedProfile = await Profile.findByIdAndUpdate(
        id,
        { name, profileId, Profilemrp, tests, isActive },
        { new: true }
      );
      if (updatedProfile) {
        const profile = await ProfileByLandingPage.find({ profileRef: id });
        const profileIds = profile.map(pro => pro._id);
        await PackageByLandingPage.updateMany(
          { "selectedProfiles.0": { $in: profileIds } },
          { packageData: name, mrp: Profilemrp, productContent: profileId }
        )
        res.status(200).json({ success: true, data: updatedProfile });
      } else {
        res.status(404).json({ success: false, message: "Profile not found" });
      }
      await logActivity(userId, "editProfile", {
        details:
          userName + " edited a profile " + profileName + "to " + name,
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
