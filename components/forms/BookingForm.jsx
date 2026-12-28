import React, { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import CircularProgress from "@mui/material/CircularProgress";
import { errorToast } from "../../components/toast/Toast";
import { ErrorMessageHandle } from "../../utils/textWrap";
import { calculateTotalTestCount } from "../../utils/common";
import { capitalizeAndRemoveUnderscore } from "../../utils/common";

export default function BookingForm({
  packageByLandingPages,
  count,
  bookpackageItem,
}) {
  const router = useRouter();
  const [selectedPackage, setSelectedPackage] = useState(bookpackageItem); //come
  const [appointmentSlots, setAppointmentSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(formatDateUpdated(new Date()));
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [mobile, setMobile] = useState("");
  const [remark, setRemark] = useState("");
  const [emailId, setEmailId] = useState("");
  const [result, setResult] = useState(null);
  const [numberOfPersons, setNumberOfPersons] = useState(1);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [pincodeEntered, setPincodeEntered] = useState(false);
  const [xmlData, setXmlData] = useState("");
  const [selectedOptionalTests, setSelectedOptionalTests] = useState([]);
  const [selectedAppointmentTime, setSelectedAppointmentTime] = useState("");
  const [selectedCourierOption, setSelectedCourierOption] = useState(
    "Hard Copy Reports not required! (No Extra Charges)"
  );
  const [timeError, setTimeError] = useState("");
  const [personDetails, setPersonDetails] = useState([]);
  const [price, setPrice] = useState();
  const [focusedInput, setFocusedInput] = useState(null);
  const [focusedAgeInput, setFocusedAgeInput] = useState(null);
  const [priceWithOptionTest, setPriceWithOptTest] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [enteraddress, setEnteraddress] = useState(false);
  const [mobilevalidation, setMobilevalidation] = useState(false);
  const [selectedPackagevalidation, setSelectedPackagevalidation] =
    useState(false);
  const [pincodeValidation, setPincodeValidation] = useState(false);
  const [selectedDateValidation, setSelectedDateValidation] = useState(false);
  const [token, setToken] = useState("");
  const [displayDiscountData, setDisplayDiscount] = useState(null);
  const [productIdByBen, setProductIdByBen] = useState();
  const [landingPages, setLandingPages] = useState();

  function formatDateUpdated(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero based
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const handlePackageChange = (selectedTitle) => {
    const foundPackage = packageByLandingPages.find(
      (packageItem) => packageItem.title === selectedTitle
    );

    setSelectedPackage(foundPackage);
    setSelectedPackagevalidation(false);
  };

  useEffect(() => {
    const foundPackage = packageByLandingPages.find(
      (packageItem) => packageItem.title === bookpackageItem
    );
    setSelectedPackage(foundPackage);
  }, [bookpackageItem]);

  // Date Picker data
  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setSelectedDateValidation(false);
  };
  const today = new Date();
  const oneWeekFromToday = new Date(today);
  oneWeekFromToday.setDate(today.getDate() + 7);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const minDate = formatDate(today);
  const maxDate = formatDate(oneWeekFromToday);

  // Person data by number
  const getPerPersonDataForSelectedPackage = () => {
    "";
    const selectedPackageTitle = selectedPackage?.title || "";
    const selectedPackageData = packageByLandingPages.find(
      (pkg) =>
        pkg.title.trim().toLowerCase() ===
        selectedPackageTitle.trim().toLowerCase()
    );
    return selectedPackageData?.perPersonData || [];
  };

  const fetchLandingPages = async () => {
    try {
      const response = await axios.get("/api/landingpage/getMainLandingPage");
      if (response.data.success) {
        setLandingPages(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching landing pages:", error);
    }
  };

  useEffect(() => {
    fetchLandingPages();
  }, [])

  useEffect(() => {
    const fetchAppointmentSlots = async () => {
      try {
        setLoadingSlots(true);
        const response = await axios.post("/api/appointmentSlots", {
          pincode,
          date: selectedDate,
          BenCount: numberOfPersons
        });
        setAppointmentSlots(response.data.lSlotDataRes);
        if (response.data.lSlotDataRes == null) {
          setTimeError(response.data.response);
          setSelectedDate("");
        } else {
          setTimeError("");
        }
      } catch (error) {
      } finally {
        setLoadingSlots(false);
      }
    };

    if (selectedDate) {
      fetchAppointmentSlots();
    }
  }, [selectedDate]);
  const handleCheckboxChange = (testId) => {
    const isSelected = selectedOptionalTests.some(
      (test) => test._id === testId._id
    );
    const updatedTests = isSelected
      ? selectedOptionalTests.filter((test) => test._id !== testId._id)
      : [...selectedOptionalTests, testId];

    setSelectedOptionalTests(updatedTests);
  };
  const handleNumberOfPersonsChange = (e) => {

    const inputValue = e.target.value;

    const selectValue = getPerPersonDataForSelectedPackage()
    const selectValueBen = selectValue.find((data) => data.Ben === parseInt(inputValue));
    setProductIdByBen(selectValueBen.productContent)
    setNumberOfPersons(parseInt(inputValue, 10));
    setSelectedDate("")
  };

  const [loading, setLoading] = useState(false); // Loading state

  const handlePincodeCheck = async (pincode) => {
    try {
      setLoading(true); // Set loading to true when the request starts
      const response = await axios.post("/api/pincodeAvailability", {
        pincode,
      });
      setToken(response.data.apiKey);
      setResult(response.data);
    } catch (error) {
    } finally {
      setLoading(false); // Set loading to false when the request completes
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!selectedPackage) {
      setSelectedPackagevalidation(true);
      // Handle missing package, date, or number of persons
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const invalidPersons = personDetails.filter(
      (person) => !person.name || !person.age || !person.gender
    );
    if (invalidPersons.length > 0) {
      // Handle invalid person details
      errorToast("Please fill out all person details");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!mobile) {
      setMobilevalidation(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!address) {
      setEnteraddress(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!pincode) {
      setPincodeValidation(true);
      window.scrollTo({ top: 20, behavior: "smooth" });
      return;
    }
    if (!selectedDate) {
      setSelectedDateValidation(true);
      window.scrollTo({ top: 20, behavior: "smooth" });
      return;
    }
    setIsLoading(true);

    let selectedTestID = [];
    let selectedTestName = [];
    if (selectedOptionalTests) {
      selectedTestID = selectedOptionalTests?.map((item) => (
        item?.testID
      )).filter(testID => testID !== undefined);
      selectedTestName = selectedOptionalTests?.map((item) => (
        item?.test
      )).filter(testID => testID !== undefined);
    }

    // Add optional test id
    if (selectedTestID.length > 0) {
      let existingTests = selectedPackage.packageData.split(',');
      selectedTestID.forEach(testID => {
        existingTests.push(testID);
      });
      selectedPackage.packageData = existingTests.join(',');
    }
    try {
      // Prepare order data
      const orderData = {
        Address: address, // Replace with the actual address
        Pincode: pincode,
        Mobile: mobile, // Replace with the actual mobile number
        Email: emailId, // Replace with the actual email
        OrderBy: router.query.slug ? router.query.slug : landingPages[0].slug, // Replace with the actual order by value
        ApptDate: selectedDate,
        ApptTime: selectedAppointmentTime,
        Rate: price, // Replace with the actual rate
        Margin: selectedPackage.margin, // Replace with the actual margin
        PayType: "postpaid", // Replace with the actual payment type
        Product: selectedPackage?.perPersonData?.length > 0 ? productIdByBen : selectedPackage?.productContent, //selectedPackage.productContent, // Replace with the actual product
        ReportCode: selectedPackage.productCode, // Replacew  ith the actual report code
        PackageName: selectedPackage.title.trim(), // title
        packageN: selectedPackage.packageData.trim(),
        CustomerName: [],
        Age: [],
        Gender: [],
        ReportStatus: selectedCourierOption,
        Price: price,
        Remark: remark,
        BenCount: numberOfPersons,
        BenDataXML: xmlData,
        token: token,
        optionalTestName: selectedTestName
      };
      personDetails.forEach((person) => {
        orderData.CustomerName.push(person.name);
        orderData.Age.push(person.age);
        orderData.Gender.push(person.gender);
      });

      const response = await axios.post("/api/placeOrder", orderData);
      const formatLandingPageName = capitalizeAndRemoveUnderscore(response.data.OrderBy);
      if (response.status == "201") {
        const url = `/thankyou/${response.data._id}`;
        router.push(url);
        await fetch("/api/sms", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone: response.data.Mobile,
            OrderBy: formatLandingPageName,
            Date: response.data.ApptDate,
            OrderId: response.data.Id,
            Time: response.data.ApptTime,
          }),
        });
      } else {
        ErrorMessageHandle(response.data.message);
        setIsLoading(false);
      }
    } catch (error) {
      console.log("err", error);
      // Handle error, show an error message
      errorToast("Something went wrong");
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };
  const isButtonDisabled =
    emailId === "" || personDetails.some((person) => person.name === "");

  const renderPersonDetails = () => {
    useEffect(() => {
      setPersonDetails(
        [...Array(numberOfPersons)].map(() => ({
          name: "",
          age: "",
          gender: "",
        }))
      );
    }, [numberOfPersons]);

    // Update state when any input changes
    const handleInputChange = (index, field, value) => {
      setPersonDetails((prevDetails) => {
        const updatedDetails = [...prevDetails];
        updatedDetails[index][field] = value;
        return updatedDetails;
      });
    };
    const handleInputFocus = (index) => {
      setFocusedInput(index);
    };

    const handleInputBlur = () => {
      setFocusedInput(null);
    };
    const handleInputAgeFocus = (index) => {
      setFocusedAgeInput(index);
    };

    const handleInputAgeBlur = () => {
      setFocusedAgeInput(null);
    };

    // Update xmlData when personDetails changes
    useEffect(() => {
      const newXmlData = `<NewDataSet>${personDetails
        .map(
          (person, index) =>
            `<Ben_details><Name>${person.name}</Name><Age>${person.age
            }</Age><Gender>${person.gender.slice(0, 1)}</Gender></Ben_details>`
        )
        .join("")}</NewDataSet>`;
      setXmlData(newXmlData);
    }, [personDetails]);
    // Log the formatted XML data (you can use this data as needed)

    return personDetails.map((person, index) => (
      <div key={index} className="-mx-3 flex flex-wrap">
        <div className="w-full px-3 ">
          <div className="mb-2">

            <input
              type="text"
              name={`nameOfPerson${index + 1}`}
              id={`nameOfPerson${index + 1}`}
              placeholder={index === 0 ? "Name" : `Name of ${index + 1} Person`}
              value={person.name}
              onChange={(e) => handleInputChange(index, "name", e.target.value)}
              onFocus={() => handleInputFocus(index)}
              onBlur={handleInputBlur}
              className="wtxt w-full   border border-[#e0e0e0]  p-2 text-sm font-medium text-black outline-non focus:border-[#6A64F1] focus:shadow-xl"
            />
            {focusedInput === index && person.name === "" && (
              <p className="text-red-500 text-xs ">
                Please fill out this field.
              </p>
            )}
          </div>
        </div>
        <div className="w-full px-3 sm:w-1/2">
          <div className="mb-2">

            <input
              type="text"
              name={`ageOfPerson${index + 1}`}
              id={`ageOfPerson${index + 1}`}
              placeholder={index === 0 ? "age" : `age of ${index + 1} Person`}
              value={person.age}
              onChange={(e) => handleInputChange(index, "age", e.target.value)}
              onFocus={() => handleInputAgeFocus(index)}
              onBlur={handleInputAgeBlur}
              className="wtxt w-full   border border-[#e0e0e0]  p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md"
            />
            {focusedAgeInput === index && person.age === "" && (
              <div>
                <p className="text-red-500 text-xs ">
                  Please fill out this field.
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="w-full px-3 sm:w-1/2">
          <div className="mb-2">

            <select
              name={`genderOfPerson${index + 1}`}
              id={`genderOfPerson${index + 1}`}
              value={person.gender}
              onChange={(e) =>
                handleInputChange(index, "gender", e.target.value)
              }
              className="wtxt w-full border border-[#e0e0e0]  p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-xl"
            >
              <option>Select Gender</option>
              <option value={"Male"}>Male</option>
              <option value={"Female"}>Female</option>
            </select>
          </div>
        </div>
      </div>
    ));
  };

  useEffect(() => {
    // For Package
    if (selectedPackage?.perPersonData?.length > 0) {
      // Calculate the total price based on selected optional tests
      const optionalTestsPrice = selectedOptionalTests.reduce((total, test) => {
        if (test.mrp) {
          return total + parseFloat(test.mrp);
        }
        return total;
      }, 0);

      const displayDiscount = () => {
        return selectedPackage?.discount ? `${selectedPackage?.discount * numberOfPersons + parseFloat(optionalTestsPrice)}` : null;
      }
      setDisplayDiscount(displayDiscount);
      const data = selectedPackage?.perPersonData?.filter((data) => data.Ben === numberOfPersons)
      const price = data?.length > 0 ? data[0].Price : null;
      const priceWithOptTest = parseFloat(price) + parseFloat(optionalTestsPrice);


      const finalPrice =
        selectedPackage &&
        selectedPackage.perPersonData
          .filter((data) => data.Ben === numberOfPersons)
          .map((okay) =>
            selectedCourierOption ===
              "I want Hard Copy Reports ('\u20B9' + '75' Extra Courier Charges)"
              ? parseFloat(okay.Price) + 75
              : parseFloat(okay.Price)
          )[0] + parseFloat(optionalTestsPrice);

      setPriceWithOptTest(priceWithOptTest);
      setPrice(finalPrice);
    } else {
      // For Test
      const price = selectedPackage ? selectedPackage?.mrp : null;
      const priceWithOptTest = parseFloat(price);


      const finalPrice =
        selectedPackage &&
          selectedCourierOption ===
          "I want Hard Copy Reports ('\u20B9' + '75' Extra Courier Charges)"
          ? parseFloat(price) + 75
          : parseFloat(price);
      setPriceWithOptTest(priceWithOptTest);
      setPrice(finalPrice);
    }
  }, [
    selectedAppointmentTime,
    numberOfPersons,
    selectedCourierOption,
    selectedPackage,
    selectedOptionalTests,
  ]);


  const handleAddressChange = (e) => {
    setAddress(e.target.value);
    setEnteraddress(false);
  };
  const handleMobileChange = (e) => {
    const inputValue = e.target.value;
    const mobileNumber = inputValue.replace(/\D/g, ""); // Remove non-numeric characters
    setMobile(mobileNumber);
    setMobilevalidation(false); // Update the mobile state with the cleaned mobile number
  };
  const handlePincodeChange = async (e) => {
    setPincode(e.target.value);
    setPincodeEntered(e.target.value);
    if (e.target.value && e.target.value.length == 6) {
      await handlePincodeCheck(e.target.value);
    }
    setPincodeValidation(false);
  };

  return (
    <div className="mb-4 md:mb-4 lg:mb-4 md:w-full lg:w-11/12 w-full mx-auto border rounded-md p-6  bg-white  border-black  md:m-4 ">
      <div className="">
        <div className="block mb-4">
          <h1 className="text-black font-pop text-2xl font-medium text-center ">
            Book Your <span className="text-[#2388C9]">Health Checkup</span>{" "}
            Now!
          </h1>

          <p className="text-black font-pop text-sm pt-1 text-center ">
            Choose From Variety Of Packages Made Just For You
          </p>
        </div>
        <form method="POST">
          <div className="flex flex-wrap">
            <div className="w-full">
              <div className="mb-2">
                <select
                  name="fName"
                  id="fName"
                  className={`wtxt w-full border text-sm font-pop relative  border-[#e0e0e0] p-2 font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md ${selectedPackagevalidation === true ? "bg-red-100" : ""
                    }`}
                  onChange={(e) => handlePackageChange(e.target.value)}
                  value={selectedPackage ? selectedPackage.title : null}
                  style={{ fontSize: 14 }}
                >
                  <option
                    className="text-black text-sm  font-medium"
                    disabled
                    selected
                  >
                    Select Package
                  </option>
                  {packageByLandingPages.map((packageItem, i) => (
                    <option
                      key={i}
                      value={packageItem.title}
                      className="text-black text-sm rounded-none font-medium "
                    >
                      {packageItem?.selectedProfiles.length > 0 ? (
                        <div>
                          {packageItem.title} ({calculateTotalTestCount(packageItem)} TESTS)
                        </div>
                      ) : (
                        <div>
                          {packageItem.title}
                        </div>
                      )}

                    </option>
                  ))}
                </select>
              </div>
              {selectedPackage?.perPersonData?.length > 0 ? (
                <div className="mb-2">
                  <select
                    name="noOfPersons"
                    id="noOfPersons"
                    className="wtxt w-full border  border-[#e0e0e0] p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md"
                    onChange={handleNumberOfPersonsChange}
                  >
                    <option disabled selected>
                      Select No Of Persons Or Samples
                    </option>
                    {getPerPersonDataForSelectedPackage()
                      .sort((a, b) => a.Ben - b.Ben)
                      .map((okay, index) => (
                        <option key={index} value={okay.Ben} className=" text-sm">
                          For {okay.Ben === 2 ? "1+1 Offer" : okay.Ben} (Rs.{" "}
                          {okay.Price} )
                        </option>
                      ))}
                  </select>
                </div>
              ) : ""}
            </div>
          </div>

          {renderPersonDetails()}
          <div className="mb-2 ">
            <input
              type="text"
              name="mobile"
              id="mobile"
              placeholder="Mobile No"
              value={mobile || ""}
              onChange={handleMobileChange}
              maxLength={10}
              className={`wtxt w-full border border-[#e0e0e0] p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md ${mobilevalidation === true
                ? "bg-red-100" // Change this to the desired background color class when validation fails
                : ""
                }`}
            />
            {mobile && mobile.length !== 10 ? (
              <p className="text-red-500 text-base">
                Mobile number should be 10 digits
              </p>
            ) : (
              ""
            )}
          </div>
          <div className="mb-2">
            <input
              type="text"
              name="emailId"
              id="emailId"
              placeholder="Email Id"
              value={emailId || ""} // Use empty string if mobile is null
              onChange={(e) => setEmailId(e.target.value)}
              className="wtxt w-full border border-[#e0e0e0]  p-2 text-sm font-medium text-[#6B7280] outline-none focus:border-[#6A64F1] focus:shadow-md"
            />
            {emailId &&
              !/^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/.test(
                emailId
              ) ? (
              <p className="text-red-500 text-base">Invalid email</p>
            ) : (
              ""
            )}
          </div>
          <div className="mb-2 ">
            <textarea
              type="text"
              name="address"
              id="address"
              placeholder="Address (With Landmark)"
              value={address || ""} // Use empty string if mobile is null
              onChange={handleAddressChange}
              className={`wtxt w-full border border-[#e0e0e0] p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md ${enteraddress === true
                ? "bg-red-100" // Change this to the desired background color class when validation fails
                : ""
                }`}
            />
            {enteraddress === true ||
              (address && (address.length < 27 || address.length > 250)) ? (
              <p className="text-red-500 text-sm">
                Order with incomplete/invalid address will be rejected
              </p>
            ) : (
              ""
            )}
          </div>

          <div className="mb-2">

            <input
              type="text"
              name="pincode"
              id="pincode"
              placeholder="Pincode"
              value={pincode || ""}
              maxLength={6}
              pattern="\d{6}"
              onChange={handlePincodeChange}
              className={`wtxt w-full  border border-[#e0e0e0]  p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md ${pincodeValidation === true ? "bg-red-100" : ""
                }`}
            />
            {loading && (
              <span className="text-black text-sm">Confirming Pincode...</span>
            )}
            {result && result.status === "Y" && !loading && (
              <span className="text-green-600 text-sm">
                Yes! We serve this pincode.
              </span>
            )}

            {result && result.status === "N" && !loading && (
              <span className="text-red-600 text-sm">
                Sorry, we do not serve this pincode
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 ">

            <div className="w-full  md:w-full sm:w-1/2">
              <div className="custom-datepicker md:w-full w-full">
                <input
                  type="date"
                  id="appointmentDate"
                  className={`wtxt selection:border w-full cursor-pointer border-[#e0e0e0]  px-2 text-xs font-medium text-[#ffffff] outline-none focus:border-[#6A64F1] focus:shadow-md ${selectedDateValidation === true ? "bg-red-100" : ""
                    }`}
                  value={selectedDate}
                  onChange={handleDateChange}
                  disabled={!pincodeEntered}
                  placeholder="Select date"
                  min={minDate}
                  max={maxDate}
                />
              </div>
            </div>
            <div className="w-full md:w-full sm:w-1/2">
              <div className=" w-full mb-2">
                <select
                  name="appointmentTime"
                  id="appointmentTime"
                  className="wtxt w-full   border border-[#e0e0e0] bg-[#F3F4F6] p-2 text-sm font-medium text-[#A0A0A0] outline-none focus:border-[#6A64F1] focus:shadow-md"
                  disabled={!pincodeEntered}
                  onChange={(e) => setSelectedAppointmentTime(e.target.value)}
                >
                  <option>Select Time </option>
                  {loadingSlots && <option>Loading...</option>}
                  {appointmentSlots &&
                    appointmentSlots.length &&
                    appointmentSlots.map((slot) => (
                      <option key={slot.id} value={slot.slot}>
                        {slot.slot}
                      </option>
                    ))}
                </select>
                <p className=" text-rose-600 "> {timeError}</p>
              </div>
            </div>
          </div>

          <div className="mb-2">
            <select
              name="fName"
              id="fName"
              className="wtxt w-full border border-[#e0e0e0] p-2 text-sm font-medium text-black outline-none focus:border-[#6A64F1] focus:shadow-md overflow-hidden"
              defaultValue={selectedCourierOption}
              onChange={(e) => setSelectedCourierOption(e.target.value)}
            >
              <option
                value={
                  "I want Hard Copy Reports ('\u20B9' + '75' Extra Courier Charges)"
                }
                selected
              >
                I want Hard Copy Reports (&#8377;75 Extra Courier Charges)
              </option>
              <option
                value={"Hard Copy Reports not required! (No Extra Charges)"}
              >
                Hard Copy Reports not required! (No Extra Charges)
              </option>
            </select>
          </div>
          <div className="mb-2">

            <input
              type="text"
              name="remark"
              id="remark"
              placeholder="Remark"
              className="wtxt w-full   border border-[#e0e0e0]   p-2 text-sm font-medium text-[#6B7280] outline-none focus:border-[#6A64F1] focus:shadow-md"
              onChange={(e) => setRemark(e.target.value)}
            />
          </div>
          {selectedPackage?.optionalTests &&
            selectedPackage.optionalTests.length > 0 ? (
            <div className="mb-2">
              <p className=" text-black text-md mb-2 font-semibold">
                Optional Tests
              </p>
              <div className="max-h-36 rounded-md  bg-gray-50 border border-gray-100 overflow-y-auto custom-scrollbar">
                {selectedPackage?.optionalTests &&
                  selectedPackage.optionalTests.length > 0
                  ? selectedPackage?.optionalTests?.map((optionalTest) => (
                    <div
                      className="w-full font-pop  p-1 text-sm font-medium text-[#A0A0A0] outline-none focus:border-[#6A64F1] focus:shadow-md"
                      key={optionalTest._id}
                    >
                      <div className="flex items-center ml-2 mb-2">
                        <input
                          type="checkbox"
                          id={optionalTest._id}
                          name={optionalTest.name}
                          value={optionalTest.mrp}
                          className="mr-2"
                          onChange={() => handleCheckboxChange(optionalTest)}
                        />
                        <label
                          htmlFor={optionalTest._id}
                          className="text-black text-sm font-medium"
                        >
                          {optionalTest.test} - {optionalTest.mrp}
                        </label>
                      </div>
                    </div>
                  ))
                  : ""}
              </div>
            </div>
          ) : (
            ""
          )}

          {/* Payment Details */}
          {selectedAppointmentTime && (
            <div className=" md:w-full mt-5">
              <h2 className="text-base text-center uppercase overflow-x-auto text-[#2388C9] font-bold mb-2">
                Payment Detail
              </h2>
              <div className="block w-full rounded-lg overflow-x-auto">
                <table className=" md:w-full border-collapse border  border-[#e0e0e0]">
                  <thead className="bg-[#2388C9]">
                    <tr>
                      <th className="border border-[#e0e0e0] text-base py-2 px-4">
                        Test
                      </th>
                      <th className="border border-[#e0e0e0] text-base py-2 px-4">
                        Person
                      </th>
                      <th className="border border-[#e0e0e0] text-base py-2 px-4">
                        Price
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* For Package */}
                    {selectedPackage?.perPersonData?.length > 0 ? (
                      <>
                        {selectedPackage &&
                          selectedPackage?.perPersonData
                            .filter((data) => data.Ben === numberOfPersons)
                            .map((okay, index) => (
                              <tr key={index} className="hover:bg-gray-200">
                                <td className="border border-[#e0e0e0] text-sm uppercase text-black py-2 px-4">
                                  {selectedPackage.title}{" "}
                                  {selectedOptionalTests &&
                                    selectedOptionalTests.map((item) => (
                                      <div key={item.id}>{item.test}</div>
                                    ))}
                                </td>
                                <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4">
                                  {numberOfPersons}
                                </td>
                                <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4">
                                  &#8377; {priceWithOptionTest}
                                </td>
                              </tr>
                            ))
                        }
                      </>
                    ) : (
                      // For Test
                      <>
                        {selectedPackage &&
                          <tr className="hover:bg-gray-200">
                            <td className="border border-[#e0e0e0] text-sm uppercase text-black py-2 px-4">
                              {selectedPackage.title}{" "}
                            </td>
                            <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4">
                              {numberOfPersons}
                            </td>
                            <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4">
                              &#8377; {priceWithOptionTest}
                            </td>
                          </tr>
                        }
                      </>
                    )
                    }

                    <tr className="hover:bg-gray-200">
                      <td className="border border-[#e0e0e0] text-sm text-black py-2 px-4">
                        Collection Price
                      </td>
                      <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4"></td>
                      <td className="border border-[#e0e0e0] text-sm py-2 text-black px-4">
                        Free
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-200">
                      <td className="border border-[#e0e0e0] text-sm text-black py-2 px-4">
                        Courier Charges (Hard Copy)
                      </td>
                      <td className="border border-[#e0e0e0] py-2 text-black px-4"></td>
                      <td className="border border-[#e0e0e0] py-2 text-sm text-black px-4">
                        {selectedCourierOption ===
                          "I want Hard Copy Reports ('\u20B9' + '75' Extra Courier Charges)"
                          ? "\u20B9" + "75"
                          : "Not Required"}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-200">
                      <td className="border border-[#e0e0e0] text-sm  text-black py-2 px-4">
                        Payable Amount
                      </td>
                      <td className="border border-[#e0e0e0] py-2 text-sm text-black px-4"></td>
                      <td className="border border-[#e0e0e0] py-2 text-sm text-black px-4">
                        <label className=" line-through text-base my-auto text-red-600">
                          {displayDiscountData ? <>&#8377; {displayDiscountData}</> : null}</label> &#8377;{price}
                      </td>
                    </tr>

                    {/* Add more rows as needed */}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="mb-2 mt-6 flex gap-4">
            <label className=" flex text-sm my-auto font-bold text-[#07074D]">
              Payment Mode*
            </label>
            <div className="flex items-center space-x-6">

              <div className="flex items-center">
                <input
                  type="radio"
                  name="radio1"
                  id="radioButton2"
                  className="h-5 w-5"
                  checked
                />
                <label
                  htmlFor="radioButton2"
                  className="pl-3 text-sm font-medium text-[#07074D]"
                >
                  Pay Later
                </label>
              </div>
            </div>
          </div>
          <div>
            <button
              className={`hover:shadow-form relative    bg-[#2388C9] w-full h-8 text-center text-base font-semibold text-white outline-none ${isButtonDisabled ? "disabled" : ""
                }`}
              onClick={handleSubmitOrder}
            >
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <CircularProgress color="inherit" size={20} />
                </div>
              ) : (
                "Submit"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
