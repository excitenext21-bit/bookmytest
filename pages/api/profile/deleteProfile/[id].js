import connectDb from "../../../../utils/connectDb";
import Profile from "../../../../models/Profile";
import logActivity from '../../../../utils/logActivity';
import ProfileByLandingPage from "../../../../models/ProfileByLandingPage";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";

connectDb();

export default async function handler(req, res) {
  if (req.method === "DELETE") {
    const { id, userId, userName } = req.query;

    try {
      const profileRecord = await Profile.findById(id);

      if (!profileRecord) {
        return res.status(404).json({ success: false, message: "Profile not found" });
      }

      const deletedRecord = await Profile.findByIdAndDelete(id);

      if (deletedRecord) {
        const deleteProfile = await ProfileByLandingPage.find({ profileRef: id })
        for (const delProfile of deleteProfile) {
          // For one profile (for single profile on boking select)
          if (delProfile?.profileRef.length == 1 && delProfile?.profileRef[0]?.equals(id)) {
            await ProfileByLandingPage.deleteMany({ _id: delProfile._id })
            const deletePackageByLandingPage = await PackageByLandingPage.find({ selectedProfiles: delProfile._id })
            for (const delPack of deletePackageByLandingPage) {
              if (delPack.selectedProfiles.length == 1 && delPack.selectedProfiles[0].equals(delProfile._id)) {
                await PackageByLandingPage.deleteMany({ _id: delPack._id })
              }
            }
          }

        }
        res.status(200).json({ success: true, data: deletedRecord });
      } else {
        res.status(404).json({ success: false, message: "Profile not found" });
      }

      await logActivity(userId, "deleteProfile", {
        details: userName + " deleted a profile named " + profileRecord.name,
      });
    } catch (error) {
      console.error("Error deleting profile:", error);
      res.status(500).json({ success: false, message: "Error deleting profile" });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
