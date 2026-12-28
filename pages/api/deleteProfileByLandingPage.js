import connectDb from "../../utils/connectDb";
import ProfileByLandingPageData from "../../models/ProfileByLandingPage";

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
    if (req.method === "DELETE") {
        const { id } = req.query;

        try {

            const deletedRecord = await ProfileByLandingPageData.findByIdAndDelete(id);

            if (deletedRecord) {
                res.status(200).json({ success: true, data: deletedRecord });
            } else {
                res.status(404).json({ success: false, message: "ProfileByLandingPage not found" });
            }

        } catch (error) {
            console.error("Error deleting profile:", error);
            res.status(500).json({ success: false, message: "Error deleting profile" });
        }
    } else {
        res.status(404).json({ message: "Not found" });
    }
}
