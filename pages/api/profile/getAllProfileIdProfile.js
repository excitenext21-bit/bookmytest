// pages/api/getAllProfileProfile.js

import connectDb from "../../../utils/connectDb";
import Profile from "../../../models/Profile";

connectDb();

export default async function handler(req, res) {
    if (req.method === "GET") {
        try {
            const profile = await Profile.find({
                $and: [
                    { profileId: { $ne: null } },
                    { profileId: { $ne: '' } }
                ]
            }).sort({ _id: -1 })
            res.status(200).json({ success: true, data: profile });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server Error" });
        }
    } else {
        res.status(405).json({ message: "Method not allowed" });
    }
}
