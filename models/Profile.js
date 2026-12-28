import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  profileId: {
    type: String,
    required: false,
  },
  tests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'test' }],
  isActive: {
    type: Boolean,
    default: true,
  }
});

const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);

module.exports = Profile;

