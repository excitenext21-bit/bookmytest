import React, { useState, useEffect, useContext } from "react";
import { Flex } from "../styles/flex";
import { TrashIcon } from "../icons/accounts/trash-icon";
import axios from "axios";
import { useRouter } from "next/router";
import slugify from "slugify";
import CreatePackageByLandingPage from "./CreatePackageByLandingPage";
import { DataContext } from "../../store/GlobalState";
import { successToast, errorToast } from "../../components/toast/Toast";
import { Chip, Spinner } from "@material-tailwind/react";
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';

export default function CreateLandingPage() {
  const [openModal, setOpenModal] = useState(false);
  const [tests, setTests] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState("");
  const [packages, setPackages] = useState([]);
  const [header, setHeader] = useState("");
  const [desc, setDesc] = useState("");
  const [whatsappMsg, setWhatsappMsg] = useState("");
  const [headerValid, setHeaderValid] = useState(false);
  const [landingPage, setLandingPage] = useState("");
  const [mrp, setMrp] = useState("");
  const [discount, setDiscount] = useState("");
  const [selectedTests, setSelectedTests] = useState([]);
  const [profilesByLandingPage, setProfilesByLandingPage] = useState([]);
  const [selectedProfiles, setSelectedProfiles] = useState([]);
  const [selectedPackageTitle, setSelectedPackageTitle] = useState("");
  const [submittedPackages, setSubmittedPackages] = useState([]);
  const [title, setTitle] = useState("");
  const [mobileNum, setMobileNum] = useState();
  const [titleValid, setTitleValid] = useState(false);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [backgroundMediaFile, setBackgroundMediaFile] = useState(null);
  const [logoMediaFile, setLogoMediaFile] = useState(null);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [testimonialAuthor, setTestimonialAuthor] = useState("");
  const [productCode, setProductCode] = useState("");
  const [page, setPage] = useState("");
  const [margin, setMargin] = useState("");
  const [packageData, setPackage] = useState("");
  const [productContent, setProductContent] = useState("");
  const [testimonialContent, setTestimonialContent] = useState("");
  const [optionalTestsContent, setOptionalTestsContent] = useState("");
  const [packageById, setPackageById] = useState("");
  const [enbleName, setEnableName] = useState(false);
  const [perPersonErrorMessage, setPerPersonErrorMessage] = useState("");
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [createLandingPageSpinner, setCreateLandingPageSpinner] =
    useState(false);
  const [createButtonenable, setCreateButtonenable] = useState(true);
  const [bgImageValidation, setBgImageValidation] = useState(false);
  const [logoImageValidation, setLogoImageValidation] = useState(false);
  const [contactMobileNum, setContactMobileNum] = useState()
  const [expandedProfiles, setExpandedProfiles] = useState([]);
  const [filteredSelectedPackage, setFilteredSelectedPackage] = useState("");
  const router = useRouter();
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [value, setValue] = useState(0);
  const [Profile, setProfile] = useState([]);

  // Function to add a new FAQ
  const addNewFaq = () => {
    const newFaq = {
      question: faqQuestion,
      answer: faqAnswer,
    };
    setFaqs([...faqs, newFaq]);

    // Clear the input fields
    setFaqQuestion("");
    setFaqAnswer("");
  };

  const clearHeader = () => {
    setHeader("");
  };

  const clearFaq = () => {
    setFaqQuestion("");
    setFaqAnswer("");
  };

  const clearTestimonial = () => {
    setTestimonialAuthor("");
    setTestimonialContent("");
  };

  const handleNameCheck = async () => {
    try {
      const resp = await axios.post("/api/landingpage/findLandingPageName", {
        title,
      });
      if (resp.data.success) {
        errorToast(resp.data.message);
        setEnableName(false);
      } else if (resp.data.data == "data") {
        setEnableName(false);
      } else {
        setEnableName(true);
      }
    } catch (error) {
      console.error("Error creating landing page:", error);
    }
  };

  useEffect(() => {
    setTab();
    const timer = setTimeout(() => {
      handleNameCheck();
    }, 1000);

    return () => clearTimeout(timer);
  }, [title]);

  const setTab = () => {
    setValue(0);
  }

  const handleSubmit = async () => {
    setCreateLandingPageSpinner(true);
    // Check if all validations are true
    if (!title || !header || !landingPage || !whatsappMsg || !mobileNum || !contactMobileNum) {
      console.log("Form is not valid. Please fill in all fields.");
      return;
    }

    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      // Upload background media to Cloudinary if a file is selected
      let backgroundMedia = {};
      if (backgroundMediaFile) {
        backgroundMedia = await uploadToCloudinary(
          backgroundMediaFile,
          "background"
        );
      }

      // Upload logo media to Cloudinary if a file is selected
      let logoMedia = {};
      if (logoMediaFile) {
        logoMedia = await uploadToCloudinary(logoMediaFile, "logo");
      }

      const response = await axios.post("/api/landingpage/createLandingPage", {
        title,
        header,
        faqs,
        testimonials,
        media: [backgroundMedia, logoMedia],
        slug: landingPage,
        userId: auth.user.userId,
        userName: auth.user.userName,
        contactMobile: contactMobileNum,
        mobileNumber: mobileNum,
        description: desc,
        whatsappMessage: whatsappMsg,
      });

      if (response.data.status == 400) {
        errorToast(response.data.message);
        return;
      }
      if (response.data.success === true) {
        successToast("Landing Page Created");
        router.push("/AllLandingPages");
      }
      else {
        errorToast("Failed to create landing page");
      }
      setTitle("");
      setMobileNum(0);
      setContactMobileNum(0);
      setHeader("");
      setDesc("");
      setWhatsappMsg("");
      setFaqs([]);
      setTestimonials([]);
      setBackgroundMediaFile(null);
      setLogoMediaFile(null);
      setLandingPage("");
    } catch (error) {
      setCreateLandingPageSpinner(false);
      errorToast("Error creating landing page");
      console.error("Error creating landing page:", error);
    } finally {
      setCreateLandingPageSpinner(false);
    }
  };

  const uploadToCloudinary = async (file, type) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "ml_default");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/dqcvssmit/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload to Cloudinary");
      }

      const data = await response.json();
      return { publicId: data.public_id, url: data.secure_url };
    } catch (error) {
      console.error("Error uploading to Cloudinary:", error);
      throw error;
    }
  };

  const [perPersonData, setPerPersonData] = useState([]);
  const [selectedBen, setSelectedBen] = useState(1);
  const [price, setPrice] = useState("");
  const [perpersonProduct, setPerpersonProduct] = useState();

  const handleBenChange = (event) => {
    const selectedBen = parseInt(event.target.value, 10);
    setSelectedBen(selectedBen);
    setMargin("");
    setProductContent("")

  };

  const handlePriceChange = (event) => {
    const priceValue = event.target.value;
    setPrice(priceValue);
  };

  const fetchperpersonData = async () => {
    try {
      const response = await axios.get("/api/package/checkPerspersonProductId");
      if (response.data.success) {
        setPerpersonProduct(response?.data?.data?.offer);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  };

  useEffect(() => {
    fetchperpersonData()
  }, []);

  const handleAdd = () => {
    const personData = perpersonProduct.some(product => product.code === productContent);
    if (!personData) {
      errorToast("Invalid code");
      return;
    }
    const existingIndex = perPersonData.findIndex(
      (data) => data.Ben === selectedBen
    );
    let data = mrp * selectedBen - margin;
    if (existingIndex !== -1) {
      // Update existing entry
      const updatedData = [...perPersonData];
      updatedData[existingIndex] = { Ben: selectedBen, Price: data, productContent: productContent, margin: margin };
      setPerPersonData(updatedData);
    } else {
      // Add new entry
      setPerPersonData([...perPersonData, { Ben: selectedBen, Price: data, productContent: productContent, margin: margin }]);
    }
    setPerPersonErrorMessage("");
    setProductContent("")
    setDisableSubmitButton(false);
    setMargin("");
    setSelectedBen(1);
    setPrice("");
  };

  const handleDeleteBen = (index) => {
    const updatedData = [...perPersonData];
    updatedData.splice(index, 1);
    setPerPersonData(updatedData);
  };

  // Function to add a new Testimonial
  const addNewTestimonial = () => {
    const newTestimonial = {
      author: testimonialAuthor,
      content: testimonialContent,
    };
    setTestimonials([...testimonials, newTestimonial]);

    // Clear the input fields
    setTestimonialAuthor("");
    setTestimonialContent("");
  };

  const toggleProfile = (profileId) => {
    if (expandedProfiles.includes(profileId)) {
      setExpandedProfiles(expandedProfiles.filter((id) => id !== profileId));
    } else {
      setExpandedProfiles([...expandedProfiles, profileId]);
    }
  };

  useEffect(() => {
    // Generate the slug from the title and set it in the state
    const generatedSlug = slugify(title, { lower: true });
    setLandingPage(generatedSlug);
  }, [title]); // Run this effect whenever the 'title' state changes

  const fetchTests = async () => {
    try {
      const response = await axios.get("/api/getAllTestPresentTestId");
      if (response.data.success) {
        setTests(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  };

  const fetchProfile = async () => {
    try {

      const response = await axios.get("/api/profile/getAllProfileIdProfile");
      if (response.data.success) {
        setProfile(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  }

  useEffect(() => {

    const fetchPackages = async () => {
      try {
        const response = await axios.get("/api/getPackages");
        if (response.data.success) {
          setPackages(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching packages:", error);
      }
    };
    // Fetch tests, profile and package
    fetchTests();
    fetchProfile();
    fetchPackages();
  }, []);

  const fetchPackageById = async (selectedPackage) => {
    try {
      const response = await axios.get(`/api/package/${selectedPackage}`);
      if (response.data.success) {
        setPackageById(response.data.data);
        const allTests = response.data.data.tests
          .map((item) => item._id)
          .flat(1);
        setSelectedProfiles(response.data.data.profiles);
        setSelectedTests(allTests);
        const price = response.data.data.defaultMrp;
        setMrp(price);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  const handleTestSelection = (testId) => {
    setSelectedTests((prevSelectedTests) => {
      if (prevSelectedTests.includes(testId)) {
        // If it's already selected, remove it
        return prevSelectedTests.filter((id) => id !== testId);
      } else {
        // If it's not selected, add it
        return [...prevSelectedTests, testId];
      }
    });
  };

  const closeModal = () => {
    setSelectedPackage(null);
    setSelectedProfiles([]);
    setSelectedTests([]);
    setPerPersonData([]);
    setOptionalTests("");
    setOpenModal(false);
    setDisableSubmitButton(false);
    setValue(0);
    setSelectedPackage(null)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [otherTests, setOtherTests] = useState([]);
  const [optionalTests, setOptionalTests] = useState([]);

  const handleCheckboxChange = (testId) => {
    // Check if the testId is already in the otherTests array
    if (otherTests.includes(testId)) {
      // If it is, remove it
      setOtherTests(otherTests.filter((id) => id !== testId));
    } else {
      // If it's not, add it to the array
      setOtherTests([...otherTests, testId]);
    }
  };

  const handleCheckboxChangeOption = (testId) => {
    setOptionalTests((prevOptionalTests) => {
      if (prevOptionalTests.includes(testId)) {
        // If the test is already selected, remove it
        return prevOptionalTests.filter((id) => id !== testId);
      } else {
        // If the test is not selected, add it
        return [...prevOptionalTests, testId];
      }
    });
  };

  const submitModal = async () => {
    setDisableSubmitButton(true);
    if (perPersonData.length) {
      try {
        // Step 1: Submit profile
        const profileResponse = await axios.post(
          "/api/profile/profileByLandingPage",
          {
            profileRef: selectedProfiles,
            selectedTests,
          }
        );
        if (profileResponse.status === 201) {
          // Successfully created profile, update state
          setProfilesByLandingPage((prevProfiles) => [
            ...prevProfiles,
            profileResponse.data.data,
          ]);
          const profileId = profileResponse.data.data._id;

          // Step 2: Submit package
          const packageResponse = await axios.post(
            "/api/package/packageByLandingPage",
            {
              packageRef: selectedPackage,
              landingPage,
              profilesByLandingPage: [
                ...profilesByLandingPage,
                profileResponse.data.data,
              ],
              otherTests,
              optionalTests,
              mrp,
              discount,
              productCode,
              productContent,
              optionalTestsContent,
              perPersonData,
              margin,
              packageData,
              page
            }
          );

          if (packageResponse.status !== 201) {
            await axios.delete(
              `/api/deleteProfileByLandingPage?id=${profileId}`
            );
          }
          if (packageResponse.data.status == 422) {
            errorToast(packageResponse.data.message);
            setDisableSubmitButton(false);
            return;
          }

          if (packageResponse.status === 201) {
            successToast(" Created!");
            setSubmittedPackages((prevSubmittedPackages) => [
              ...prevSubmittedPackages,
              selectedPackage,
            ]);
            // setEnableName(false);
            setValue(0)
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setOpenModal(false);
            setCreateButtonenable(false);
          } else {
            // alert("Failed to create PackageByLandingPage");
            console.error("Failed to create PackageByLandingPage");
          }
          setOpenModal(false);
          setProfilesByLandingPage([]);
          setPerPersonData([]);
          setSelectedPackage(null);
          setSelectedTests([]);
          setMrp("");
          setDiscount("");
          setMargin("");
          setPackage("");
          setProductCode("");
          setPage("");
          setProductContent("");
          setOptionalTests("");
          setPerPersonErrorMessage("");
          setDisableSubmitButton(false);
        } else {
          console.error("Failed to create ProfileByLandingPage");
        }
      } catch (error) {
        console.error("Error submitting modal:", error);
        // Handle errors if needed
      } finally {
        setDisableSubmitButton(false);
      }
    } else {
      setPerPersonErrorMessage("Enter per person price details...");
    }
  };

  // save product for test
  const submitModalForTest = async (test) => {
    if (submittedPackages.includes(test._id)) {
      return;
    }
    try {
      const packageResponse = await axios.post(
        "/api/package/packageByLandingPage",
        {
          landingPage,
          mrp: test.mrp,
          productCode: '900484418',
          productContent: test.testID,
          packageData: test.test,
          selectedTest: test._id,
        }
      );
      if (packageResponse.status == 201) {
        if (!submittedPackages.includes(test._id)) {
          submittedPackages.push(test._id);
          setCreateButtonenable(false)
        }
        setTests(prevTests => prevTests.map(prevTest =>
          prevTest._id === test._id ? { ...prevTest, submitted: true } : prevTest
        ));
      } else {
        errorToast("Test package not selected")
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }

  // save product for profile
  const submitModalForProfile = async (profile) => {
    if (submittedPackages.includes(profile._id)) {
      return;
    }
    try {
      // Step 1: Submit profile
      const profileResponse = await axios.post(
        "/api/profile/profileByLandingPage",
        {
          profileRef: profile._id,
        }
      );
      if (profileResponse.status === 201) {
        // Successfully created profile, update state
        setProfilesByLandingPage((prevProfiles) => [
          ...prevProfiles,
          profileResponse.data.data,
        ]);
        // const profileId = profileResponse.data.data._id;

        const packageResponse = await axios.post(
          "/api/package/packageByLandingPage",
          {
            landingPage,
            mrp: profile.Profilemrp,
            productCode: '900484418',
            productContent: profile.profileId,
            packageData: profile.name,
            profilesByLandingPage: [
              ...profilesByLandingPage,
              profileResponse.data.data,
            ],
          }
        );
        if (packageResponse.status == 201) {
          if (!submittedPackages.includes(profile._id)) {
            submittedPackages.push(profile._id);
            setCreateButtonenable(false)
          }
          setProfile(prevTests => prevTests.map(prevTest =>
            prevTest._id === profile._id ? { ...prevTest, submitted: true } : prevTest
          ));
        } else {
          errorToast("Test package not selected")
        }
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }

  // Function to handle checkbox selection
  const handleProfileSelection = (profileId) => {
    setSelectedProfiles((prevSelectedProfiles) => {
      if (prevSelectedProfiles.includes(profileId)) {
        // If it's already selected, remove it
        return prevSelectedProfiles.filter((id) => id !== profileId);
      } else {
        // If it's not selected, add it
        return [...prevSelectedProfiles, profileId];
      }
    });
  };

  const handleTitleChange = (e) => {
    const value = e.target.value;
    const trimmedValue = value.replace(/\s+/g, '-');
    setTitle(trimmedValue);
    setTitleValid(trimmedValue.trim() !== "");
  };

  const handleHeaderChange = (e) => {
    const value = e.target.value;
    setHeader(value);
    setHeaderValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  const handleDescChange = (e) => {
    const descValue = e.target.value;
    setDesc(descValue);
  };

  const handleWhatsappMsg = (e) => {
    const whatsappMsgVal = e.target.value;
    setWhatsappMsg(whatsappMsgVal);
  };

  // Handle mobile number change
  const handleNumberChange = (e) => {
    const value = e.target.value;
    setMobileNum(value);
  };

  const handleContactMobileNum = (e) => {
    const contactnumvalue = e.target.value;
    setContactMobileNum(contactnumvalue);
  };

  //delete FAQ
  const handleDeleteFaq = (index) => {
    const updatedFaqs = [...faqs];
    updatedFaqs.splice(index, 1);
    setFaqs(updatedFaqs);
  };
  // delete testimonial
  const handleDeleteTestimonial = (index) => {
    const updatedTestimonial = [...testimonials];
    updatedTestimonial.splice(index, 1);
    setTestimonials(updatedTestimonial);
  };

  const handleCancelClick = () => {
    // Navigate to /AllPackages
    router.push("/AllLandingPages");
  };

  function handleFileInputChange(e) {
    const file = e.target.files[0];

    // Check if a file is selected
    if (!file) {
      console.log("No file selected.");
      return;
    }

    // Validate file size
    // Create an image element to get the dimensions
    const img = new Image();
    img.onload = function () {
      if (img.width < 1200 || img.height < 800) {
        setBgImageValidation(true);
        setBackgroundMediaFile(null);
        return;
      } else {
        setBgImageValidation(false);
        // If all validation passes, set the selected file as the background image
        setBackgroundMediaFile(file);
      }
    };

    // Set the source of the image element to the selected file
    img.src = URL.createObjectURL(file);
  }

  function handleLogoFileInputChange(e) {
    const file = e.target.files[0];

    // Check if a file is selected
    if (!file) {
      console.log("No file selected.");
      return;
    }
    // Validate file size
    // Create an image element to get the dimensions
    const img = new Image();
    img.onload = function () {
      if (img.width < 250) {
        setLogoImageValidation(true);
        setLogoMediaFile("");
        return;
      } else {
        setLogoImageValidation(false);
        setLogoMediaFile(file);
      }
    };

    // Set the source of the image element to the selected file
    img.src = URL.createObjectURL(file);
  }


  //package select search
  const filteredPackage = packages.filter((packagez) =>
    packagez.title.toLowerCase().includes(filteredSelectedPackage.toLowerCase())
  );


  const filteredTests = tests.filter((test) =>
    test.test.toLowerCase().includes(filteredSelectedPackage.toLowerCase())
  );

  const filteredProfile = Profile.filter((Prof) =>
    Prof.name.toLowerCase().includes(filteredSelectedPackage.toLowerCase())
  );


  const handleChipClick = (packageId) => {
    setSelectedPackage(packageId);
    setSelectedPackage(packageId);
    fetchPackageById(packageId);

    // Find the selected package by packageId and set its title
    const selectedPackage = packages.find((pkg) => pkg._id === packageId);
    if (selectedPackage) {
      setSelectedPackageTitle(selectedPackage.title);
      // setNowPackage(selectedPackage);
    }
    setSelectedPackage(packageId);
    setValue(1); // Switch to the second tab when a chip is clicked
  };
  return (
    <Flex
      css={{
        mt: "$5",
        px: "$6",
        "@sm": {
          mt: "$10",
          px: "$16",
        },
      }}
      justify={"center"}
      direction={"column"}
    >
      <Flex
        css={{ gap: "$8" }}
        align={"center"}
        justify={"between"}
        wrap={"wrap"}
      >
        <Flex
          css={{
            gap: "$6",
            flexWrap: "wrap",
            "@sm": { flexWrap: "nowrap" },
          }}
          align={"center"}
        ></Flex>
      </Flex>
      <div className="w-full flex ">
        <div className="mt-8 bg-white  w-full shadow-[0_5px_25px_-18px_rgba(0,0,0,0.3)] shadow-black rounded-xl ">
          <h3 className="md:text-2xl rounded-sm  text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2">
            Create Landing Page
          </h3>
          <div className="p-5">
            <h1 className="p-2 text-black font-bold ">
              Landing Page Name <span className=" text-red-500">*</span>
            </h1>
            <input
              required
              type="text"
              label="Landing Page Name"
              name="testName"
              placeholder="Enter Landing Page Name"
              value={title}
              onChange={handleTitleChange}
              onBlur={handleNameCheck}
              className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${!titleValid ? "border-red-500" : ""
                }`}
            />
            <div className="grid grid-cols-1 gap-4 mt-1">
              <div className="flex md:justify-between">
                <h2 className=" font-bold px-5 pt-5 mt-4">
                  Select Products <span className=" text-red-500">*</span>
                  {!enbleName ? (
                    <p className="text-md inline ml-4 text-red-400">
                      (Enter landing page name to view the products)
                    </p>
                  ) : packages.length === 0 ? (
                    <p className="text-md inline ml-4 text-red-400">
                      (No Package found)
                    </p>
                  ) : null}
                </h2>
                <div className="relative mt-6 flex w-56 items-center">
                  <input
                    className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="username"
                    type="text"
                    placeholder={"Search Products"}
                    readOnly={!enbleName || value === 1}
                    value={filteredSelectedPackage}
                    onChange={(e) => setFilteredSelectedPackage(e.target.value)}
                  />
                  {filteredSelectedPackage ? null : (
                    <div className="absolute md:block hidden right-4 pr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 512 512">
                        <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
              {enbleName &&
                <Box sx={{ width: '100%' }}>
                  <Tabs value={value} aria-label="basic tabs example">
                    <Tab label="Select Products" />
                    {selectedPackage ? <Tab label="Package" /> : ""}
                  </Tabs>
                  {value === 0 && (
                    <Box sx={{ p: 3 }}>
                      <div className="max-h-80 bg-[#f7f7f7] mx-2 rounded-lg overflow-y-auto custom-scrollbar">
                        <p className=" text-lg mt-2 flex justify-center">Select Package</p>
                        {enbleName && filteredPackage && (
                          filteredPackage.length > 0 ? (
                            filteredPackage.map((packagez) => (
                              <div className="p-1 mx-1" key={packagez._id}>
                                <div className={`flex rounded-lg w-full p-2 cursor-pointer`}>

                                  <Chip
                                    value={packagez.title}
                                    className={`bg-[#bbd7d8] h-10 text-black w-full ${submittedPackages.includes(packagez._id) ? "bg-[#11b859] text-white cursor-not-allowed" : ""}`}
                                    onClick={submittedPackages.includes(packagez._id) ? null : () => enbleName && handleChipClick(packagez._id)}
                                  />
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 text-center">
                              <Chip
                                value="No data found"
                                className="bg-[#bbd7d8] h-10 text-black w-full"
                              />
                            </div>
                          )
                        )}
                        {enbleName && (
                          <p className=" text-lg flex justify-center">Select Test</p>
                        )}
                        {enbleName && filteredTests && (
                          filteredTests.length > 0 ? (

                            filteredTests.map((test) => (
                              <div className="p-1 mx-1" key={test._id}>
                                <div
                                  className={`flex rounded-lg  w-full p-2 cursor-pointer
                          }`}
                                >
                                  <Chip
                                    value={test.test}
                                    className={`bg-[#bbd7d8] h-10 text-black w-full ${submittedPackages.includes(test._id) ? "bg-[#11b859] text-white cursor-notallowed " : ""}`}
                                    onClick={() => enbleName && submitModalForTest(test)}
                                    disabled={submittedPackages.includes(test._id)}
                                  />
                                </div>
                              </div>
                            ))
                          ) :
                            <div className="p-3 text-center">
                              <Chip
                                value="No data found"
                                className="bg-[#bbd7d8] h-10 text-black w-full"
                              />
                            </div>)}
                        {enbleName && (
                          <p className=" text-lg flex justify-center">Select Profile</p>
                        )}
                        {enbleName && filteredProfile && (
                          filteredProfile.length > 0 ? (

                            filteredProfile.map((prof) => (
                              <div className="p-3" key={prof._id}>
                                <div
                                  className={`flex rounded-lg  w-full p-2 cursor-pointer
                          }`}
                                >
                                  <Chip
                                    value={prof.name}
                                    className={`bg-[#bbd7d8] h-10 text-black w-full ${submittedPackages.includes(prof._id) ? "bg-[#11b859] text-white cursor-notallowed " : ""}`}
                                    onClick={() => enbleName && submitModalForProfile(prof)}
                                    disabled={submittedPackages.includes(prof._id)}
                                  />
                                </div>
                              </div>
                            ))
                          ) : <div className="p-3 text-center">
                            <Chip
                              value="No data found"
                              className="bg-[#bbd7d8] h-10 text-black w-full"
                            />
                          </div>)
                        }
                      </div>
                    </Box>
                  )}
                  {value === 1 && (
                    <Box sx={{ p: 3 }}>
                      {selectedPackage && (
                        <CreatePackageByLandingPage
                          packagez={selectedPackage}
                          closeModal={closeModal}
                          disableSubmitButton={disableSubmitButton}
                          submitModal={submitModal}
                          selectedPackageTitle={selectedPackageTitle}
                          expandedProfiles={expandedProfiles}
                          toggleProfile={toggleProfile}
                          selectedProfiles={selectedProfiles}
                          handleProfileSelection={handleProfileSelection}
                          selectedTests={selectedTests}
                          handleTestSelection={handleTestSelection}
                          tests={tests}
                          mrp={mrp}
                          otherTests={otherTests}
                          optionalTests={optionalTests}
                          setOptionalTests={setOptionalTests}
                          handleCheckboxChangeOption={
                            handleCheckboxChangeOption
                          }
                          handleCheckboxChange={handleCheckboxChange}
                          setMrp={setMrp}
                          discount={discount}
                          setDiscount={setDiscount}
                          productCode={productCode}
                          productContent={productContent}
                          optionalTestsContent={optionalTestsContent}
                          setProductCode={setProductCode}
                          page={page}
                          setPage={setPage}
                          setProductContent={setProductContent}
                          setOptionalTestsContent={setOptionalTestsContent}
                          price={price}
                          handleBenChange={handleBenChange}
                          selectedBen={selectedBen}
                          handlePriceChange={handlePriceChange}
                          handleAdd={handleAdd}
                          perPersonData={perPersonData}
                          handleDeleteBen={handleDeleteBen}
                          perPersonErrorMessage={perPersonErrorMessage}
                          margin={margin}
                          setMargin={setMargin}
                          packageData={packageData}
                          setPackage={setPackage}
                          setPerPersonData={setPerPersonData}
                        />
                      )}
                    </Box>
                  )}
                </Box>
              }
              <div className="mt-2  max-h-56  rounded-lg ">
                {/* First enter landing page name then appeard products */}
                <h2 className=" font-bold p-5 mt-4">
                  Header <span className=" text-red-500">*</span>
                </h2>
                <div className="bg-[#F7F7F7] p-5 mx-2">
                  <input
                    required
                    type="text"
                    label="Header"
                    name="price"
                    placeholder="Enter Header"
                    value={header}
                    onChange={handleHeaderChange}
                    className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${!headerValid ? "border-red-500" : ""
                      }`}
                  />
                  <div className="flex mt-2 px-3 space-x-2 cursor-pointer">
                    <TrashIcon onClick={clearHeader} />
                    <h1
                      className="text-red-500 text-sm font-medium"
                      onClick={clearHeader}
                    >
                      Clear
                    </h1>
                  </div>
                </div>
              </div>

              {/* header description */}
              <div className=" grid md:grid-cols-2 grid-cols-1">
                <div>
                  <h2 className="p-2 text-sm font-bold mt-4 text-black  ">
                    Header Description
                  </h2>
                  <div className="  mx-2">
                    <input
                      type="text"
                      label="Header description"
                      name="headerDesc"
                      placeholder="Enter header description"
                      value={desc}
                      onChange={handleDescChange}
                      className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                    />

                  </div>
                </div>

                {/* Number */}
                <div className="mt-4  max-h-56  rounded-lg ">
                  <h2 className="p-2 text-sm text-black font-bold "> Contact Mobile Number <span className=" text-red-500">*</span></h2>
                  <div className="  mx-2">
                    <input
                      type="text"
                      label="mobile number"
                      name="contactMobile"
                      placeholder="Enter mobile number"
                      value={contactMobileNum}
                      onChange={handleContactMobileNum}
                      className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${!contactMobileNum ? "border-red-500" : ""}`}
                    />
                  </div>
                </div>
              </div>
              {/* whatsapp message */}
              <div className=" grid md:grid-cols-2 grid-cols-1">
                <div>
                  <h2 className="p-2 text-black text-sm font-bold ">
                    Whatsapp Message <span className=" text-red-500">*</span>
                  </h2>
                  <div className="mx-2">
                    <input
                      type="text"
                      label="whatsapp message"
                      name="whatsappMsg"
                      placeholder="Enter whstaspp message"
                      value={whatsappMsg}
                      onChange={handleWhatsappMsg}
                      className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline  ${!whatsappMsg ? "border-red-500" : ""}`}
                    />
                  </div>
                </div>
                <div className="  max-h-56  rounded-lg ">
                  <h2 className="p-2 text-sm text-black font-bold ">Whatsapp Number <span className=" text-red-500">*</span></h2>
                  <div className="  mx-2">
                    <input
                      type="text"
                      label="mobile number"
                      name="mobileNumber"
                      placeholder="Enter mobile number"
                      value={mobileNum}
                      onChange={handleNumberChange}
                      className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${!mobileNum ? "border-red-500" : ""}`}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-9">
              <h2 className="font-bold text-sm px-5"> FAQs</h2>
              <p className="text-[#1B5B83] block text-sm px-5 font-bold">
                {" "}
                Don't want FAQ? (Leave it Blank)
              </p>
              <div className="bg-[#f7f7f7] mt-4 mx-2  p-3">
                <input
                  type="text"
                  placeholder="Question"
                  value={faqQuestion}
                  className={`w-full appearance-none border mt-4 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Answer"
                  value={faqAnswer}
                  className={`w-full mt-4 appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline `}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                />
                <div className="faq-container max-h-60 overflow-y-auto custom-scrollbar">
                  <ul>
                    {faqs.map((faq, index) => (
                      <li key={index}>
                        <strong>Question:</strong> {faq.question}
                        <br />
                        <strong>Answer:</strong> {faq.answer}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="18"
                          width="16"
                          viewBox="0 0 448 512"
                          onClick={() => handleDeleteFaq(index)}
                          style={{ cursor: "pointer" }}
                        >
                          <path
                            fill="#f10909"
                            d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"
                          />
                        </svg>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="justify-between flex">
                  <div className="flex p-5 cursor-pointer space-x-2 mt-4">
                    <TrashIcon onClick={clearFaq} />
                    <h1
                      className="text-red-500   text-sm font-medium "
                      onClick={clearFaq}
                    >
                      {" "}
                      Clear
                    </h1>
                  </div>
                  <div>
                    <button
                      className={`w-20 btn-style-3   text-white  mt-4 ${!faqQuestion || !faqAnswer
                        ? "cursor-not-allowed opacity-50"
                        : ""
                        }`}
                      onClick={addNewFaq}
                      disabled={!faqQuestion || !faqAnswer}
                    >
                      Add FAQs
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h2 className="font-bold px-5"> Testimonials</h2>
                <p className="text-[#1B5B83] block text-sm px-5 font-bold">
                  {" "}
                  Don't want Testimonials? (Leave it Blank)
                </p>
                <div className="bg-[#f7f7f7] mt-4 mx-2  p-3">
                  <input
                    type="text"
                    placeholder="Author"
                    value={testimonialAuthor}
                    onChange={(e) => setTestimonialAuthor(e.target.value)}
                    className={`w-full mt-4 appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                  />
                  <input
                    type="text"
                    placeholder="Content"
                    value={testimonialContent}
                    onChange={(e) => setTestimonialContent(e.target.value)}
                    className={`w-full mt-4 appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline`}
                  />
                  <div className="faq-container max-h-60 overflow-y-auto custom-scrollbar">
                    <ul>
                      {testimonials.map((testimonial, index) => (
                        <li key={index}>
                          <strong>Author:</strong> {testimonial.author}
                          <br />
                          <strong>Content:</strong> {testimonial.content}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="18"
                            width="16"
                            viewBox="0 0 448 512"
                            onClick={() => handleDeleteTestimonial(index)}
                            style={{ cursor: "pointer" }}
                          >
                            <path
                              fill="#f10909"
                              d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"
                            />
                          </svg>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="justify-between flex">
                    <div className="flex p-5 cursor-pointer space-x-2 mt-4">
                      <TrashIcon onClick={clearTestimonial} />
                      <h1
                        className="text-red-500   text-sm font-medium"
                        onClick={clearTestimonial}
                      >
                        Clear
                      </h1>
                    </div>
                    <div>
                      <button
                        className={`px-1 btn-style-3  bg-[#2289C9] text-white  mt-4 ${!testimonialAuthor || !testimonialContent
                          ? "cursor-not-allowed opacity-50"
                          : ""
                          }`}
                        onClick={addNewTestimonial}
                        disabled={!testimonialAuthor || !testimonialContent}
                      >
                        Add Testimonial
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h2 className="font-bold px-5">Images</h2>
                <div className="bg-[#f7f7f7] mt-4 mx-2 p-3">
                  <div className="mt-4">
                    <label className="gap-1 flex mb-1 text-md font-bold px-1">
                      <h2>Background Image <span className=" text-red-500">*</span></h2>
                    </label>
                    <div className="mb-3">
                      <span className="text-sm  text-gray-500">
                        <span className="text-base text-black">Note</span>:Image
                        dimensions must be greater than 1200x800 pixels.
                      </span>
                    </div>
                    <input
                      type="file"
                      placeholder="Background Image"
                      onChange={(e) => handleFileInputChange(e)}
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                    {bgImageValidation === true ? (
                      <p className="text-sm mt-1 text-red-500">
                        Image dimensions must be greater than 1200x800 pixels.
                      </p>
                    ) : (
                      ""
                    )}
                    {backgroundMediaFile && (
                      <img
                        className="text-sm mt-2 px-5"
                        src={URL.createObjectURL(backgroundMediaFile)}
                        height={200}
                        width={200}
                      />
                    )}
                  </div>
                  <div className="mt-4">
                    <label className="flex gap-2 mb-2 text-md font-bold px-2">
                      <h2>Logo <span className=" text-red-500">*</span></h2>
                    </label>
                    <div className="mb-3">
                      <span className="text-sm  text-gray-500">
                        <span className="text-base text-black">Note</span>:Image
                        dimensions must be greater than 250x100 pixels.
                      </span>
                    </div>
                    <input
                      type="file"
                      placeholder="Logo Image URL"
                      onChange={(e) => handleLogoFileInputChange(e)}
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                    {logoImageValidation === true ? (
                      <p className="text-sm mt-1 text-red-500">
                        Image dimensions must be greater than 250x100 pixels.
                      </p>
                    ) : (
                      ""
                    )}
                    {logoMediaFile && (
                      <img
                        className="text-sm mt-2 px-5"
                        src={URL.createObjectURL(logoMediaFile)}
                        height={200}
                        width={200}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="gap-6 flex mt-8">
              <div className="flex">
                <button
                  onClick={handleCancelClick}
                  className="btn-style-1 w-full px-4 font-normal rounded-sm"
                >
                  Cancel
                </button>
              </div>
              <div className="flex">
                <button
                  onClick={handleSubmit}
                  className={`block relative w-44 btn-style-3  px-3  ${!titleValid ||
                    !headerValid ||
                    !backgroundMediaFile ||
                    !logoMediaFile ||
                    createLandingPageSpinner ||
                    !submittedPackages ||
                    createButtonenable ||
                    !whatsappMsg ||
                    !mobileNum === true || !contactMobileNum
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                    }`}
                  disabled={
                    !titleValid ||
                    !headerValid ||
                    !backgroundMediaFile ||
                    !logoMediaFile ||
                    createLandingPageSpinner ||
                    !submittedPackages ||
                    createButtonenable ||
                    !whatsappMsg ||
                    !mobileNum === true || !contactMobileNum
                  }
                >
                  {createLandingPageSpinner ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Spinner className="w-5 h-5" color="blue" />
                    </div>
                  ) : (
                    "Create Landing Page"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Flex>
  );
}
