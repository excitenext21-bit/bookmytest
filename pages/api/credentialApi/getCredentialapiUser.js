import connectDb from "../../../utils/connectDb";
// import Credential from "../../../models/Credential";
import Credential from "../../../models/Credential";

connectDb();

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const Credentialuserdata = await Credential.findOne(); 
      const user = [{
        _id: Credentialuserdata._id,
        userName: Credentialuserdata.userName
      }]
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      console.log(error)
      res.status(400).json({ success: false });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
