import mongoose from "mongoose";

// Define the Schema for a Landing Page
const profileByLandingPageSchema = new mongoose.Schema(
  {
    profileRef: [{ type: mongoose.Schema.Types.ObjectId, ref: "Profile" }],
    selectedTests: [{ type: mongoose.Schema.Types.ObjectId, ref: "test" }],
  },
  { timestamps: true }
);

const ProfileByLandingPage =
  mongoose.models.ProfileByLandingPage ||
  mongoose.model("ProfileByLandingPage", profileByLandingPageSchema);

export default ProfileByLandingPage;
