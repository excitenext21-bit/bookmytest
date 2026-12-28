// pages/api/create-package.js

import connectDb from '../../../utils/connectDb';
import Package from '../../../models/Package';
import logActivity from '../../../utils/logActivity';

// Connect to MongoDB
connectDb();

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { title, defaultMrp, profiles, tests, isActive, userId, userName } = req.body;

      // Create a new package
      const newPackage = new Package({
        title,
        defaultMrp,
        profiles,
        tests,
        isActive,
      });

      // const existsPackage = await Package.findOne({ title: { $regex: new RegExp(title, "i8") } })
      // if (existsPackage) {
      //   return res.status(200).json({ success: false, message: "Package already exists" })
      // }

      // Save the package to the database
      await newPackage.save();
      await logActivity(userId, "createPackage", { details: userName + " created a package named " + title });
      res.status(201).json({ success: true, data: newPackage });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  } else {
    res.status(404).json({ message: 'Not found' });
  }
}
