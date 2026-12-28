import connectDb from "../../../utils/connectDb";
// import Credential from "../../../models/Credential";
import Credential from "../../../models/Credential";

connectDb();

export default async function handler(req, res) {
  if (req.method === "POST") {
    // Create a new blog post
    const { userName , password } = req.body;
    console.log(req.body, 'body');
    try {
      const credentialuser = new Credential({
        userName,
        password,
      });
      await credentialuser.save();
      res.status(201).json({ success: true, data: credentialuser });
    } catch (error) {
      console.log(error)
      res.status(400).json({ success: false });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
