
import connectDb from '../../utils/connectDb';
import Test from '../../models/Test';



connectDb();

export default async function handler(req, res) {
    if (req.method === 'GET') {
      const { testIds } = req.query;
  
      if (!testIds) {
        return res.status(400).json({ success: false, message: 'Missing testIds parameter' });
      }
  
      const testIdArray = testIds.split(","); // Split the comma-separated string into an array
  
      try {
        // Fetch test names based on testIds
        const testNames = await Promise.all(
          testIdArray.map(async (testId) => {
            const test = await Test.findById(testId);
            return test ? test.test : null;
          })
        );
  
        res.status(200).json({ success: true, data: testNames.filter((name) => name !== null) });
      } catch (error) {
        console.error('Error fetching test names:', error);
        res.status(500).json({ success: false, message: 'Error fetching test names' });
      }
    } else {
      res.status(404).json({ message: 'Not found' });
    }
  }