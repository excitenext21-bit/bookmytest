// pages/api/bookAppointment.js
import axios from 'axios';
import { getCredentialApiUser } from './package/packageByLandingPage';
import Credential from '../../models/Credential';

let thyrocareApiKey = null;
let apiKeyExpiration = 0; // Timestamp when the current API key expires

const getThyrocareApiKey = async () => {
  try {
    const loginEndpoint = 'https://velso.thyrocare.cloud/api/Login/Login';
    const userData = await Credential.findOne();

    // Only call the login API if the API key is not available
    if (!thyrocareApiKey || Date.now() > apiKeyExpiration) {
      const loginCredentials = {
        username: userData.userName,
        password: userData.password,
        portalType: '',
        userType: 'dsa',
        facebookId: 'string',
        mobile: 'string',
      };

      const loginResponse = await axios.post(loginEndpoint, loginCredentials);

      if (!loginResponse.data || !loginResponse.data.ApiKey) {
        throw new Error('Login failed. Invalid response from the login API.');
      }

      thyrocareApiKey = loginResponse.data.ApiKey;

      // Set the expiration to 24 hours from now
      apiKeyExpiration = Date.now() + (24 * 60 * 60 * 1000);

      console.log('API key obtained:', thyrocareApiKey);
    }
  } catch (error) {
    console.error('Error obtaining API key:', error.message);
  }
};

// Function to check if the API key is available and not expired
const isApiKeyValid = () => {
  return thyrocareApiKey && Date.now() < apiKeyExpiration;
};

// Initial call to get the API key
getThyrocareApiKey();

// Schedule to refresh the API key every 24 hours
const apiKeyRefreshInterval = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

setInterval(() => {
  getThyrocareApiKey();
}, apiKeyRefreshInterval);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Ensure that the API key is available and not expired
    if (!isApiKeyValid()) {
      await getThyrocareApiKey(); // Refresh the API key if expired
    }

    const thyrocareApiEndpoint = 'https://velso.thyrocare.cloud/api/BookingMaster/DSABooking';
    const thyrocareRequestBody = {
      "ApiKey": thyrocareApiKey,
      "OrderId": req.body.orderId,
      "Email": req.body.email,
      "Gender": req.body.gender,
      "Mobile": req.body.mobile,
      "Address": req.body.address,
      "ApptDate": req.body.apptDate,
      "Margin": req.body.margin,
      "OrderBy": req.body.orderBy,
      "PayType": req.body.payType,
      "Pincode": req.body.pincode,
      "Rate": req.body.rate,
      "Remarks": req.body.remark,
      "Reports": req.body.report,
      "ServiceType": "H",
      "BenCount": req.body.benCount,
    }

    const thyrocareApiResponse = await axios.post(thyrocareApiEndpoint, thyrocareRequestBody, {
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': thyrocareApiKey,
      },
    });

    res.status(200).json(thyrocareApiResponse.data);
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
