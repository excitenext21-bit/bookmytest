// api/sms.js

import axios from "axios";
import Order from "../../models/Order";

let authToken;

function getMonthName(monthIndex) {
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[monthIndex];
}

const loginSms = async () => {
    try {
        const loginEndpoint = 'https://messaging.charteredinfo.com/AuthTokenV1/AuthToken';

        const loginCredentials = {
            userID: "rutikahpatel@gmail.com",
            password: "Pranay@12345",
        };

        const loginResponse = await axios.post(loginEndpoint, loginCredentials);

        if (!loginResponse.data.IsSuccess) {
            throw new Error('Login failed. Invalid response from the login API.');
        }

        authToken = loginResponse.data.TxnOutcome;

        console.log('Bearer token obtained:', authToken);
    } catch (error) {
        console.error('Error obtaining bearer token:', error.message);
        throw error;
    }
};

export default async function handler(req, res) {
    try {
        await loginSms();

        const Srno = await Order.countDocuments() + 1;
        const apptDate = new Date(req.body.Date);
        const formattedDate = `${apptDate.getDate()} ${getMonthName(apptDate.getMonth())} ${apptDate.getFullYear()}`;

        const smsData = {
            phNo: "7588193663", // 7588193663
            text: `${req.body.OrderBy} | New booking | Date- ${formattedDate} ${req.body.Time} | Sr. No- ${Srno} | Order Id- ${req.body.OrderId} | Website - bookmytest.io ANAND HEALTH`,
            senderID: "THYCRE",
            templateId: "1707167947606441497",
        };

        const smsResponse = await axios.post("https://messaging.charteredinfo.com/SMSV1/SubmitSMS", smsData, {
            headers: {
                Authorization: `Bearer ${authToken}`,
            },
        });

        res.status(200).json({ smsResponse });
    } catch (error) {
        // console.error('Error sending SMS:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}
