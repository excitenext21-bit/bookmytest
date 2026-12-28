import mongoose from "mongoose";

// Define the Schema for a Landing Page
const perPersonPriceSchema = new mongoose.Schema({
  Ben: {
    type: Number,
    default: 1,
  },
  Price: {
    type: Number,
  },
});

const PerPersonPrice =
  mongoose.models.PerPersonPrice ||
  mongoose.model("PerPersonPrice", perPersonPriceSchema);

module.exports = PerPersonPrice;
