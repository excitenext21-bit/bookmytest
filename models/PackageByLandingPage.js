import mongoose from "mongoose";

const perPersonDataSchema = new mongoose.Schema({
  Ben: { type: Number, required: true },
  Price: { type: String, required: true },
  productContent: { type: String, required: true },
  margin: { type: String, required: false }
});

const packageByLandingPageSchema = new mongoose.Schema(
  {
    packageRef: { type: mongoose.Schema.Types.ObjectId, ref: "Package" },
    landingPage: { type: String },
    selectedProfiles: [
      { type: mongoose.Schema.Types.ObjectId, ref: "ProfileByLandingPage" },
    ],
    otherTests: [{ type: mongoose.Schema.Types.ObjectId, ref: "test" }],
    optionalTests: [{ type: mongoose.Schema.Types.ObjectId, ref: "test" }],
    mrp: { type: Number },
    discount: { type: Number, default: 0 },
    margin: { type: Number, default: 0 },
    productCode: { type: String },
    productContent: { type: String },
    packageData: { type: String },
    optionalTestsContent: { type: String },
    perPersonData: [perPersonDataSchema],
    selectedTest: { type: mongoose.Schema.Types.ObjectId, ref: "test" },
    page: { type: Number },
  },
  { timestamps: true }
);

const PackageByLandingPage =
  mongoose.models.PackageByLandingPage ||
  mongoose.model("PackageByLandingPage", packageByLandingPageSchema);

module.exports = PackageByLandingPage;
