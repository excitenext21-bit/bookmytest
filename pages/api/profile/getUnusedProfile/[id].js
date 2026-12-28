import connectDb from "../../../../utils/connectDb";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";
import Profile from "../../../../models/Profile";
import ProfileByLandingPage from "../../../../models/ProfileByLandingPage";

connectDb();

export default async function handler(req, res) {
    let { id } = req.query;
    try {
        const existsPackages = await PackageByLandingPage.find({
            landingPage: id,
            selectedProfiles: { $ne: null },
            selectedTest: undefined,
            packageData: { $ne: undefined },
            packageRef: undefined
        }).exec();
        const packageIds = existsPackages.map(existsPackage => existsPackage.selectedProfiles);
        const foundProfile = await ProfileByLandingPage.find({ _id: packageIds });
        const profileIds = foundProfile.map(existsProfile => existsProfile.profileRef);
        const foundPackages = await Profile.find({
            _id: { $nin: profileIds },
            profileId: { $exists: true, $ne: "" }
        }).sort({ _id: -1 }).exec();

        if (foundPackages.length !== 0) {
            return res.status(200).json({ success: true, data: foundPackages });
        } else {
            return res.status(200).json({ success: true, data: [], message: "No data found" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
}
