import connectDb from "../../../../utils/connectDb";
import PackageByLandingPage from "../../../../models/PackageByLandingPage";
import Package from "../../../../models/Package";

connectDb();

export default async function handler(req, res) {
  const { id } = req.query;
  try {
    const existsPackages = await PackageByLandingPage.find({
      landingPage: id,
    }).exec();

    const packageIds = existsPackages.map(
      (existsPackage) => existsPackage.packageRef
    );

    const foundPackages = await Package.find({ _id: { $nin: packageIds } })
      .populate({
        path: "profiles",
        populate: {
          path: "tests",
          model: "test",
        },
      })
      .sort({ _id: -1 });

    if (foundPackages.length !== 0) {
      return res.status(200).json({ success: true, data: foundPackages });
    } else {
      return res.status(200).json({ success: true, data: [], message: "No data found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error });
  }
}
