// pages/api/landingpage/replicateLandingPage.js

import connectDb from "../../../utils/connectDb";
import LandingPage from '../../../models/LandingPage';
import PackageByLandingPage from '../../../models/PackageByLandingPage';
import ProfileByLandingPage from '../../../models/ProfileByLandingPage';

async function createUniqueLandingPage(data) {
  let slug = data.slug || data.title.toLowerCase().replace(/\s+/g, '-');

  let counter = 1;

  while (await LandingPage.findOne({ slug })) {
    slug = `${slug}-copy-${counter++}`;
  }

  const uniqueData = { ...data, slug };
  return await LandingPage.create(uniqueData);
}

async function createUniquePackage(data) {
  let slug = data.slug || data.title.toLowerCase().replace(/\s+/g, '-');

  let counter = 1;

  while (await PackageByLandingPage.findOne({ slug })) {
    slug = `${slug}-copy-${counter++}`;
  }

  const uniqueData = { ...data, slug };
  return await PackageByLandingPage.create(uniqueData);
}

async function createUniqueProfile(data) {
  let uniqueProfileData = { ...data };

  delete uniqueProfileData._id;
  delete uniqueProfileData.__v;

  return await ProfileByLandingPage.create(uniqueProfileData);
}

export default async function handler(req, res) {
  await connectDb();

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method Not Allowed" });
  }

  try {
    const { landingPageId, requestedSlug } = req.body;

    const originalLandingPage = await LandingPage.findById(landingPageId);

    if (!originalLandingPage) {
      return res.status(404).json({ success: false, message: "Landing page not found" });
    }

    const duplicatedLandingPageData = {
      title: requestedSlug,
      header: originalLandingPage.header,
      faqs: originalLandingPage.faqs,
      testimonials: originalLandingPage.testimonials,
      media: originalLandingPage.media,
      description: originalLandingPage?.description,
      contactMobile: originalLandingPage?.contactMobile,
      mobileNumber: originalLandingPage?.mobileNumber,
      whatsappMessage: originalLandingPage?.whatsappMessage
    };

    const duplicatedLandingPage = await createUniqueLandingPage({
      ...duplicatedLandingPageData,
      slug: requestedSlug || duplicatedLandingPageData.title.toLowerCase().replace(/\s+/g, '-'),
    });

    const originalPackages = await PackageByLandingPage.find({
      landingPage: originalLandingPage.slug,
    });

    const duplicatedPackages = [];
    for (const originalPackage of originalPackages) {
      const duplicatedPackageData = { ...originalPackage.toObject(), landingPage: duplicatedLandingPage.slug };
      delete duplicatedPackageData._id;
      delete duplicatedPackageData.__v;

      const duplicatedPackage = await createUniquePackage({
        ...duplicatedPackageData,
        slug: requestedSlug || duplicatedPackageData.title.toLowerCase().replace(/\s+/g, '-'),
      });

      // Duplicate each profile in selectedProfiles of the package
      const duplicatedProfiles = [];
      for (const profileId of originalPackage.selectedProfiles) {
        const originalProfile = await ProfileByLandingPage.findById(profileId);

        if (originalProfile) {
          const duplicatedProfile = await createUniqueProfile(originalProfile.toObject());
          duplicatedProfiles.push(duplicatedProfile._id);
        }
      }

      duplicatedPackage.selectedProfiles = duplicatedProfiles;
      await duplicatedPackage.save();

      duplicatedPackages.push(duplicatedPackage);
    }

    return res.status(201).json({
      success: true,
      data: {
        duplicatedLandingPage,
        duplicatedPackages,
      },
    });
  } catch (error) {
    console.error("Error replicating landing page:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}
