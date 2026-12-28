import connectDb from "../../../../utils/connectDb";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";
import Test from "../../../../models/Test";

connectDb();

export default async function handler(req, res) {
    const { id } = req.query;
    try {
        const existsPackages = await PackageByLandingPage.find({
            landingPage: id,
            selectedTest: { $ne: undefined }
        }).exec();

        const packageIds = existsPackages.map(existsPackage => existsPackage.selectedTest);

        const foundPackages = await Test.find({
            _id: { $nin: packageIds },
            testID: { $exists: true, $ne: "" }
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
