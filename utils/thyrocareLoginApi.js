import axios from 'axios';
import Credential from '../models/Credential';
import thyrocareApiEndPoint from './thyrocareApiEndpoint';

let thyrocareApiKey = null;
let apiKeyExpiration = 0; // Timestamp when the current API key expires

const getThyrocareApiKey = async () => {
    try {
        const loginEndpoint = process.env.THYROCARE_API_URL + thyrocareApiEndPoint.Login;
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

export { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey };
