import connectDb from "../../../utils/connectDb";
import User from "../../../models/User";
import nodemailer from "nodemailer";

connectDb();

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const { email } = req.body;

      const emailRegex = /^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/;
      if (!emailRegex.test(email)) {
        return res
          .status(200)
          .json({ success: false, message: "Invalid email format" });
      }

      const user = await User.findOne({ email: email });
      if (!user) {
        return res
          .status(200)
          .json({ success: false, message: "User not registered" });
      }
      let transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
          user: "aman@excitesys.com",
          pass: "uqvlxzzwewbjpapd",
        },
      });
      const binaryData = Buffer.from(user._id, "utf-8");
      const base64userid = binaryData.toString("base64");
      let mailOptions = {
        from: "tqhelpdesk09@gmail.com",
        to: email,
        subject: "Forget password ",
        text: "Reset Password Notification",
        html: `
                    <p>Hello!</p>
                    <p>You are receiving this email because we received a password reset request for your account.</p>
                    <p><a href="https://bookmytest.io/ResetPassword?Id=${base64userid}">Reset Password</a></p>
                    <p>This password reset link will expire in 60 minutes.</p>
                    <p>If you did not request a password reset, no further action is required.</p>
                    <p>Regards,</p>
                    <p>BookMyTest</p>
                `,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error sending email:", error);
          return res
            .status(500)
            .json({ success: false, error: "Error sending email" });
        }
        console.log("Email sent:", info.response);
        return res
          .status(200)
          .json({
            success: true,
            message: "Reset password link sent on your email id",
          });
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: "Not found" });
  }
}
