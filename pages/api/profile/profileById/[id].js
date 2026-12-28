// pages/api/editPackage.js
import connectDb from "../../../../utils/connectDb";
import profiles from "../../../../models/Profile";

export default async function handler(req, res) {
  const { name, tests } = req.body;
  const { id } = req.query;

  try {

    await connectDb();

    const Package = await profiles.findById(id).populate('tests').lean();
    const testsCount = Package.tests.length;

    res.status(200).json({ success: true, data: Package, "testsCount": testsCount });
  } catch (error) {
    console.error("Error editing package:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
