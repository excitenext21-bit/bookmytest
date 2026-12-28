import connectDb from '../../../utils/connectDb';
import Profile from '../../../models/Profile';
import { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey } from "../../../utils/thyrocareLoginApi"
import thyrocareApiEndPoint from "../../../utils/thyrocareApiEndpoint"
import axios from "axios";
import logActivity from '../../../utils/logActivity'

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === 'POST') {
    if (!isApiKeyValid()) {
      await getThyrocareApiKey();
    }

    const thyrocareTestApi = process.env.THYROCARE_API_URL + thyrocareApiEndPoint.Product;
    if (!thyrocareApiKey) {
      console.error('Error: API key is not available');
      return res.status(500).json({ error: 'API key is not available' });
    }

    const thyrocareApiResponse = await axios.post(
      thyrocareTestApi,
      { ApiKey: thyrocareApiKey, ProductType: "Profile" },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${thyrocareApiKey}`,
        },
      }
    );
    const { name, profileId,Profilemrp, tests, userId, userName } = req.body;

    if (profileId) {
      const ProfileIdFound = thyrocareApiResponse?.data?.master?.profile.some((profile) => profile?.code === profileId);

      if (!ProfileIdFound) {
        return res.status(200).json({ status: 400, message: "Profile ID not found" });
      }
    }
    // Create a new blog post
    try {
      const profile = new Profile({
        name,
        profileId,
        Profilemrp,
        tests
      });

      // const nameExists = await Profile.findOne({ name: name })
      // if (nameExists) {
      //   return res.status(200).json({ success: false, message: 'Profile already exists' })
      // }

      await profile.save();
      await logActivity(userId, "createProfile", { details: userName + " created a Profile named " + name });
      console.log(profile, 'profile to be created!')
      res.status(201).json({ success: true, data: profile });
    } catch (error) {
      console.log("errrrrrrrrrrorrrrrrrrrr: ", error);
      res.status(400).json({ success: false });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
