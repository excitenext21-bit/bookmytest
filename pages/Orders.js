import { useContext, useEffect, useState, useRef } from "react";
import { formatDate } from "../utils/formatDate";
import { DataContext } from "../store/GlobalState";
import { useRouter } from "next/router";
import { successToast } from "../components/toast/Toast";
import { errorToast } from "../components/toast/Toast";
import { Tooltip } from "@material-tailwind/react";
import { textWrap } from "../utils/textWrap";
import { Spinner } from "@material-tailwind/react";
import { Breadcrumbs, Crumb } from "../components/breadcrumb/breadcrumb.styled";
import { HouseIcon } from "../components/icons/breadcrumb/house-icon";
import Link from "next/link";
import { Text } from "@nextui-org/react";
import Aos from "aos";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import "aos/dist/aos.css";
import { AnimatePresence, motion } from "framer-motion";
import { capitalizeFirstLetterOfEachWord } from "../utils/common";

const AddressModal = ({ address, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-4 rounded shadow-md">
        <h2 className="text-lg font-semibold mb-4">Address Details</h2>
        <p>{address}</p>
        <button
          onClick={onClose}
          className="btn-style-1 mt-4   px-4 font-normal  py-1 rounded-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
};

function convertTimeToAMPM(timeRange) {
  const [startTime, endTime] = timeRange.split(' - ');

  const startHours = parseInt(startTime.split(':')[0]);
  const startPeriod = startHours >= 12 ? 'PM' : 'AM';
  let formattedStartHours = startHours % 12 || 12;
  const formattedStartMinutes = startTime.split(':')[1];

  if (formattedStartHours === 0) {
    formattedStartHours = 12;
  }

  const endHours = parseInt(endTime.split(':')[0]);
  const endPeriod = endHours >= 12 ? 'PM' : 'AM';
  let formattedEndHours = endHours % 12 || 12;
  const formattedEndMinutes = endTime.split(':')[1];

  if (formattedEndHours === 0) {
    formattedEndHours = 12;
  }

  return `${formattedStartHours}:${formattedStartMinutes} ${startPeriod} - ${formattedEndHours}:${formattedEndMinutes} ${endPeriod}`;
}

const OrdersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState("");
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);
  const [active, setActive] = useState(1);
  const [orderById, setOrderById] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDataCopied, setIsDataCopied] = useState(false);

  useEffect(() => {
    Aos.init();

    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/Admin");
    }
  }, [auth, router]);

  function createFormatDate(dateString) {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
      date
    );
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    let period = "AM";

    if (hours >= 12) {
      period = "PM";
      hours = hours % 12 || 12;
    }

    const formattedTime = `${hours}:${minutes} ${period}`;

    return `${day} ${month} ${year} ${formattedTime}`;
  }

  const handleAddressClick = (address) => {
    setSelectedAddress(address);
    setShowAddressModal(true);
  };

  // const cancelButtonRef = React.useRef();
  const cancelButtonRef = useRef(null);

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  //Get order by id
  const fetchOrderById = async (id) => {
    try {
      const response = await fetch(`/api/order/${id}`);
      const data = await response.json();
      setOrderById(data);

      if (!response.ok) {
        setError(data.error || "Unknown error");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const modalData = (id) => {
    fetchOrderById(id);
    setOpenModal(true);
  };

  // Function to close modal
  const closeModal = () => {
    setShowAddressModal(false);
    setSelectedAddress("");
  };

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/order/getAllOrders`);
      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders || []);
        setError(null);
        setIsLoading(false);
      } else {
        setError(data.error || "Unknown error");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to fetch orders. Please try again.");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const resetDate = () => {
    setStartTime("");
    setEndTime("");
    fetchOrders();
  };

  const getFormattedDate = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const fetchOrdersSort = async (selectedDate, startDate) => {
    try {
      const response = await fetch(
        `/api/orders?startTime=${startDate}&endTime=${selectedDate}`
      );
      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders || []);
        setError(null);
      } else {
        setError(data.error || "Unknown error");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to fetch orders. Please try again.");
    }
  };

  const fetchStartDate = (e) => {
    const selectedDate = e.target.value;
    if (!endTime || selectedDate <= endTime) {
      setStartTime(selectedDate);
      if (endTime) {
        fetchOrdersSort(endTime, selectedDate);
      }
    } else {
      errorToast("Start date cannot be later than end date");
    }
  };

  const fetchEndDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate >= startTime) {
      setEndTime(selectedDate);
      fetchOrdersSort(selectedDate, startTime);
    } else {
      errorToast("End date cannot be earlier than start date");
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (order) {
      const searchTermLower = searchTerm.toLowerCase();
      for (const key in order) {
        if (
          order[key] &&
          order[key].toString().toLowerCase().includes(searchTermLower)
        ) {
          return true;
        }
      }
    }
    return false;
  });

  const handleSearchTermChange = (newSearchTerm) => {
    setSearchTerm(newSearchTerm);
    setActive(1);
  };

  const handleCopyData = (order) => {
    const dataToCopy =
      `Order ID: ${order.Id}\n` +
      `Name: ${order.CustomerName}\n` +
      `Age: ${order.Age}\n` +
      `Gender: ${order.Gender}\n` +
      `Mobile & Email: ${order.Mobile}, ${order.Email}\n` +
      `Address: ${order.Address}\n` +
      `Pincode: ${order.Pincode}\n` +
      `Package Name: ${capitalizeFirstLetterOfEachWord(order.PackageName)}\n` +
      `Rate: Rs.${order.Rate}\n` +
      `Appointment Date & Time: ${order.ApptDate ? formatDate(order.ApptDate) : ""
      }, ${order.ApptTime}\n` +
      // `Age: ${order.Age[0]}\n` +
      `Report Status: ${order.ReportStatus}\n` +
      // `Gender: ${order.Gender[0]}\n` +
      `Remark: ${order.Remark}\n` +
      `Enquiry Date: ${createFormatDate(order.createdAt)}\n` +
      `Order By: ${order.OrderBy}`;

    // Copy formatted data to clipboard
    // navigator.clipboard
    //   .writeText(formattedData)
    //   .then(() => {

    //     successToast("Data copied to clipboard!")
    //       // Inform the user that data has been copied
    //       ;
    //     setIsDataCopied(true)

    //   })
    //   .catch((error) => {
    //     console.error("Error copying data to clipboard:", error);
    //     alert("Failed to copy data. Please try again.");
    //   });
    copyToClipboard(dataToCopy);
  };

  function copyToClipboard(text) {
    // Create a hidden textarea element
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px"; // Move the textarea off-screen
    document.body.appendChild(textarea);

    // Select and copy the text from the textarea
    textarea.select();
    try {
      document.execCommand("copy");
      // Clean up - remove the textarea from the DOM
      document.body.removeChild(textarea);
      // Show a toast message for successful copy
      successToast("Data copied to clipboard!");
    } catch (error) {
      // Handle copying error
      console.error("Error copying data to clipboard:", error);
      // Optionally, you can show an alert message as well
      // alert("Failed to copy data. Please try again.");
    }
  }

  const handleChange = (event, page) => {
    setActive(page);
  };
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const startIdx = (active - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;

  const paginatedOrders = filteredOrders.slice(startIdx, endIdx);

  return (
    <div className="container mx-auto px-4 md:px-8 py-4">
      <div className="md:flex justify-between">
        <Breadcrumbs>
          <Crumb>
            <HouseIcon />
            <Link legacyBehavior href={"/dashboard"}>
              {/* <CrumbLink href="#">Home</CrumbLink> */}
              <a className="  text-sm text-start tracking-wide font-semibold">
                Home
              </a>
            </Link>
            <Text>/</Text>
          </Crumb>
          <Crumb>
            <a
              href="#"
              className=" pe-3 text-sm text-start tracking-wide font-normal"
            >
              Orders
            </a>
          </Crumb>
        </Breadcrumbs>
        <div className="mb-1 md:grid-cols-3 grid-cols-2 grid   flex-col md:flex-row gap-2 md:gap-0 md:space-x-4">
          <div className="relative md:max-w-sm">
            <input
              datepicker="true"
              type="date"
              value={startTime}
              onChange={(e) => fetchStartDate(e)}
              max={getFormattedDate(new Date())}
              className="bg-white border border-gray-300 text-gray-900 text-md rounded-sm focus:ring-blue-500 focus:border-blue-500 block w-full  px-2 py-1 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              placeholder="Select date"
            />
          </div>

          <div className="relative md:max-w-sm">
            <input
              datepicker="true"
              type="date"
              value={endTime}
              onChange={(e) => fetchEndDate(e)}
              disabled={!startTime}
              max={getFormattedDate(new Date())}
              className="bg-white border border-gray-300 text-gray-900 text-md rounded-sm focus:ring-blue-500 focus:border-blue-500 block w-full  px-2 py-1 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              placeholder="Select date"
            />
          </div>
          <button
            variant="gradient"
            disabled={!endTime}
            onClick={resetDate}
            className="btn-style-3  w-24 py-1 md:py-0 font-normal  text-sm rounded-sm"
          >
            Reset Date
          </button>
        </div>
      </div>
      <div className="border rounded-md px-3 mb-4 md:mt-2 py-4" data-aos="fade-up"
        data-aos-duration="800">
        <div className="flex flex-col md:flex-row justify-between pb-3 ">
          <div className="relative flex w-52 items-center ">
            <input
              className="appearance-none border pl-1 md:pl-2 rounded-sm text-sm py-3 md:px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="username"
              type="text"
              placeholder={searchTerm ? "" : "Search Order"}
              value={searchTerm}
              onChange={(e) => handleSearchTermChange(e.target.value)}
            />
            {searchTerm ? null : (
              <div className="absolute md:block hidden right-0 pr-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="16"
                  width="16"
                  viewBox="0 0 512 512"
                >
                  <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
                </svg>
              </div>
            )}
          </div>
          <div className="flex md:mt-0 md:justify-end mt-3  text-xs md:w-full w-80">
            <Stack spacing={2} >
              <Pagination count={totalPages} page={active} size="small" // Controlled component: provide the current page
                onChange={handleChange} />
            </Stack>
          </div>
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <div className="md:overflow-x-none rounded-lg border overflow-x-auto">
          <table className="w-full rounded-lg text-sm text-left rtl:text-right text-black dark:text-gray-400">
            <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="pl-4 py-3">
                  Order ID
                </th>
                <th scope="col" className="px-3 py-3">
                  Name
                </th>
                <th scope="col" className="px-1  py-3">
                  Mobile
                </th>
                <th scope="col" className="px-1  py-3">
                  Address
                </th>
                <th scope="col" className=" px-1 py-3">
                  Pkg. Name
                </th>
                <th scope="col" className="px-1 py-3">
                  Price
                </th>
                <th scope="col" className="px-1 py-3 text-start" colSpan={2}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders && filteredOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <td className="pl-2 py-2">{textWrap(order.Id)}</td>
                    <th
                      scope="row"
                      className="flex items-center px-1 py-2 text-gray-900 whitespace-nowrap dark:text-white"
                    >
                      <div className="p">
                        <div className="font-semibold">
                          {Array.isArray(order.CustomerName)
                            ? order.CustomerName[0] &&
                              order.CustomerName[0].length > 6
                              ? order.CustomerName[0].slice(0, 6) + "..."
                              : order.CustomerName[0]
                            : order.CustomerName &&
                              order.CustomerName.length > 6
                              ? order.CustomerName.slice(0, 6) + "..."
                              : order.CustomerName}
                        </div>
                        <div className="font-normal text-gray-500">
                          {textWrap(order.Email)}
                        </div>
                      </div>
                    </th>
                    <td className="px-1  py-2">{order.Mobile}</td>
                    <td className="px-1  py-2">
                      <div className="flex items-center">
                        <button
                          className=" cursor-pointer px-3 btn-style-3  bg-green-500 hover:bg-green-700 hover:text-white text-white text-center text-xs "
                          onClick={() => handleAddressClick(order.Address)}
                        >
                          View
                        </button>
                      </div>
                    </td>
                    <td className="px-1 py-2">{textWrap(order.PackageName)}</td>
                    <td className="px-1 py-2">&#8377; {order.Rate}</td>
                    <td className="px-0  py-2">
                      <Tooltip
                        content="View"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => modalData(order._id)}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5 text-orange-600 cursor-pointer hover:text-orange-800"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                          />
                        </svg>
                      </Tooltip>
                    </td>

                    <td className="px-0 py-2">
                      <Tooltip
                        content={isDataCopied ? "Copied" : "Copy"}
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => handleCopyData(order)}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5  text-lime-600 cursor-pointer hover:text-lime-800"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
                          />
                        </svg>
                      </Tooltip>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td colSpan="10" className="py-4 text-center">
                    {isLoading === true ? (
                      <div className="flex justify-center items-center">
                        {" "}
                        {/* Use flexbox to center content */}
                        <Spinner className="text-center" color="green" />
                      </div>
                    ) : (
                      <h1> No Data Match</h1>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="w-full flex ">
        <AnimatePresence>
          {openModal && (
            <motion.div
              className="fixed top-0 left-0 w-full h-full items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="mt-28 md:mt-8 md:ml-[25%]  max-w-full w-full md:w-2/4 shadow-black rounded-xl">
                <div className="sm:flex sm:items-start ">
                  {orderById &&
                    Object.values(orderById).map(
                      (order, i) => (
                        <div key={i}
                          className="flex flex-col md:flex-row mx-auto max-w-[90%] sm:max-w-[80%] md:max-w-[100%] lg:max-w-[90%] xl:max-w-[90%] 2xl:max-w-[90%]bg-white rounded-lg shadow-xl  justify-center items-center "
                          style={{ width: "600px" }}
                        >
                          <div className=" flex flex-col  mt-4  w-full mx-auto max-w-[100%] sm:max-w-[100%] md:max-w-[100%] lg:max-w-[100%] xl:max-w-[100%] 2xl:max-w-[100%] bg-white rounded-lg  relative overflow-x-auto overflow-y-auto custom-scrollbar shadow-md sm:rounded-lg  h-[409px]  overflow-auto">
                            <table
                              className="md:w-full   text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400"
                              style={{
                                tableLayout: "fixed",
                              }}
                            >
                              <thead className="text-xs text-gray-700 uppercase dark:text-gray-400">
                                <tr>
                                  <th
                                    scope="col"
                                    className=" text-center py-3 bg-gray-50 dark:bg-gray-800 "
                                    colSpan="2"
                                  >
                                    Order Details
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b  border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Order ID
                                  </th>
                                  <td className="px-6 py-4">
                                    {orderById.order.Id}
                                  </td>
                                </tr>
                                {orderById.order.CustomerName.map(
                                  (customer, index) => (
                                    <tr
                                      key={index}
                                      className="border-b border-gray-200 dark:border-gray-700"
                                    >
                                      <th
                                        scope="row"
                                        className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                      >
                                        {orderById.order
                                          .CustomerName
                                          .length > 1
                                          ? `0${index + 1
                                          }. `
                                          : ""}{" "}
                                        Customer Name
                                      </th>
                                      <td className="px-6 py-4">
                                        {customer}
                                      </td>
                                    </tr>
                                  )
                                )}
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Mobile
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .Mobile
                                    }
                                  </td>
                                </tr>

                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Email
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .Email
                                    }
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Price
                                  </th>
                                  <td className="px-6 py-4">
                                    &#8377;{" "}
                                    {` ${orderById.order.Price}`}
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Address
                                  </th>
                                  <td className="h-1 w-1 px-2 py-1 overflow-hidden...">
                                    {
                                      orderById.order
                                        .Address
                                    }
                                  </td>
                                </tr>
                                {orderById.order.Age.map(
                                  (Age, index) => (
                                    <tr
                                      key={index}
                                      className="border-b border-gray-200 dark:border-gray-700"
                                    >
                                      <th
                                        scope="row"
                                        className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                      >
                                        {orderById.order
                                          .Age.length > 1
                                          ? `customer 0${index + 1
                                          }. `
                                          : ""}{" "}
                                        Age
                                      </th>
                                      <td className="px-6 py-4">
                                        {Age}
                                      </td>
                                    </tr>
                                  )
                                )}
                                {orderById.order.Gender.map(
                                  (Gender, index) => (
                                    <tr
                                      key={index}
                                      className="border-b border-gray-200 dark:border-gray-700"
                                    >
                                      <th
                                        scope="row"
                                        className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                      >
                                        {orderById.order
                                          .Gender.length >
                                          1
                                          ? `customer 0${index + 1
                                          }. `
                                          : ""}{" "}
                                        Gender
                                      </th>
                                      <td className="px-6 py-4">
                                        {Gender}
                                      </td>
                                    </tr>
                                  )
                                )}
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Appointment Date
                                  </th>
                                  <td className="px-6 py-4">
                                    {formatDate(
                                      orderById.order
                                        .ApptDate
                                    )}
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Appointment Time
                                  </th>
                                  <td className="px-6 py-4">
                                    {convertTimeToAMPM(orderById.order.ApptTime)}
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Pincode
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .Pincode
                                    }
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Pay Type
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .PayType
                                    }
                                  </td>
                                </tr>

                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Package Name
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      capitalizeFirstLetterOfEachWord(orderById.order.PackageName)
                                    }
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Remark
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .Remark
                                    }
                                  </td>
                                </tr>

                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Enquiry Date
                                  </th>
                                  <td className="px-6 py-4">
                                    {createFormatDate(
                                      order.createdAt
                                    )}
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Report Status
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .ReportStatus
                                    }
                                  </td>
                                </tr>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                  <th
                                    scope="row"
                                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap bg-gray-50 dark:text-white dark:bg-gray-800"
                                  >
                                    Order By
                                  </th>
                                  <td className="px-6 py-4">
                                    {
                                      orderById.order
                                        .OrderBy
                                    }
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )
                    )}
                </div>
                <div className="  px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                  <button
                    type="button"
                    className="btn-style-1  px-4 font-normal "
                    onClick={handleCloseModal}
                    ref={cancelButtonRef}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showAddressModal && (
        <AddressModal address={selectedAddress} onClose={closeModal} />
      )}
    </div>
  );
};

export default OrdersPage;
