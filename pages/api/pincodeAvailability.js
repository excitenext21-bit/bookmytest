// pages/api/checkPincodeAvailability.js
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

      if (!loginResponse.data || !loginResponse.data.apiKey) {
        throw new Error('Login failed. Invalid response from the login API.');
      }

      thyrocareApiKey = loginResponse.data.apiKey;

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
  try {
    console.log('Received request:', req.body);

    // Ensure that the API key is available and not expired
    if (!isApiKeyValid()) {
      await getThyrocareApiKey(); // Refresh the API key if expired
    }

    const thyrocareApiEndpoint = 'https://velso.thyrocare.cloud/api/TechsoApi/PincodeAvailability';

    // Adjusted this line to use req.body.pincode (lowercase) instead of req.body.Pincode
    const pincode = req.body.pincode;

    console.log('Using Pincode:', pincode);

    if (!thyrocareApiKey) {
      console.error('Error: API key is not available');
      return res.status(500).json({ error: 'API key is not available' });
    }

    const thyrocareApiResponse = await axios.post(
      thyrocareApiEndpoint,
      { ApiKey: thyrocareApiKey, Pincode: pincode },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${thyrocareApiKey}`,
        },
      }
    );
    const responseData = {
      ...thyrocareApiResponse.data,
      apiKey: thyrocareApiKey,
    };

    res.status(200).json(responseData);
    // res.status(200).json(thyrocareApiResponse.data);
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
