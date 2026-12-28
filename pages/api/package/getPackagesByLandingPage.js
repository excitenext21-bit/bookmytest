import connectDb from "../../../utils/connectDb";
import PackageByLandingPage from "../../../models/PackageByLandingPage";
import ProfileByLandingPage from "../../../models/ProfileByLandingPage";
import TestModel from "../../../models/Test"; // Import the Test model
import Package from "../../../models/Package";
import Profile from "../../../models/Profile";
// Connect to the database
connectDb();


export default async function handler(req, res) {
  try {
    const { landingPage } = req.query;

    const landingPackages = await PackageByLandingPage.find({
      landingPage,
    })
      .sort({ page: 0 })
      .populate({
        path: "selectedProfiles",
        model: ProfileByLandingPage,
        populate: [
          {
            path: "profileRef",
            model: Profile,
            populate: {
              path: "tests",
              model: TestModel,
              options: { strictPopulate: false },
            },
          },
          {
            path: "selectedTests",
            model: TestModel,
          }
        ],
      })
      .populate({
        path: "packageRef",
        model: Package,
      })
      .populate("optionalTests")
      .lean();

    const formattedLandingPagePackages = landingPackages.map(
      (landingPackage) => {
        if (!landingPackage.packageRef) {
          return {
            ...landingPackage,
            title: landingPackage.packageData,
            profiles: [],
            tests: [],
          };
        }
        const { packageRef, ...otherFields } = landingPackage;
        const { profiles, tests, ...otherPackageFields } = packageRef;
        return {
          ...otherFields,
          ...otherPackageFields,
        };
      }
    );

    res.status(200).json({
      data: { organizedLandingPackages: formattedLandingPagePackages },
    });
  } catch (error) {
    console.error('Error comes on api:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
