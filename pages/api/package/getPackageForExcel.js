import Package from "../../../models/Package";

export default async function handler(req, res) {
    try {
        const packageData = await Package.find().populate('tests').populate({
            path: 'profiles',
            populate: {
                path: 'tests',
                select: 'test'
            }
        }).sort({ _id: -1 })
        if (packageData.length > 0) {
            const modifiedPackage = packageData.map(pkg => {
                const packageTestsCount = pkg.tests.length;
                const profiles = pkg.profiles.map(prof => ({
                    ...prof.toObject(),
                    profileTestCount: prof.tests.length
                }));
                const totalProfileTestCount = packageTestsCount + profiles.reduce((acc, curr) => acc + curr.profileTestCount, 0);
                return {
                    ...pkg.toObject(),
                    profiles: profiles,
                    profileTestCount: totalProfileTestCount
                };
            })
            return res.status(200).json({ status: 200, message: "Package data for excel download", data: modifiedPackage })
        } else {
            return res.status(200).json({ status: 404, message: "Package not found" })
        }
    } catch (error) {
        console.error('Error comes on api:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}