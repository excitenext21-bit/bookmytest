import axios from "axios";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { capitalizeFirstLetterOfEachWord } from "../../utils/common"

const ThankYouPage = () => {
  const router = useRouter();
  const id = router.query.slug;
  const [appointmentSlots, setAppointmentSlots] = useState();
  const [selectedSlot, setSelectedSlot] = useState();
  const [order, setOrder] = useState([]);
  const [isClient, setIsClient] = useState(false);
  const [packageWithOptionalTest, setPackageWithOptionalTest] = useState([]);

  useEffect(() => {
    if (order?.optionalTestName && order.optionalTestName.length > 0) {
      let orderPackageName = capitalizeFirstLetterOfEachWord(order?.PackageName);
      let optionalPackageName = capitalizeFirstLetterOfEachWord(order?.optionalTestName.join(', '));
      const data = orderPackageName += ', ' + optionalPackageName;
      setPackageWithOptionalTest(data);
    } else {
      setPackageWithOptionalTest(capitalizeFirstLetterOfEachWord(order?.PackageName));
    }
  }, [order])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsClient(true);
    }
  }, []);

  function redirectFaq() {
    if (isClient && order?.OrderBy) {
      router.push(`/${order.OrderBy}`);
    }
  }

  const mobileCall = () => {
    var phoneNumber = "+" + order.contactMobile;
    window.location.href = `tel:${phoneNumber}`;
  };

  const sendWhatsappMsg = () => {
    var phoneNumber = order.contactMobile;
    var message = order.whatsappMessage;
    var encodedMessage = encodeURIComponent(message);
    var whatsappLink =
      "https://api.whatsapp.com/send?phone=" +
      phoneNumber +
      "&text=" +
      encodedMessage;
    window.open(whatsappLink, "_blank");
  };

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/order/${id}`);
      const data = await response.json();
      if (response.ok) {
        const order = data.order;
        setOrder(order || []);
        fetchAppointmentSlots(order.Pincode, order.ApptDate);
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    }
  };

  function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { day: '2-digit', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
  }

  const fetchAppointmentSlots = async (pincode, date) => {
    try {
      const response = await axios.post("/api/appointmentSlots", {
        pincode: `${pincode}`,
        date: date,
      });
      setAppointmentSlots(response.data.lSlotDataRes);
    } catch (error) {
      console.log('err', error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  useEffect(() => {
    const slot = appointmentSlots?.find((item) => item.id == order.ApptTime);
    setSelectedSlot(slot);
  }, [appointmentSlots]);

  const OrderTable = () => {
    return (
      <div className="order-table-container overflow-x-auto">
        <table className="min-w-full border-collapse border rounded-lg">
          <tbody>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Order Date</td>
              <td className="py-2 px-4">{formatDate(order?.createdAt)}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Ref Order ID</td>
              <td className="py-2 px-4">{order?.Id}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Report Hardcopy</td>
              <td className="py-2 px-4">
                {order?.ReportStatus === "I want Hard Copy Reports ('?' + '75' Extra Courier Charges)" ? "Yes" : "No"}
              </td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Preferred Date and Time</td>
              <td className="py-2 px-4">
                {formatDate(order?.ApptDate)} {order?.ApptTime}
              </td>
            </tr>
            <tr className="bg-gray-100 border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Beneficiary Name</td>
              <td className="py-2 px-4">{order.CustomerName[0]}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Package Name</td>
              <td className="py-2 px-4">{packageWithOptionalTest}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Package Price</td>
              <td className="py-2 px-4">{order.Price}/-</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Mobile Number</td>
              <td className="py-2 px-4">{order.Mobile}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Email Address</td>
              <td className="py-2 px-4">{order.Email}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-4 font-semibold border-r whitespace-nowrap">Collection Address</td>
              <td className="py-2 px-4">{order.Address}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-lime-100">
      <div className="w-5/6 my-8 bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between">
          <h1 className="text-3xl font-bold mb-4 text-green-700">Thank You</h1>
          {order.contactMobile ?
            <div className=" flex-row hidden md:flex md:flex-row">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="flex mt-2 w-5 h-5 mr-2 cursor-pointer hover:text-white">
                <path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z" />
              </svg>
              <a href={`tel:${order.contactMobile}`} className=" text-black mt-2 hover:text-blue-400">
                +91-{order.contactMobile}
              </a></div>
            : null}
        </div>
        <p className="text-lg mb-2 font-bold">Your booking request has been submitted successfully!</p>
        <p className="text-gray-700 text-lg mb-2">
          Thank you for your test/profile booking with India's leading Pathology Lab.
        </p>
        <p className="text-gray-700 text-lg mb-2">
          You will receive a <span className="font-bold">confirmation SMS & Email</span> with your Order ID for future tracking.
        </p>
        <p className="text-red-600 mb-2 text-lg font-semibold">
          Once we fix the appointment as per your preferred date and time, you will get technician details and mobile no. on your email.
        </p>
        <p className="text-lg">
          You just need to pay Booking amount to the person who will come to collect the blood sample through UPI Scanner. Alternatively, you can pay online using the link that you will get on SMS from the Lab.
        </p>
        <br />
        <div>
          {order && Object.keys(order).length > 0 && <OrderTable />}
        </div>
        <hr className="my-4 border-t-2 border-gray-300" />
        <div>
          <p className="font-bold text-lg">
            * You will receive an email with further information, once we assign blood collection technician.
          </p>
          <p className="font-bold text-lg">
            * Your reports will be sent to your email ID within the standard TAT of 48 to 72 hours
          </p>
        </div>
        <hr className="my-4 border-t-2 border-gray-300" />
        <button className="border border-green-800 bg-green-800 text-white text-sm w-20 h-8 rounded-2xl" onClick={redirectFaq}>
          HOME
        </button>
      </div>
      <div className="sm:hidden flex justify-between w-full fixed bottom-0 z-50 ">
        <Button
          onClick={sendWhatsappMsg}
          sx={{
            width: "50%",
            bgcolor: "#4CAF50 !important",
            color: "#FFFFFF !important",
            borderRadius: "0 !important",
            "&:hover": {
              bgcolor: "#4CAF50 !important",
            },
            "&:disabled": {
              bgcolor: "#4CAF50 !important",
            },
          }}
        >
          WHATSAPP
        </Button>
        <Button
          onClick={mobileCall}
          sx={{
            width: "50%",
            bgcolor: "#2196F3 !important",
            color: "#FFFFFF !important",
            borderRadius: "0 !important",
            "&:hover": {
              bgcolor: "#2196F3 !important",
            },
            "&:disabled": {
              bgcolor: "#2196F3 !important",
            },
          }}
        >
          CALL
        </Button>
      </div>

    </div>
  );
};

export default ThankYouPage;
