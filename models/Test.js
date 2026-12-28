import mongoose from "mongoose";

const testSchema = new mongoose.Schema({
  test: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  mrp: Number,
  testID: {
    type: String,
    required: false,
  }
});

let Test = mongoose.models.test || mongoose.model("test", testSchema);
export default Test;
