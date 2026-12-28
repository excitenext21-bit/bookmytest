import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { DataContext } from "../store/GlobalState";
import { useRouter } from "next/router";
import Swal from "sweetalert2";
import { Chip, Typography } from "@material-tailwind/react";
import { successToast, errorToast } from ".././components/toast/Toast";
import { Tooltip } from "@material-tailwind/react";
import {
  Breadcrumbs,
  Crumb,
} from "components/breadcrumb/breadcrumb.styled";
import { HouseIcon } from "components/icons/breadcrumb/house-icon";
import { Text } from "@nextui-org/react";
import { LandingPagetextWrap } from "../utils/textWrap";
import { Spinner } from "@material-tailwind/react";
import Aos from "aos";
import "aos/dist/aos.css";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { Box } from "@mui/material";
import { format } from 'date-fns';

export default function AllLandingPages() {
  const [landingPages, setLandingPages] = useState([]);
  const [requestedSlug, setRequestedSlug] = useState("");
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [editedData, setEditedData] = useState({
    title: "",
    header: "",
    faqs: [],
    testimonials: [],
    media: [],
    mobileNumber: 0,
    description: "",
    whatsappMessage: "",
    contactMobile: 0,
    userName: "",
    page: 0
  });
  const router = useRouter();
  const [activePage, setActivePage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [backgroundMediaFile, setBackgroundMediaFile] = useState(null);
  const [basebackgroundMediaFile, setBaseBackgroundMediaFile] = useState(null);
  const [baselogoMediaFile, setBaseLogoMediaFile] = useState(null);
  const [packages, setPackages] = useState([]);
  const [logoMediaFile, setLogoMediaFile] = useState(null);
  const [landingPageById, setLandingPageById] = useState(null);
  const [mrpData, setMrpData] = useState(0);
  const [slug, setSlug] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [productId, setProductId] = useState(false);
  const [selectedPrice, setSelectedPrice] = useState("");
  const [selectedBen, setSelectedBen] = useState();
  const [tests, setTests] = useState([]);
  const [isPackageModal, setIsPackageModal] = useState(false);
  const [searchOptionalTerm, setSearchOptionalTerm] = useState("");
  const [packageDataForEdit, setPackageDataForEdit] = useState({
    optionalTests: [],
    discount: 0,
    perPersonData: [],
    mrp: 0,
    margin: 0,
    productContent: "",
    productCode: "",
    packageData: "",
    page: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLandingPageLoading, setIsUpdateLandingPageLoading] =
    useState(false);
  const [searchPackage, setSearchPackage] = useState("");
  const [bgImageValidation, setBgImageValidation] = useState(false);
  const [logoImageValidation, setLogoImageValidation] = useState(false);
  const [packageLoading, setPackageLoading] = useState(false);
  const [selectproductLoading, setSelectproductLoading] = useState(false);
  const [initialProjectId, setInitialProjectId] = useState(false);
  const [projectId, setProjectId] = useState(initialProjectId);
  const [projectmargin, setProjectMargin] = useState("");
  const [perpersonProduct, setPerpersonProduct] = useState();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isReplicateModalOpen, setIsReplicateModalOpen] = useState(false);
  const [selectedLandingPage, setSelectedLandingPage] = useState(null);
  const [profilesByLandingPage, setProfilesByLandingPage] = useState([]);
  const [Profile, setProfile] = useState("");
  const [unusedTest, setUnusedTest] = useState([]);
  const [unusedProfile, setUnusedProfile] = useState([]);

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

  useEffect(() => {
    Aos.init();

    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/Admin");
    }

  }, [auth, router]);

  const newPersonData = {
    Ben: selectedBen,
    Price: selectedPrice,
  };

  const productEditModal = (id) => {
    fetchPackageById(id.packageRef._id);
    setEditModal(true);
    setProductId(id._id);
    setPackageDataForEdit({
      optionalTests: [...id.optionalTests],
      discount: id.discount,
      perPersonData: [...id.perPersonData],
      mrp: id.mrp,
      margin: id.margin,
      productCode: id.productCode,
      productContent: id.productContent,
      packageData: id.packageData,
      page: id?.page
    });
  };

  const handleDeleteBen = (index) => {
    // Implement logic to delete the item at the specified index
    const updatedPerPersonData = [...packageDataForEdit.perPersonData];
    updatedPerPersonData.splice(index, 1); // Remove the item at the given index
    setPackageDataForEdit({
      ...packageDataForEdit,
      perPersonData: updatedPerPersonData,
    });

  };

  const closePackageModal = () => {
    setIsPackageModal(false);
  };

  const addTestimonial = () => {
    setEditedData({
      ...editedData,
      testimonials: [...editedData.testimonials, { author: "", content: "" }],
    });
  };

  const deleteTestimonial = (index) => {
    const updatedTestimonials = [...editedData.testimonials];
    updatedTestimonials.splice(index, 1);
    setEditedData({
      ...editedData,
      testimonials: updatedTestimonials,
    });
  };

  const addFaq = () => {
    setEditedData({
      ...editedData,
      faqs: [...editedData.faqs, { question: "", answer: "" }],
    });
  };

  const deleteFaq = (index) => {
    const updatedFaqs = [...editedData.faqs];
    updatedFaqs.splice(index, 1);
    setEditedData({
      ...editedData,
      faqs: updatedFaqs,
    });
  };

  const closeModal = () => {
    setEditModal(false);
    setSelectedPrice("");
    setSearchOptionalTerm("");
    setSelectedBen(1)
  };

  const handleCheckboxChangeOption = (testId) => {
    setPackageDataForEdit((prevData) => {
      const updatedOptionalTests = prevData.optionalTests.includes(testId)
        ? prevData.optionalTests.filter((id) => id !== testId)
        : [...prevData.optionalTests, testId];

      return { ...prevData, optionalTests: updatedOptionalTests };
    });
  };

  const handleAddPersonData = () => {
    const personData = perpersonProduct.some(product => product.code === projectId);
    if (!personData) {
      errorToast("Invalid code");
      return;
    }
    setPackageDataForEdit((prevData) => {
      const existingIndex = prevData.perPersonData.findIndex(
        (data) => data.Ben === selectedBen
      );
      const marginData = prevData?.margin ? prevData?.margin : 0;
      const price = selectedBen * mrpData - marginData;

      let updatedPerPersonData;

      if (existingIndex !== -1) {
        const updatedData = [...prevData.perPersonData];
        updatedData[existingIndex] = { Ben: selectedBen, Price: price, productContent: packageDataForEdit.productContent, margin: packageDataForEdit.margin };
        updatedPerPersonData = updatedData;
      } else {
        const newPersonData = { Ben: selectedBen, Price: price, productContent: packageDataForEdit.productContent, margin: packageDataForEdit.margin };
        updatedPerPersonData = [...prevData.perPersonData, newPersonData];
      }

      setSelectedPrice("");
      return { ...prevData, perPersonData: updatedPerPersonData };
    });
  };


  const handleChangeDiscount = (e) => {
    setProjectMargin(e.target.value)
    setPackageDataForEdit({
      ...packageDataForEdit,
      margin: e.target.value,
    });
  };

  useEffect(() => {
    // Update projectId only when selectedBen changes
    const selectedData = packageDataForEdit.perPersonData.find(
      (data) => data.Ben === selectedBen
    );
    setProjectId(selectedData ? selectedData.productContent : '');
    setProjectMargin(selectedData ? selectedData.margin : '')
    // setInitialProjectId(initialProject);
  }, [selectedBen, packageDataForEdit.perPersonData]);


  const handleBenChange = (event) => {
    // const selectedData = packageDataForEdit.perPersonData[event];
    const selectedBen = parseInt(event.target.value, 10);
    setSelectedBen(selectedBen);
    const selectedData = packageDataForEdit.perPersonData.find(
      (data) => data.Ben === selectedBen
    );
    setPackageDataForEdit({
      ...packageDataForEdit,
      productContent: selectedData?.productContent,
      margin: selectedData?.margin,
    });
    setProjectId("");
  };

  const handleInputChange = (e) => {
    setProjectId(e.target.value);
    setPackageDataForEdit({
      ...packageDataForEdit,
      productContent: e.target.value,
    });
  };
  const handleReplicateLandingPage = async (landingPage) => {
    try {
      // Ensure that you use the latest state for requestedSlug
      if (!requestedSlug) {
        console.error(
          "Please enter a new slug for the replicated landing page."
        );
        return;
      }

      // Call the API to replicate the landing page with the requested slug
      const response = await axios.post(
        "/api/landingpage/replicateLandingPage",
        {
          landingPageId: landingPage._id,
          requestedSlug,
        }
      );

      if (response.data.success) {
        fetchLandingPagesForReplicate();
        successToast("Landing page replicate successfully");
        setLandingPages((prevLandingPages) => [
          ...prevLandingPages,
          response.data.data.duplicatedLandingPage,
        ]);
        setRequestedSlug("");
        setIsReplicateModalOpen(false);
      } else {
        console.error("Error replicating landing page:", response.data.message);
      }
    } catch (error) {
      console.error("Error replicating landing page:", error);
    }
  };

  const openEditModal = (landingPage) => {
    fetchPackages(landingPage.slug);
    fetchUnusedTest(landingPage.slug);
    fetchUnusedProfile(landingPage.slug);
    fetchLandingPageById(landingPage.slug);
    setSelectedLandingPage(landingPage);
    setEditedData({
      title: landingPage.title,
      header: landingPage.header,
      faqs: landingPage.faqs,
      testimonials: landingPage.testimonials,
      media: landingPage.media,
      mobileNumber: landingPage.mobileNumber,
      description: landingPage.description,
      whatsappMessage: landingPage.whatsappMessage,
      contactMobile: landingPage.contactMobile,
      userName: auth?.user?.userName,
      page: landingPage.page
    });

    setIsEditModalOpen(true);
  };
  const closeReplicateModal = (landingPage) => {
    // Set initial data in the modal, e.g., the current landing page data
    setSelectedLandingPage(landingPage);
    setIsReplicateModalOpen(false);
  };

  const openReplicateModal = (landingPage) => {
    // Set initial data in the modal, e.g., the current landing page data
    setSelectedLandingPage(landingPage);
    setIsReplicateModalOpen(true);
  };

  const fetchPackages = async (slug) => {
    try {
      const response = await axios.get(`/api/package/getUnusedPackage/${slug}`);
      if (response.data.success) {
        setPackages(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  // get all landing page data api
  const fetchLandingPages = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/landingpage/getLandingPages");
      if (response.data.success) {
        setLandingPages(response.data.data);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching landing pages:", error);
    }
  };

  useEffect(() => {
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

    fetchLandingPages();
    fetchProfile();
    fetchTests();
  }, []);

  const fetchLandingPagesForReplicate = async () => {
    try {
      const response = await axios.get("/api/landingpage/getLandingPages");
      if (response.data.success) {
        setLandingPages(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching landing pages:", error);
    }
  };

  const createPackageByLandingPage = async (packageId, id) => {
    try {
      const response = await axios.post("/api/package/packageByLandingPage", {
        landingPage: slug,
        packageRef: packageId._id,
        mrp: packageId.defaultMrp,
        userId: auth.user.userId,
        userName: auth.user.userName,
        otherTests: [],
        optionalTests: [],
        profilesByLandingPage: [id],
      });

      if (response.status == 201) {
        fetchLandingPageById(response.data.data.landingPage);
        fetchPackages(response.data.data.landingPage);
        setPackageLoading(false);
        successToast("Package added successfully");
        setIsPackageModal(false);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  const createProfileByLandingPage = async (packageId) => {
    setPackageLoading(true);
    try {
      const response = await axios.post("/api/profile/profileByLandingPage", {
        profileRef: packageId.profiles,
        selectedTests: packageId.tests,
      });
      if (response.status == 201) {
        createPackageByLandingPage(packageId, response.data.data._id);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
      setPackageLoading(false);
    }
  };

  const testSelect = async (test) => {
    setPackageLoading(true);
    try {
      const packageResponse = await axios.post(
        "/api/package/packageByLandingPage",
        {
          landingPage: slug,
          mrp: test.mrp,
          productCode: '900484418',
          productContent: test.testID,
          packageData: test.test,
          selectedTest: test._id,
        }
      );
      if (packageResponse.status == 201) {
        setIsPackageModal(false);
        fetchLandingPageById(packageResponse.data.data.landingPage);
        fetchUnusedTest(packageResponse.data.data.landingPage);
        setTests(prevTests => prevTests.map(prevTest =>
          prevTest._id === test._id ? { ...prevTest, submitted: true } : prevTest
        ));
      } else {
        errorToast("Test package not selected")
      }
    } catch (err) {
      console.error("Error fetching packages:", err);
    } finally {
      setPackageLoading(false);
    }
  }

  const deleteProfileByLandingPage = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You want to remove this Package?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });
      if (result.isConfirmed) {
        const response = await axios.delete(
          `/api/package/deletePackageByLandingPage/${productId ? productId : id}`
        );
        if (response.data.success) {
          Swal.fire({
            title: "Deleted!",
            text: "Package has been removed.",
            icon: "success",
          });
          fetchPackages(response.data.data);
          fetchLandingPageById(response.data.data);
          fetchUnusedProfile(response.data.data);
          // successToast("Package removed");
          setEditModal(false);
        } else {
          Swal.fire({
            title: "Error",
            text: "Failed to remove the Package. Please try again.",
            icon: "error",
          });
        }
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  // delete for only test
  const deleteTestByLandingPage = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to remove this Test?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        const response = await axios.delete(
          `/api/package/deletePackageByLandingPage/${id}`
        );
        if (response.data.success) {
          Swal.fire({
            title: "Deleted!",
            text: "Package has been removed.",
            icon: "success",
          });
          fetchPackages(response.data.data);
          fetchUnusedTest(response.data.data);
          fetchLandingPageById(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching packages:", error);
      }
    }
  };

  const fetchLandingPageById = async (id) => {
    try {
      const response = await axios.get(`/api/package/getPackageBySlug/${id}`);
      if (response.data.success) {
        const data = response.data.data;
        setLandingPageById(data);
        setSlug(response.data.landingPage.slug);
      }
    } catch (error) {
      console.error("Error fetching landing pages:", error);
    }
  };

  const fetchPackageById = async (id) => {
    try {
      const response = await axios.get(`/api/package/${id}`);
      if (response.data.success) {
        const data = response.data.data;
        setMrpData(data.defaultMrp);
      }
    } catch (error) {
      console.error("Error fetching landing pages:", error);
    }
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedLandingPage(null);
    setBackgroundMediaFile(null);
    setLogoMediaFile(null);
    setBgImageValidation(false);
    setLogoImageValidation(false);
  };

  const conditionMetForProfile = landingPageById?.some(
    item => (item.packageRef == null) && (item.selectedTest == null)
  );

  // save product for profile
  const submitModalForProfile = async (profile) => {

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

        const packageResponse = await axios.post(
          "/api/package/packageByLandingPage",
          {
            landingPage: slug,
            mrp: profile.Profilemrp,
            productCode: '900484418',
            productContent: profile.profileId,
            packageData: profile.name,
            profilesByLandingPage: [
              profileResponse.data.data,
            ],
          }
        );
        if (packageResponse.status == 201) {
          setIsPackageModal(false);
          fetchUnusedProfile(packageResponse.data.data.landingPage);
          fetchLandingPageById(packageResponse.data.data.landingPage);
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

  // Get All Unused Test
  const fetchUnusedTest = async (id) => {
    try {
      const response = await axios.get(`/api/test/getUnusedTest/${id}`);
      if (response.data.success) {
        setUnusedTest(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  }

  // Get All Unused Profile
  const fetchUnusedProfile = async (id) => {
    try {
      const response = await axios.get(`/api/profile/getUnusedProfile/${id}`);
      if (response.data.success) {
        setUnusedProfile(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  }

  const handleBackgroundMediaFile = (bgImg) => {
    if (bgImg) {
      // Create an image element to get the dimensions
      const img = new Image();
      img.onload = function () {
        if (img.width < 1200 || img.height < 800) {
          // If dimensions are not met, set validation flag to true and clear background media file
          setBgImageValidation(true);
          setBackgroundMediaFile(null);
          handleFileChange("");
          setBaseBackgroundMediaFile(null);
        } else {
          // If all validation passes, set the selected file as the background image
          setBgImageValidation(false);
          handleFileChange(bgImg);
          setBackgroundMediaFile(bgImg);
        }
      };

      // Set the source of the image element to the selected file
      img.src = URL.createObjectURL(bgImg);
    }
  };

  const handleFileChange = (bgImg) => {
    if (bgImg) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setBaseBackgroundMediaFile(reader.result);
      };

      reader.readAsDataURL(bgImg);
    }
  };

  const handleLogoMediaFile = (logoImg) => {
    if (logoImg) {
      // Create an image element to get the dimensions
      const img = new Image();
      img.onload = function () {
        if (img.width < 250 || img.height < 100) {
          // If dimensions are not met, set validation flag to true and clear logo media file
          setLogoImageValidation(true);
        } else {
          // If all validation passes, set the selected file as the logo image
          setLogoImageValidation(false);
          handleLogoChange(logoImg);
          setLogoMediaFile(logoImg);
        }
      };

      // Set the source of the image element to the selected file
      img.src = URL.createObjectURL(logoImg);
    }
  };

  const handleLogoChange = (bgImg) => {
    if (bgImg) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setBaseLogoMediaFile(reader.result);
      };

      reader.readAsDataURL(bgImg);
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

  const handleEditLandingPage = async () => {
    setIsUpdateLandingPageLoading(true);
    try {
      let editedDataCopy = { ...editedData };
      if (backgroundMediaFile) {
        const backgroundMedia = await uploadToCloudinary(
          backgroundMediaFile,
          "background"
        );
        editedDataCopy.media[0] = backgroundMedia;
      }

      // Upload logo media to Cloudinary if a file is selected
      if (logoMediaFile) {
        const logoMedia = await uploadToCloudinary(logoMediaFile, "logo");
        editedDataCopy.media[1] = logoMedia;
      }

      const response = await axios.post(
        `/api/landingpage/editLandingPage/${selectedLandingPage._id}`,
        editedData
      );
      if (response.data.success) {
        const updatedLandingPages = landingPages.map((page) =>
          page._id === selectedLandingPage._id
            ? { ...page, ...editedData }
            : page
        );
        setLandingPages(updatedLandingPages);
        successToast("Landing page updated successfully");
        fetchLandingPages();
        closeEditModal();
      }
    } catch (error) {
      setIsUpdateLandingPageLoading(false);
      console.error("Error editing landing page:", error);
    } finally {
      setIsUpdateLandingPageLoading(false);
    }
  };

  const handleEditPackageLandingPage = async () => {
    setSelectproductLoading(true)
    try {
      const response = await axios.post(
        `/api/package/editPackageLandingPage/${productId}`,
        packageDataForEdit
      );
      if (response.data.status == 422) {
        errorToast(response.data.message);
        setSelectproductLoading(false)
      }
      if (response.data.success) {
        fetchLandingPageById(response.data.data.landingPage);
        successToast("Package updated successfully");
        closeModal();
        setSelectproductLoading(false)
        setSelectedBen(0)
        setPackageDataForEdit.perPersonData([]);
      }
    } catch (error) {
      console.error("Error editing landing page:", error);
    } finally {
      setSelectproductLoading(false)
    }
  };

  const handleDeleteLandingPage = async (id) => {
    try {
      // Show Swal confirmation dialog
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "Are you sure you want to delete this landing page ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });

      // If the user confirmed the deletion
      if (result.isConfirmed) {
        const response = await axios.delete(
          `/api/landingpage/deleteLandingPage/${id}?userId=${auth.user.userId}&userName=${auth.user.userName}`,
          {
            userId: auth.user.userId,
            userName: auth.user.userName,
          }
        );

        if (response.data.success) {
          const updatedLandingPages = landingPages.filter(
            (page) => page._id !== id
          );
          setLandingPages(updatedLandingPages);

          // Show success message with Swal
          Swal.fire({
            title: "Deleted!",
            text: "Your file has been deleted.",
            icon: "success",
          });
        } else {
          // Show error message with Swal if needed
          Swal.fire({
            title: "Error!",
            text: "Failed to delete landing page.",
            icon: "error",
          });
        }
      }
    } catch (error) {
      console.error("Error deleting landing page:", error);
    }
  };

  //search
  //Add pagination
  const itemsPerPage = 7; // Number of items per page
  const startIdx = (activePage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;

  const filteredLandingPages = landingPages.filter(
    (landingPage) =>
      landingPage &&
      landingPage.title &&
      landingPage.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredLandingPages.length / itemsPerPage);

  const handleSearchTermChange = (newSearchTerm) => {
    setSearchTerm(newSearchTerm);
    setActivePage(1);
  };
  const visibleLandingPages = filteredLandingPages.slice(startIdx, endIdx);

  // const getItemProps = (index) => ({
  //   variant: activePage === index ? "filled" : "text",
  //   color: "gray",
  //   onClick: () => setActivePage(index),
  //   className: " border-2 rounded-full border-gray-500 bg-slate-300",
  // });

  const handleChange = (event, page) => {
    setActivePage(page); // Update the current page when pagination changes
  };

  //search edit test optional
  const filteredOptionalTests = tests.filter((test) =>
    test.test.toLowerCase().includes(searchOptionalTerm.toLowerCase())
  );
  // search package
  const filteredPackages = packages.filter((item) =>
    item.title.toLowerCase().includes(searchPackage.toLowerCase())
  );
  const filteredtest = unusedTest.filter((item) =>
    item.test.toLowerCase().includes(searchPackage.toLowerCase())
  );

  const filteredprofile = unusedProfile.filter((item) =>
    item.name.toLowerCase().includes(searchPackage.toLowerCase())
  );


  const ChangeDateFormat = (date) => {
    return format(new Date(date), 'MMMM dd, yyyy hh:mm:ss a')
  }

  return (
    <>
      <div className="pt-4 pl-8 ">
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
              Landing Pages
            </a>
          </Crumb>
        </Breadcrumbs>
      </div>
      {/* <div className="relative flex flex-col min-w-0 break-words w-full mb-6 shadow-lg rounded"> */}
      <div className="rounded-t mb-0 px-4 border-0">
        <div className=" md:flex  items-center">
          <div className="relative w-full px-4 max-w-full flex-grow flex-1">
            <h3 className="ps-2 pt-2  md:text-lg text-start tracking-wide font-semibold">
              Landing Pages
            </h3>
          </div>
          <div className=" justify-end md:mt-0 mt-2 pr-5">
            <Link href="/LandingPages">
              <button className="btn-style-1 px-5 font-normal  text-sm rounded-sm">
                Create Landing Page +
              </button>
            </Link>
          </div>
        </div>
      </div>
      <div
        className="border rounded-md px-4 mx-4 md:mx-10 mb-4 mt-4 py-3"
        data-aos="fade-up"
        data-aos-duration="800"
      >
        <div className="flex flex-col md:flex-row md:pt-2 justify-between pb-3">
          <div className="relative flex w-52 items-center">
            <input
              className="appearance-none p-1 border rounded-sm text-sm py-3 md:px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="username"
              type="text"
              placeholder={searchTerm ? "" : "Search Landing Page"}
              value={searchTerm}
              onChange={(e) => handleSearchTermChange(e.target.value)}
            />
            {searchTerm ? null : (
              <div className="absolute md:block hidden right-3 pr-1">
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
          <div className="flex md:mt-0 md:justify-end mt-3 md:w-full w-96">
            <Stack spacing={2}>
              <Pagination
                count={totalPages}
                page={activePage}
                size="small" // Controlled component: provide the current page
                onChange={handleChange}
              />
            </Stack>
          </div>
        </div>
        <div className="block border rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-black  ">
            <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Sr.No
                </th>
                <th scope="col" className="px-4 py-3">
                  Title
                </th>
                <th scope="col" className="px-2 py-3">
                  Created By
                </th>
                <th scope="col" className="px-2 py-3">
                  Created At
                </th>
                <th scope="col" className="px-2 py-3">
                  Updated By
                </th>
                <th scope="col" className="px-2 py-3">
                  Updated At
                </th>
                <th scope="col" className="px-2 py-3" colSpan={4}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleLandingPages && visibleLandingPages.length > 0 ? (
                visibleLandingPages.map((landingPage, i) => (
                  <tr
                    key={landingPage._id}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <td className="px-6 py-3">
                      <span className={" font-medium  "}>
                        <h1>{i + 1 + (activePage - 1) * itemsPerPage}</h1>
                      </span>
                    </td>
                    <td className="pr-4 py-3">
                      <span className="ml-3 capitalize font-medium ">
                        {LandingPagetextWrap(landingPage.title)}
                      </span>
                    </td>
                    <td>{landingPage?.createdBy}</td>
                    <td>{ChangeDateFormat(landingPage?.createdAt)}</td>
                    <td>{landingPage?.updatedBy}</td>
                    <td>{ChangeDateFormat(landingPage?.updatedAt)}</td>
                    <td className="py-3 px-1">
                      <Tooltip
                        content="Edit"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => openEditModal(landingPage)}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5 text-blue-500 cursor-pointer"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"
                          />
                        </svg>
                      </Tooltip>
                    </td>
                    <td className="py-3 px-1">
                      <Tooltip
                        content="Delete"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() =>
                            handleDeleteLandingPage(landingPage._id)
                          }
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5 text-red-500 cursor-pointer"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                          />
                        </svg>
                      </Tooltip>
                    </td>
                    <td className="py-3 px-1">
                      <Tooltip
                        content="Replicate"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => openReplicateModal(landingPage)}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5 text-red-500 cursor-pointer"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3-3 3"
                          />
                        </svg>
                      </Tooltip>
                    </td>
                    <td className="py-3 px-1">
                      <Tooltip
                        content="Visit"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <div className="relative inline-block">
                          <Link
                            href={`/${landingPage.slug}`}
                            className="cursor-pointer"
                            target="_blank"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="w-5 h-5 text-blue-700"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
                              />
                            </svg>
                          </Link>
                        </div>
                      </Tooltip>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td colSpan="7" className=" text-center py-2 px-2">
                    {isLoading === true ? (
                      <div className="flex justify-center items-center">
                        {" "}
                        {/* Use flexbox to center content */}
                        <Spinner className="text-center" color="green" />
                      </div>
                    ) : (
                      <h1> No LandingPages Found </h1>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isReplicateModalOpen && (
          <motion.div
            className="fixed top-0 left-0 w-full h-full overflow-y-scroll items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="modal-container  md:ml-[10%] lg:ml-[40%] rounded-xl justify-center w-full md:w-1/2 lg:w-1/3 bg-white p-8 mt-[45%] md:mt-[15%]">
              <h1 className="mb-4 font-bold">Replicate Landing Page</h1>
              <label className="block mb-2 font-bold">New Title</label>
              <input
                type="text"
                value={requestedSlug}
                onChange={(e) => setRequestedSlug(e.target.value.replace(/\s+/g, '-'))}
                className="w-full  appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline  p-2 mb-4 bg-[#EDEDEC]"
              />
              <div className="flex gap-6 ">
                <button
                  onClick={() => closeReplicateModal(selectedLandingPage)}
                  className="px-2 bg-red-500 text-white btn-style-1"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    handleReplicateLandingPage(selectedLandingPage)
                  }
                  className="px-2 bg-gray-500 text-white btn-style-3"
                >
                  Replicate
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <motion.div
            className="fixed top-0 left-0 w-full h-full overflow-y-scroll custom-scrollbar  items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="modal-container ml-0 md:ml-[15%] lg:ml-[25%] rounded-xl justify-center w-full md:w-[80%] lg:w-[65%] bg-white mt-10 md:mt-0">
              <h3 className="md:text-2xl rounded-sm  text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2">
                Edit Landing Page
              </h3>
              <div className="p-7">
                <label className="block mb-2 font-bold">Title</label>
                <input
                  type="text"
                  value={editedData.title}
                  onChange={(e) =>
                    setEditedData({
                      ...editedData,
                      title: e.target.value,
                    })
                  }
                  className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />
                <label className="block my-2 font-bold">Header</label>
                <input
                  type="text"
                  value={editedData.header}
                  onChange={(e) =>
                    setEditedData({
                      ...editedData,
                      header: e.target.value,
                    })
                  }
                  className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />

                {/* Header Description */}
                <div className="grid grid-cols-1 gap-5  md:grid-cols-2">
                  <div>
                    <label className="block my-2 font-bold">
                      Header Description
                    </label>
                    <input
                      type="text"
                      value={editedData.description}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          description: e.target.value,
                        })
                      }
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block my-2 font-bold"> Contact Mobile Number</label>
                    <input
                      type="text"
                      value={editedData.contactMobile}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          contactMobile: e.target.value,
                        })
                      }
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                </div>
                {/* Whatsapp Message */}
                <div className="grid grid-cols-1 gap-5  md:grid-cols-2">
                  <div>
                    <label className="block my-2 font-bold">Whatsapp Message</label>
                    <input
                      type="text"
                      value={editedData.whatsappMessage}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          whatsappMessage: e.target.value,
                        })
                      }
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                  <div>
                    <label className="block my-2 font-bold">Whatsapp Mobile Number</label>
                    <input
                      type="text"
                      value={editedData.mobileNumber}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          mobileNumber: e.target.value,
                        })
                      }
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                </div>
                {/* select Products */}
                <div className="grid grid-cols-1 gap-4 mt-3">
                  <div className="flex justify-between ">
                    <h2 className=" font-medium px-5 pt-5">Select Products:</h2>
                    <button
                      onClick={() => setIsPackageModal(true)}
                      className={`block w-28 btn-style-3 mt-4 md:mr-6 bg-[#2289C9] text-white `}
                    >
                      Add Package
                    </button>
                  </div>
                  <div className=" max-h-72 bg-[#f7f7f7] mx-3 rounded-lg overflow-y-auto custom-scrollbar mb-3">
                    {landingPageById && landingPageById.length > 0 ? (
                      <div className="p-1 mx-3">
                        {landingPageById.map((item) => (
                          <div
                            key={item._id}
                            className={`m-2 flex rounded-lg  w-full p-2 cursor-pointer`}
                          >
                            {item.packageRef ?
                              <div
                                className="bg-[#b2dfe2] h-10 text-black w-full flex items-center justify-between cursor-pointer p-2 rounded-lg"
                                onClick={item.packageRef ? () => productEditModal(item) : undefined}
                              >
                                <span>
                                  {item.packageRef ? item.packageRef.title : undefined}
                                </span>
                              </div>
                              : null}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3">
                        <p>No Package found</p>
                      </div>
                    )}
                    {/* For Test */}
                    {landingPageById?.some(item => item.selectedTest) && (
                      <div className="flex justify-center">
                        <p className="text-lg font-semibold">Select Test</p>
                      </div>
                    )}

                    <div className="p-3 ">
                      {landingPageById && (
                        landingPageById.length > 0 ? (
                          landingPageById.map((test) => (
                            <>
                              {test?.selectedTest ?
                                (
                                  <div
                                    className="bg-[#b2dfe2] h-10 text-black flex items-center justify-between cursor-pointer p-2 rounded-lg mx-3 mb-3"
                                  >
                                    <span>
                                      {test?.packageData}
                                    </span>
                                    <span
                                      onClick={() => {
                                        deleteTestByLandingPage(test?._id)
                                      }}
                                      className="text-red-400 flex items-center font-semibold m-2">x</span>
                                  </div>) : undefined}
                            </>))
                        ) : "")
                      }
                    </div>
                    {/* For Profile */}
                    {conditionMetForProfile && (
                      <div className="flex justify-center">
                        <p className="text-lg font-semibold">Select Profile</p>
                      </div>
                    )}

                    <div className="p-3">
                      {landingPageById?.length > 0 ? (
                        landingPageById?.map((prof) => (
                          <>
                            {!prof?.selectedTest && !prof?.packageRef ?
                              (
                                <div
                                  className="bg-[#b2dfe2] h-10 text-black flex items-center justify-between cursor-pointer p-2 rounded-lg mx-3 mb-3"
                                >
                                  <span>
                                    {prof?.packageData}
                                  </span>
                                  <span
                                    onClick={() => deleteProfileByLandingPage(prof._id)}
                                    className="text-red-400 flex items-center font-semibold m-2">x</span>
                                </div>) : undefined}
                          </>))
                      ) : ""}
                    </div>
                  </div>
                </div>

                {/* Testimonials Input */}
                <div className="flex font-bold md:text-base mr-4 md:mr-0 text-sm justify-between">
                  <div className=" ">Testimonials: </div>
                  <button
                    onClick={addTestimonial}
                    className="block px-3 btn-style-3  md:mr-7  bg-[#2289C9] text-white "
                  >
                    Add
                  </button>
                </div>

                <div className="max-h-64 overflow-hidden overflow-y-auto custom-scrollbar w-full">
                  {editedData.testimonials.map((testimonial, index) => (
                    <div key={index} className="mt-2 overflow-hidden  ">
                      <label className="block text-sm font-bold">
                        Author {index + 1}
                      </label>
                      <input
                        type="text"
                        value={testimonial.author}
                        onChange={(e) => {
                          const updatedTestimonials = [
                            ...editedData.testimonials,
                          ]; //
                          updatedTestimonials[index].author = e.target.value;
                          setEditedData({
                            ...editedData,
                            testimonials: updatedTestimonials,
                          });
                        }}
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      <label className="block text-sm mt-2 font-bold">
                        Content {index + 1}
                      </label>
                      <textarea
                        type="text"
                        value={testimonial.content}
                        onChange={(e) => {
                          const updatedTestimonials = [
                            ...editedData.testimonials,
                          ];
                          updatedTestimonials[index].content = e.target.value;
                          setEditedData({
                            ...editedData,
                            testimonials: updatedTestimonials,
                          });
                        }}
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      <button
                        onClick={() => deleteTestimonial(index)}
                        className="block px-3 btn-style-1 bg-red-500 text-white  mt-2"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>

                {/* FAQS Input */}
                <div className="md:mt-8  mt-4 mr-4 md:mr-0 flex md:text-base text-sm font-bold justify-between">
                  <h2 className="">FAQS: </h2>

                  <button
                    onClick={addFaq}
                    className="block  px-3 md:mr-7 btn-style-3  text-white "
                  >
                    Add
                  </button>
                </div>

                <div className="faq-container max-h-56 overflow-y-auto custom-scrollbar">
                  {editedData.faqs.map((faq, index) => (
                    <div key={index} className="mt-2">
                      <label className="block text-sm font-bold">
                        Question {index + 1}
                      </label>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const updatedFaqs = [...editedData.faqs];
                          updatedFaqs[index].question = e.target.value;
                          setEditedData({
                            ...editedData,
                            faqs: updatedFaqs,
                          });
                        }}
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      <label className="block text-sm mt-2 font-bold">
                        Answer {index + 1}
                      </label>
                      <textarea
                        type="text"
                        value={faq.answer}
                        onChange={(e) => {
                          const updatedFaqs = [...editedData.faqs];
                          updatedFaqs[index].answer = e.target.value;
                          setEditedData({
                            ...editedData,
                            faqs: updatedFaqs,
                          });
                        }}
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      <button
                        onClick={() => deleteFaq(index)}
                        className="block px-3 btn-style-1 bg-red-500 text-white mt-2"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>

                {/* Image */}
                <div className="mt-4">
                  <h2 className="font-medium px-5">Images:</h2>

                  <div className="bg-[#f7f7f7] mt-4 mx-2 rounded-lg p-3">
                    <div className="mt-4">
                      <label className="gap-2 flex text-md mb-2 font-bold px-5">
                        <h2>Background Image</h2>
                      </label>
                      <div className="mb-3">
                        <span className="text-sm  text-gray-500">
                          <span className="text-base text-black">Note</span>
                          :Image dimensions must be greater than 1200x800
                          pixels.
                        </span>
                      </div>
                      <input
                        type="file"
                        placeholder="Background Image"
                        // value={extractFilenameFromUrl(editedData.media[0].url)}
                        onChange={(e) =>
                          handleBackgroundMediaFile(e.target.files[0])
                        }
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      {bgImageValidation === true ? (
                        <p className="text-sm mt-1 text-red-500">
                          Image dimensions must be greater than 1200x800 pixels.
                        </p>
                      ) : (
                        ""
                      )}
                      <img
                        className="text-sm mt-2 px-5"
                        src={
                          backgroundMediaFile
                            ? basebackgroundMediaFile
                            : editedData.media[0].url
                        }
                        height={200}
                        width={200}
                      ></img>
                    </div>
                    <div className="mt-4">
                      <label className="flex gap-2 mb-3 text-md font-bold px-5">
                        <h2>Logo</h2>
                      </label>
                      <div className="mb-3">
                        <span className="text-sm  text-gray-500">
                          <span className="text-base text-black">Note</span>
                          :Image dimensions must be greater than 250x100 pixels.
                        </span>
                      </div>
                      <input
                        type="file"
                        placeholder="Logo Image URL"
                        onChange={(e) => handleLogoMediaFile(e.target.files[0])}
                        className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                      {logoImageValidation === true ? (
                        <p className="text-sm mt-1 text-red-500">
                          Image dimensions must be greater than 250x100 pixels.
                        </p>
                      ) : (
                        ""
                      )}
                      <img
                        className="text-sm mt-2 px-5"
                        src={
                          logoMediaFile
                            ? baselogoMediaFile
                            : editedData.media[1].url
                        }
                        height={200}
                        width={200}
                      ></img>
                    </div>
                  </div>
                </div>

                <div className="flex w-full mt-7 gap-6 ">
                  <div className=" flex">
                    <button
                      onClick={closeEditModal}
                      className="btn-style-1 w-full px-4 font-normal  rounded-sm"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className=" flex">
                    <button
                      onClick={handleEditLandingPage}
                      className={`block relative w-28 btn-style-3  px-3 ${isUpdateLandingPageLoading ||
                        !editedData.title ||
                        !editedData.header
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                        }`}
                      disabled={
                        isUpdateLandingPageLoading ||
                        !editedData.title ||
                        !editedData.header
                      }
                    >
                      {isUpdateLandingPageLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Spinner className="w-5 h-5" color="blue" />
                        </div>
                      ) : (
                        "Update"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Products Modal */}
      < AnimatePresence >
        {editModal && (
          <motion.div
            className="fixed left-0 py-4 w-full h-full overflow-y-scroll custom-scrollbar  flex items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="bg-white md:m-10 md:mt-[1%]  mt-[45%] shadow-2xl rounded-2xl w-[100%]  md:w-[80%] md:ml-[22%]">
              <h1 className="text-center font-bold text-2xl underline p-3">
                {/* {selectedPackageTitle} */}
              </h1>

              <div className=" grid grid-cols-1 md:grid-cols-2">
                <div className="px-5 flex justify-between    w-full  ">
                  <div className="w-full border ">
                    <div className="grid  w-full">
                      <div className=" md:border-0 w-full mt-4 px-4">
                        <div className=" md:flex justify-between">
                          <h1 className="md:text-base text-sm mt-2 ">
                            {/* Optional Tests */}
                          </h1>
                          <div className=" relative pt-2">
                            <input
                              className="w-full  appearance-none border rounded-sm py-2 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                              id="username"
                              type="text"
                              placeholder={
                                searchOptionalTerm ? "" : "Search Test"
                              }
                              value={searchOptionalTerm}
                              onChange={(e) =>
                                setSearchOptionalTerm(e.target.value)
                              }
                            />
                            {searchOptionalTerm ? null : (
                              <div className="absolute right-3  bottom-3">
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
                        </div>
                        <div className="max-h-24 mb-2 mt-4 overflow-y-auto custom-scrollbar">
                          {filteredOptionalTests &&
                            filteredOptionalTests.length > 0 ? (
                            filteredOptionalTests.map((test, i) => (
                              <div key={i} className="flex gap-2 mt-4">
                                <input
                                  type="checkbox"
                                  checked={packageDataForEdit.optionalTests.includes(
                                    test._id
                                  )}
                                  onChange={() =>
                                    handleCheckboxChangeOption(test._id)
                                  }
                                />
                                <h1 className="text-black" key={test._id}>
                                  {test.test}
                                </h1>
                              </div>
                            ))
                          ) : (
                            <h2> No Optional Test Found</h2>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="grid mt-2 grid-cols-2  gap-4 p-2">

                      {/* MRP */}
                      <div>
                        <label className="text-base md:text-base ">MRP:</label>
                        <input
                          required
                          type="number"
                          label="Enter MR P "
                          name="mrp"
                          placeholder="Enter MRP "
                          value={packageDataForEdit.mrp}
                          className=" w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          min="0"
                          oninput="validity.valid||(value='');"
                        />
                      </div>

                      {/* Cutting Price */}
                      <div>
                        <label className="text-base md:text-base">
                          Cutting Price:
                        </label>
                        <input
                          required
                          type="number"
                          label="Enter Cutting Price "
                          name="discount"
                          placeholder="Enter Cutting Price "
                          value={packageDataForEdit.discount}
                          onChange={(e) =>
                            setPackageDataForEdit({
                              ...packageDataForEdit,
                              discount: e.target.value,
                            })
                          }
                          className=" w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          min="0"
                          oninput="validity.valid||(value='');"
                        />
                      </div>
                    </div>

                    <div className="grid  grid-cols-1  gap-4 p-2">
                      {/* Api Content */}
                      <div className="">
                        <label className="text-base">Api Content</label>
                        <textarea
                          required
                          type="string"
                          label="Enter product"
                          name="product"
                          placeholder="Enter product"
                          value={packageDataForEdit.packageData}
                          onChange={(e) =>
                            setPackageDataForEdit({
                              ...packageDataForEdit,
                              packageData: e.target.value,
                            })
                          }
                          className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>
                    </div>
                    <div className="grid  grid-cols-1  gap-4 p-2">
                      {/* DSA Id */}
                      <div className="">
                        <label className="text-base ">DSA Id</label>
                        <input
                          required
                          type="string"
                          label="Enter refCode"
                          name="refCode"
                          placeholder="Enter refCode"
                          value={packageDataForEdit.productCode}
                          onChange={(e) =>
                            setPackageDataForEdit({
                              ...packageDataForEdit,
                              productCode: e.target.value,
                            })
                          }
                          className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>
                    </div>

                    {/* </div> */}
                  </div>
                </div>
                <div className="mt-2 ps-2 mr-10">

                  <label className="font-sm pl-4 md:pl-0 md:pt-2   ">
                    Select Per Person Price
                  </label>

                  <div className="p-2  flex md:mt-2">
                    <div className=" md:flex items-center justify-center gap-2  ">
                      <select
                        className="bg-[#F3F4F6]  px-4 md:mt-2 py-2 "
                        onChange={handleBenChange}
                        value={selectedBen}
                      >
                        <option value={0}>Select ben</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((ben) => (
                          <option key={ben} value={ben}>
                            {ben}
                          </option>
                        ))}
                      </select>
                      <div className="">
                        <label className="text-base ">Margin</label>
                        <input
                          type="number"
                          label="Enter Margin"
                          name="Margin"
                          placeholder="Enter Margin"
                          value={projectmargin}
                          onChange={(e) => handleChangeDiscount(e)}
                          className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>

                      <div className="">
                        <label className="text-base ">Project Id</label>
                        <input
                          required
                          type="string"
                          label="Enter reportCode"
                          name="reportCode"
                          placeholder="Enter reportCode"
                          value={projectId}
                          onChange={handleInputChange}
                          className="w-full  appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>
                      <button
                        onClick={handleAddPersonData}
                        className={`btn-style-3 text-white mt-1 md:mt-2 px-4 md:ml-0 rounded ${!projectId
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                          }`}
                        disabled={!projectId}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="">
                    <h1 className="text-center text-base">Person Prices</h1>
                    <div className="max-h-64 min-h-20 grid-cols-1 grid  md:mb-6 px-4 border overflow-y-auto custom-scrollbar">
                      {packageDataForEdit?.perPersonData.length === 0 ?
                        <p className=" text-red-500 flex justify-center items-center text-lg">Select alteast one per person data</p>
                        :
                        (<div>
                          {packageDataForEdit.perPersonData.map((data, index) => (

                            <div className="flex p-2 " key={index}>
                              <Box display="flex" p={2} key={index} alignItems="center" borderBottom={1} borderColor="grey.300">
                                <Box flexGrow={1} display="flex">
                                  <Typography className="px-2" component="span" sx={{ mr: 2 }}>
                                    {data.Ben} Person
                                  </Typography>
                                  <Typography className="px-2" component="span" sx={{ mr: 2 }}>
                                    Price {data.Price}
                                  </Typography>
                                  <Typography className="px-2" component="span" sx={{ mr: 2 }}>
                                    Report Code {data.productContent}
                                  </Typography>
                                </Box>
                              </Box>
                              <button>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  onClick={() => handleDeleteBen(index)}
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth={1.5}
                                  stroke="currentColor"
                                  className="w-6 h-6 text-red-600"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18 18 6M6 6l12 12"
                                  />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                        )}
                    </div>
                    <div className="flex items-center">
                      <label htmlFor="pageNum" className="mr-2">Sequence number:</label>
                      <input
                        onChange={(e) =>
                          setPackageDataForEdit({
                            ...packageDataForEdit,
                            page: e.target.value,
                          })
                        }
                        id="pageNum"
                        value={packageDataForEdit?.page}
                        type="number"
                        max={100}
                        className="border ml-6 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 justify-between flex">
                <button
                  onClick={closeModal}
                  className="btn-style-1 px-4 text-white   bg-red-500"
                >
                  Cancel
                </button>
                <div className="flex">
                  <button
                    className={`px-3 btn-style-1  text-white bg-red-400
                   mr-4`}
                    onClick={deleteProfileByLandingPage}
                  >
                    Discard
                  </button>

                  <button
                    className={`px-3  block w-24 relative btn-style-3 text-white bg-green-400 
                     
                      `}
                    onClick={handleEditPackageLandingPage}
                  // disabled={
                  //   !packageDataForEdit.packageData ||
                  //   !packageDataForEdit.productCode ||
                  //   !packageDataForEdit.productContent
                  // }
                  >
                    {selectproductLoading ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Spinner className="w-5 h-5" color="blue" />
                      </div>
                    ) : (
                      "Update"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )
        }
      </AnimatePresence >

      {/* Add Product Modal */}
      < AnimatePresence >
        {isPackageModal && (
          <motion.div
            className="fixed top-0 left-0 w-full h-full overflow-y-scroll custom-scrollbar items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="md:ml-[35%] ml-0 rounded-xl  justify-center w-full md:w-1/2 bg-white mt-16 p-8 md:mt-[8%]">
              <div className="flex justify-between">
                <p className=" flex p-3">Select Products: </p>
                <div className="relative pb-1 flex w-56 items-center">
                  <input
                    className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="username"
                    type="text"
                    placeholder={searchPackage ? "" : "Search Package"}
                    value={searchPackage}
                    onChange={(e) => setSearchPackage(e.target.value)}
                  />
                  {searchPackage ? null : (
                    <div className="absolute right-4 pr-3">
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
              </div>

              <div className=" max-h-72  bg-[#f7f7f7] mx-2 rounded-lg overflow-y-auto custom-scrollbar mb-4">
                {packageLoading ? (
                  <div className="inset-0 h-10 flex items-center justify-center">
                    <Spinner className="w-6 h-6" color="blue" />
                  </div>
                ) : filteredPackages && filteredPackages.length > 0 ? (
                  <div className="p-2">
                    {filteredPackages.map((item) => (
                      <div
                        key={item._id}
                        className={`flex rounded-lg  w-full p-2 m-2 cursor-pointer`}
                        onClick={() => {
                          createProfileByLandingPage(item);
                        }}
                      >
                        <Chip className="bg-[#bbd7d8] h-10 text-black w-full" value={item.title} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-center">
                    <Chip
                      value="No data found"
                      className="bg-[#bbd7d8] h-10 text-black w-full"
                    />
                  </div>
                )}
                <p className="p-4 text-lg flex justify-center">Select Test</p>
                {filteredtest && (
                  filteredtest.length > 0 ? (
                    filteredtest.map((test) => (
                      <div className="p-3" key={test._id}>
                        <div
                          className={`flex rounded-lg  w-full p-2 cursor-pointer
                          }`}
                        >
                          <Chip
                            value={test.test}
                            className={`bg-[#bbd7d8] h-10 text-black w-full 
                              `}
                            onClick={() => testSelect(test)}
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
                {/* For Profile */}
                <p className="p-4 text-lg flex justify-center">Select Profile</p>
                {filteredprofile && (
                  filteredprofile.length > 0 ? (
                    filteredprofile.map((prof) => (
                      <div className="p-3" key={prof._id}>
                        <div
                          className={`flex rounded-lg  w-full p-2 cursor-pointer
                          }`}
                        >
                          <Chip
                            value={prof.name}
                            className={`bg-[#bbd7d8] h-10 text-black w-full`}
                            onClick={() => submitModalForProfile(prof)}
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
              <button
                onClick={closePackageModal}
                className="btn-style-1  text-white  w-20 bg-red-500"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence >
    </>
  );
}
