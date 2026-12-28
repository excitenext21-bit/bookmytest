// pages/api/packageByLandingPage.js

import axios from 'axios';
import { getThyrocareApiKey, isApiKeyValid, thyrocareApiKey } from '../../../utils/thyrocareLoginApi';
import thyrocareApiEndPoint from '../../../utils/thyrocareApiEndpoint'


export default async function handler(req, res) {
    if (req.method === "GET") {
        try {

            if (!isApiKeyValid()) {
                await getThyrocareApiKey();
            }

            const thyrocareApiEndpoint = process.env.THYROCARE_API_URL + thyrocareApiEndPoint.Product;
            if (!thyrocareApiKey) {
                console.error('Error: API key is not available');
                return res.status(500).json({ "status": 500, error: 'API key is not available', "message": "API key is not available" });
            }

            const thyrocareApiResponse = await axios.post(
                thyrocareApiEndpoint,
                { ApiKey: thyrocareApiKey, ProductType: "OFFER" },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${thyrocareApiKey}`,
                    },
                }
            );

            res.status(201).json({
                success: true,
                message: "Thyrocare product api response",
                data: thyrocareApiResponse?.data?.master
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server Error", err: error });
        }
    } else {
        res.status(405).json({ message: "Method not allowed" });
    }
}