// api/createOrder.js

import connectDb from '../../utils/connectDb';
import Order from '../../models/Order';
import axios from 'axios';

export default async function handler(req, res) {
  await connectDb();

  function generateCustomOrderId() {
    const length = 8;
    let customOrderId = '';

    for (let i = 0; i < length; i++) {
      if (i % 2 === 0) {
        const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        customOrderId += letter;
      } else {
        const number = Math.floor(Math.random() * 10);
        customOrderId += number;
      }
    }

    return customOrderId;
  }

  if (req.method === 'POST') {
    const {
      Address,
      Pincode,
      Mobile,
      Email,
      OrderBy,
      ApptDate,
      ReportStatus,
      ApptTime,
      Gender,
      Age,
      CustomerName,
      PackageName,
      Price,
      Rate,
      Remark,
      Margin,
      PayType,
      Product,
      ReportCode,
      BenCount,
      BenDataXML,
      token,
      packageN,
      optionalTestName
    } = req.body;

    const customOrderId = generateCustomOrderId();

    const order = await axios.post('https://velso.thyrocare.cloud/api/BookingMaster/DSABooking', {
      ApiKey: token,
      OrderId: customOrderId,
      Email: Email,
      Gender: Gender[0],
      Mobile: Mobile,
      Address: Address,
      ApptDate: ApptDate && ApptTime
        ? `${ApptDate} ${ApptTime.slice(0, 5)}`
        : null,
      Margin: Margin?.toString(),
      OrderBy: CustomerName[0],
      PayType: PayType,
      Pincode: Pincode,
      Rate: Rate,
      Remarks: Remark,
      Reports: ReportStatus == "Hard Copy Reports not required! (No Extra Charges)" ? "N" : "Y",
      BenCount: BenCount.toString(),
      BenDataXML: BenDataXML,
      ServiceType: 'H',
      Product: packageN?.toUpperCase(), // Product: "AAROGYAM WINTER BASIC WITH UTSH"
      ReportCode: Product, // "PROJ1039197"
      RefCode: ReportCode, // "9004844180" 
      PackageName: PackageName
    });
    if (order.data.respId == "RES02012") {
      const refOrderId = order.data.refOrderId;
      const orderData = new Order({
        OrderId: customOrderId,
        Address,
        Pincode,
        Mobile,
        Email,
        OrderBy,
        ReportStatus,
        ApptDate,
        ApptTime,
        Gender,
        Age,
        CustomerName,
        PackageName,
        Price,
        Rate,
        Remark,
        Margin,
        PayType,
        Product,
        ReportCode,
        BenCount,
        BenDataXML,
        Id: refOrderId,
        optionalTestName: optionalTestName
      });

      const savedOrder = await orderData.save();
      res.status(201).json(savedOrder);

      setIsLoading(false);
    } else {
      console.log("err");
      return res.status(200).json({ status: 400, message: order.data.response });
    }


  } else {
    res.status(405).json({ error: 'Method Not Allowed' });
  }
}
