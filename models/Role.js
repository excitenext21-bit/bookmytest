import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  id: Number,
  role: String
});

let Role = mongoose.models.role || mongoose.model("role", roleSchema);
export default Role;
