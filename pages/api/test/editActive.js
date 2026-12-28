// api/editTest.js

import connectDb from "../../../utils/connectDb";
import Test from "../../../models/Test";
import logActivity from "../../../utils/logActivity";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
    if (req.method === "PUT") {
        const { id, isActive, userId, userName, testName } =
            req.body;
        try {
            const testRecord = await Test.findById(id);

            const updatedRecord = await Test.findByIdAndUpdate(
                id,
                { isActive },
                { new: true }
            );

            if (updatedRecord) {
                res.status(200).json({ success: true, data: updatedRecord });
            } else {
                res.status(404).json({ success: false, message: "Test not found" });
            }
            const data = isActive === true ? "Active" : "InActive";
            await logActivity(userId, "editTest", {
                details: userName + " " + data + " test named " + testName,
            });
        } catch (error) {
            console.error("Error updating test:", error);
            res.status(500).json({ success: false, message: "Error updating test", "error": error.message });
        }
    } else {
        res.status(404).json({ message: "Not found" });
    }
}
