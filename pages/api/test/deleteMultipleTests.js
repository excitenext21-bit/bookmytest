import connectDb from "../../../utils/connectDb";
import Test from "../../../models/Test";
import logActivity from "../../../utils/logActivity";
import PackageByLandingPage from "../../../models/PackageByLandingPage";

connectDb();

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "DELETE") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const { ids, userId, userName } = req.body || {};

  if (!Array.isArray(ids) || ids.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Please select at least one test to delete" });
  }

  try {
    const testsToDelete = await Test.find({ _id: { $in: ids } }).select("test");
    const testNames = testsToDelete.map((t) => t.test).filter(Boolean);

    const deleteResult = await Test.deleteMany({ _id: { $in: ids } });
    await PackageByLandingPage.deleteMany({ selectedTest: { $in: ids } });

    if (userId) {
      await logActivity(userId, "deleteMultipleTests", {
        details: `${userName || "Admin"} deleted ${deleteResult.deletedCount} test(s): ${testNames.slice(0, 10).join(", ")}${testNames.length > 10 ? "..." : ""}`,
      });
    }

    return res.status(200).json({
      success: true,
      deletedCount: deleteResult.deletedCount,
    });
  } catch (error) {
    console.error("Error deleting multiple tests:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error deleting selected tests" });
  }
}
