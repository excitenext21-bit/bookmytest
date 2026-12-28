import connectDb from "../../../../utils/connectDb";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";
import landingPage from "../../../../models/LandingPage";
import TestModel from "../../../../models/Test"; // Import the Test model

connectDb();

export default async function handler(req, res) {
    const { id } = req.query;
    try {

        const data = await PackageByLandingPage.find({ landingPage: id })
            .populate("packageRef")
            .lean();
        const slug = await landingPage.findOne({ slug: id }).select('slug').lean();

        if (data) {
            res.status(200).json({ success: true, data: data, landingPage: slug });
        } else {
            res.status(200).json({ success: false, message: "Data not found" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error });
    }
}
