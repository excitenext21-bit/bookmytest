import mongoose from 'mongoose';

// Define the Schema for a Landing Page
const packageSchema = new mongoose.Schema({
    title: String,
    defaultMrp: Number,
    // discountedPrice: Number,
    profiles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Profile' }],
    tests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'test' }], // Assuming Package is another model
    isActive: {
        type: Boolean,
        default: true,
    }
});

const Package = mongoose.models.Package || mongoose.model('Package', packageSchema);

module.exports = Package;
