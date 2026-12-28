import connectDb from "../../../utils/connectDb";
import Package from "../../../models/Package";
import Profile from "../../../models/Profile";
import Test from "../../../models/Test";
import LandingPage from "../../../models/LandingPage";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, err: "Method not allowed" });
  }

  try {
    await connectDb();
    const [packages, profiles, tests, landingPages] = await Promise.all([
      Package.countDocuments(),
      Profile.countDocuments(),
      Test.countDocuments(),
      LandingPage.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      counts: { packages, profiles, tests, landingPages },
    });
  } catch (error) {
    console.error("Error fetching dashboard counts:", error);
    return res.status(500).json({ success: false, err: "Failed to fetch counts" });
  }
}
