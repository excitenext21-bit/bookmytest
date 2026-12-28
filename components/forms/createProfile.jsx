import React, { useState, useEffect, useContext } from "react";
import { Flex } from "../styles/flex";
import { Button, Text } from "@nextui-org/react";
import { Breadcrumbs, Crumb, CrumbLink } from "../breadcrumb/breadcrumb.styled";
import { HouseIcon } from "../icons/breadcrumb/house-icon";
import { AnimatePresence, motion } from "framer-motion";
import { DataContext } from "../../store/GlobalState";
import axios from "axios";
import Link from "next/link";
import { successToast, errorToast } from "../../components/toast/Toast";
import Swal from "sweetalert2";
import { Tooltip } from "@material-tailwind/react";
import { useRouter } from "next/router";
import { Spinner } from "@material-tailwind/react";
import "aos/dist/aos.css";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import excel from "../../public/excel.png"
import Image from "next/image";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function CreateProfile() {
  const [profileName, setProfileName] = useState("");
  const router = useRouter();
  const [profileNameValid, setProfileNameValid] = useState(false);
  const [apiResponse, setApiResponse] = useState(null);
  const [tests, setTests] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [selectedTests, setSelectedTests] = useState([]);
  const [editProfileId, setEditProfileId] = useState(null);
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [active, setActive] = useState(1);
  const [searchProfile, setSearchProfile] = useState("");
  const [ViewModalOpen, setViewModalOpen] = useState(false);
  const [EditModalOpen, setEditModalOpen] = useState(false);
  const [profile, setProfile] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTest, setSearchTest] = useState("");
  const [searchEditTest, setSearchEditTest] = useState("");
  const [showModalcreate, setShowModalcreate] = useState(false);
  const [testsCount, setTestsCount] = useState("");
  const [profileUpdateSpinner, setProfileUpdateSpinner] = useState(false);
  const [profileCreateSpinner, setprofileCreateSpinner] = useState(false);
  const [profileID, setProfileID] = useState("")
  const [updateProfileId, setUpdateProfileId] = useState("")
  const [profileMrp, setProfileMrp] = useState("")
  const [updateProfileMrp, setUpdateProfileMrp] = useState("")
  const handleViewModal = (id) => {
    // setLoading(true);
    setViewModalOpen(true);
    fetchProfileById(id);
  };


  const fetchProfileById = async (id) => {
    try {
      // setLoading(true)
      const response = await axios.get(`/api/profile/profileById/${id}`);
      if (response.data.success) {
        console.log("Profile count: ", response.data);
        const res = response.data.data;
        setTestsCount(response.data.testsCount);
        setProfile(res);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    } finally {
      // Set loading to false after the API call is complete
      // setLoading(false);
    }
  };

  const closeViewModal = () => {
    setViewModalOpen(false);
  };

  const toggleModal = () => {
    setEditProfileId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setprofileCreateSpinner(true);
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }

      const response = await axios.post("/api/profile/createProfile", {
        name: profileName,
        profileId: profileID,
        Profilemrp: profileMrp,
        tests: selectedTests,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });
      setApiResponse(response.data); // Store the API response
      // Clear the input field after successful submission]

      if (response.data.success) {
        toggleModal(); // Show the modal on success
        successToast("profile created successfully");
        setShowModalcreate(false);
        setSelectedTests("");
        setProfileName("");
        fetchProfiles();
        setSearchTest("");
        setProfileID("")
        setProfileMrp("")
      } else {
        errorToast(response.data.message);
      }
    } catch (error) {
      console.error("Error creating profile:", error);
    } finally {
      setprofileCreateSpinner(false);
    }
  };

  useEffect(() => {
    // Fetch tests when the component mounts
    fetchTests();
    fetchProfiles();

  }, []);

  const fetchTests = async () => {
    try {
      const response = await axios.get("/api/getActiveTest");
      if (response.data.success) {
        setTests(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  };

  const fetchProfiles = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/getProfile");
      if (response.data.success) {
        setProfiles(response.data.data);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching profiles:", error);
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
    // setProfileNameValid(true);
  };

  // modal
  const CreateProfileModal = () => {
    setShowModalcreate(!showModalcreate);
  };
  const CreateTestModalCancel = () => {
    setShowModalcreate(false);
    setSearchTest("");
    setProfileName("");
    setSelectedTests("");
    setProfileMrp("");
    setProfileID("");
  };

  const handleEditModal = (profileId) => {
    // Find the profile in your profiles array based on the profileId
    const currentProfile = profiles.find(
      (profile) => profile._id === profileId
    );
    const Id = currentProfile._id;
    fetchProfileById(Id);
    setEditProfileId(Id);
    const selectedTestIds = Array.isArray(currentProfile.tests) ? currentProfile.tests.map(test => test._id) : [];
    if (currentProfile) {
      setSelectedTests(selectedTestIds);
      setProfileName(currentProfile.name);
      setUpdateProfileId(currentProfile.profileId)
      setUpdateProfileMrp(currentProfile.Profilemrp)
      setEditModalOpen(true);
    } else {
      console.error("Profile not found for editing");
    }
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setProfileName("");
    setSelectedTests("");
    setSearchEditTest("");
    setUpdateProfileId("")
    setUpdateProfileMrp("")
  };

  const handleEditProfile = async () => {
    console.log("Editing profile with ID:", editProfileId);
    setProfileUpdateSpinner(true);
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      const response = await axios.put(
        `/api/profile/editProfile/${editProfileId}`,
        {
          id: editProfileId,
          name: profileName,
          profileId: updateProfileId,
          Profilemrp: updateProfileMrp,
          tests: selectedTests,
          userId: auth.user.userId,
          userName: auth.user.userName,
        }
      );
      if (response.data.success) {
        // Handle success, maybe fetch profiles again or update state
        toggleModal();
        fetchProfiles();
        setProfileName("");
        setSelectedTests([]);
        closeEditModal();
        setUpdateProfileId("")
        setUpdateProfileMrp("")
        successToast("Profile updated successfully");
      } else {
        // Handle failure
        errorToast(response.data.message);
        console.error("Error editing profile:", response.data.message);
        setProfileUpdateSpinner(false);
      }
    } catch (error) {
      console.error("Error editing profile:", error);
    } finally {
      setProfileUpdateSpinner(false);
    }
  };

  const handleDeleteProfile = async (profileId) => {
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You want to delete this Profile?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });

      // Check if the user confirmed the deletion
      if (result.isConfirmed) {
        const response = await axios.delete(
          `/api/profile/deleteProfile/${profileId}?id=${profileId}&userId=${auth.user.userId}&userName=${auth.user.userName}`
        );
        if (response.data.success) {
          // successToast("Profile deleted successfully");
          // Handle success, maybe fetch profiles again or update state
          const updatedProfiles = profiles.filter(
            (profile) => profile._id !== profileId
          );
          setProfiles(updatedProfiles);
          Swal.fire({
            title: "Deleted!",
            text: "Your profile has been deleted.",
            icon: "success",
          });
        } else {
          // Handle failure
          console.error("Error deleting profile:", response.data.message);
          // Show error message
          Swal.fire({
            title: "Error!",
            text: `Failed to delete profile: ${response.data.message}`,
            icon: "error",
          });
        }
      }
    } catch (error) {
      console.error("Error deleting profile:", error);
    }
  };

  const handleProfileNameChange = (e) => {
    const value = e.target.value;
    setProfileName(value);
    setProfileNameValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  const handleProfileId = (e) => {
    const value = e.target.value;
    setProfileID(value)
  };

  const handleProfileMrp = (e) => {
    const value = e.target.value;
    setProfileMrp(value)
  }

  // search Test
  const filteredTests = tests.filter((test) =>
    test.test.toLowerCase().includes(searchTest.toLowerCase())
  );
  //Search Edit Test

  const filteredEditTests = tests.filter((test) =>
    test.test.toLowerCase().includes(searchEditTest.toLowerCase())
  );
  //search
  const displayedProfiles = profiles.filter((profile) =>
    profile.name.toLowerCase().includes(searchProfile.toLowerCase())
  );
  const handleSearchTermChange = (newSearchTerm) => {
    setSearchProfile(newSearchTerm);
    setActive(1);
  };


  const itemsPerPage = 7;
  const totalPages = Math.ceil(displayedProfiles.length / itemsPerPage);

  // Calculate the start and end index for the current page
  const startIndex = (active - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const handleChange = (event, page) => {
    setActive(page); // Update the current page when pagination changes
  };

  const profileExcelDownload = () => {
    try {
      const transformedData = profiles.map(profile => ({
        name: `${profile?.name} (${profile?.tests?.length})`,
        mrp: profile?.Profilemrp,
        profileId: profile?.profileId,
        tests: profile?.tests.map(test => test.test).join(', ')
      }));
      const worksheet = XLSX.utils.json_to_sheet(transformedData);

      worksheet['!cols'] = [
        { wch: 20 },
        { wch: 10 },
        { wch: 10 },
        { wch: 80 },
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Profiles');

      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      });

      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      saveAs(blob, 'profiles.xlsx');
    } catch (error) {
      console.error('Error generating Excel file', error);
    }
  }

  return (
    <>
      <Flex
        css={{
          mt: "$5",
          px: "$6",
          "@sm": {
            mt: "$10",
            px: "$14",
          },
        }}
        justify={"center"}
        direction={"column"}
      >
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
              Profiles
            </a>
          </Crumb>
        </Breadcrumbs>
        <div className="flex justify-between">
          <h3 className="ps-2 pt-2  text-lg text-start tracking-wide font-semibold">
            Profiles
          </h3>
          <div className="flex items-center">
            <Image alt="excel-image" src={excel} className=' w-[2.5rem] mr-2 right-0 h-[2.5rem]'
              onClick={() => profileExcelDownload()}
            />
            <button
              onClick={CreateProfileModal}
              className="btn-style-1 h-6 text-center  px-4 font-normal  text-sm rounded-sm"
            >
              Create Profile +
            </button>
          </div>
        </div>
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
        <div className="w-full flex">
          <div className="hidden md:block"></div>
          <AnimatePresence>
            {showModalcreate && (
              <motion.div
                className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="modal-container w-full md:w-2/4">
                  <div className="mt-8 bg-white w-full shadow-black rounded-xl ">
                    <h2 className="md:text-2xl rounded-sm text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400 text-white px-4 py-2">
                      Profile
                    </h2>
                    <div className="p-5">
                      <h1 className="p-1 font-medium">Profile Name</h1>
                      <input
                        required
                        type="text"
                        label="Test Name"
                        name="testName"
                        placeholder="Enter Profile Name"
                        value={profileName} // Connect the value to the state
                        onChange={handleProfileNameChange}
                        className={`w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${!profileNameValid ? "border-red-500" : ""
                          }`}
                      />
                      <div className=" grid md:grid-cols-2 gap-3 grid-cols-1">
                        <div className="mt-4">
                          <h1 className="p-1 font-medium">Profile ID</h1>
                          <input
                            type="text"
                            label="profileId"
                            name="profileId"
                            placeholder="Enter Profile Name"
                            value={profileID} // Connect the value to the state
                            onChange={handleProfileId}
                            className={`w-full appearance-none border rounded-sm text-sm py-3 px-4  text-gray-700 leading-tight focus:outline-none focus:shadow-outline}`}
                          />
                        </div>
                        <div className="mt-4">
                          <h1 className="p-1 font-medium">Profile MRP</h1>
                          <input
                            type="text"
                            label="profileMrp"
                            name="profileMrp"
                            placeholder="Enter Profile MRP"
                            value={profileMrp}// Connect the value to the state
                            onChange={handleProfileMrp}
                            className={`w-full appearance-none border rounded-sm text-sm py-3 px-4  text-gray-700 leading-tight focus:outline-none focus:shadow-outline}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row justify-between  md:items-center">
                        <h1 className="p-3 font-medium md:mt-4 md:ml-4">
                          Select Tests:
                        </h1>
                        <div className="relative md:pt-4 pb-1 flex w-56 items-center">
                          <input
                            className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            id="username"
                            type="text"
                            placeholder={searchTest ? "" : "Search Test"}
                            value={searchTest}
                            onChange={(e) => setSearchTest(e.target.value)}
                          />
                          {searchTest ? null : (
                            <div className="absolute md:block hidden right-3 pr-3">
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
                      <div className="mt-2 max-h-56 h-56 px-5 overflow-y-auto custom-scrollbar bg-white ">
                        {filteredTests && filteredTests.length > 0 ? (
                          filteredTests.map((test) => (
                            <div key={test._id} className="mb-2">
                              <label className="flex items-center text-gray-800">
                                <input
                                  type="checkbox"
                                  checked={selectedTests.includes(test._id)}
                                  onChange={() => handleTestSelection(test._id)}
                                  className="form-checkbox mr-3 h-4 w-4 text-blue-600"
                                />
                                <span className="text-sm">{test.test}</span>
                              </label>
                            </div>
                          ))
                        ) : (
                          <div className="flex justify-center items-center h-full">
                            <h1 className="md:text-xl text-gray-700">No Test Found</h1>
                          </div>
                        )}
                      </div>
                      <div className="flex w-1/2 mt-6 space-x-4">
                        <div className=" flex">
                          <button
                            onClick={CreateTestModalCancel}
                            className="btn-style-1 w-full px-4 font-normal h-6 rounded-sm"
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="flex">
                          <button
                            onClick={handleSubmit}
                            className={` block relative md:w-30 w-36 btn-style-3 create-button  px-3   ${!profileNameValid || selectedTests?.length === 0 || (profileID && !profileMrp)
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                              }`}
                            disabled={
                              !profileNameValid ||
                              selectedTests?.length === 0 ||
                              profileCreateSpinner || (profileID && !profileMrp)
                            }
                          >
                            {profileCreateSpinner ? (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Spinner className="w-5 h-5" color="blue" />
                              </div>
                            ) : (
                              "Create Profile"
                            )}
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="border  rounded-md px-4  mb-4 mt-4" data-aos="fade-up"
          data-aos-duration="800">
          <div className="flex flex-col md:flex-row justify-between pb-1 pt-3 px-1">
            <div className="relative pb-1 flex w-56 items-center ">
              <input
                className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="username"
                type="text"
                placeholder={searchProfile ? "" : "Search Profile"}
                value={searchProfile}
                onChange={(e) => handleSearchTermChange(e.target.value)}
              />
              {searchProfile ? null : (
                <div className="absolute md:block hidden right-4 pr-3">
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
            <div className="flex md:w-full mt-2 md:mt-0 md:justify-end ">
              <Stack spacing={2}>
                <Pagination count={totalPages} page={active} size="small" // Controlled component: provide the current page
                  onChange={handleChange} />
              </Stack>
            </div>
          </div>
          <div
            className={
              "relative flex flex-col min-w-0 break-words w-full mb-6  border rounded-lg "
            }
          >
            <div className="block w-full rounded-lg overflow-x-auto">
              {/* Projects table */}
              <table className="w-full text-sm text-left rtl:text-right text-black dark:text-gray-400">
                <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Sr.No
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Profile
                    </th>
                    <th scope="col" className="px-6 py-3" colSpan={3}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedProfiles && displayedProfiles.length > 0 ? (
                    displayedProfiles
                      .slice(startIndex, endIndex)
                      .map((profile, i) => (
                        <tr
                          key={profile._id}
                          className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <td className="px-6 py-3 w-48">
                            <span className={"font-medium  "}>
                              <h1>{startIndex + i + 1}</h1>
                            </span>
                          </td>
                          <td className="pr-12 py-3 w-8/12 overflow-hidden">
                            <span className="font-medium flex gap-2 items-center">
                              {profile.name}
                              <Tooltip
                                content="Total Number Of Test"
                                animate={{
                                  mount: { scale: 1, y: 0 },
                                  unmount: { scale: 0, y: 25 },
                                }}
                                className="z-50 ml-2"
                              >
                                <span className="text-sm pt-1">
                                  ({profile.tests.length})
                                </span>
                              </Tooltip>
                            </span>
                          </td>
                          <td className="px-0 py-3">
                            <Tooltip
                              content="View"
                              animate={{
                                mount: { scale: 1, y: 0 },
                                unmount: { scale: 0, y: 25 },
                              }}
                            >
                              <svg
                                onClick={() => handleViewModal(profile._id)}
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                                className="w-5 h-5 text-orange-600 cursor-pointer"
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
                          <td className="px-0 py-3">
                            <Tooltip
                              content="Edit"
                              animate={{
                                mount: { scale: 1, y: 0 },
                                unmount: { scale: 0, y: 25 },
                              }}
                            >
                              <svg
                                onClick={() => handleEditModal(profile._id)}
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
                          <td className="px-0 py-3">
                            <Tooltip
                              content="Delete"
                              animate={{
                                mount: { scale: 1, y: 0 },
                                unmount: { scale: 0, y: 25 },
                              }}
                            >
                              <svg
                                onClick={() => handleDeleteProfile(profile._id)}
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
                        </tr>
                      ))
                  ) : (
                    <tr className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                      <td
                        colSpan={4}
                        className="border-t-0  px-6 align-middle text-center border-l-0 border-r-0 text-lg whitespace-nowrap p-4 col-span-4"
                      >
                        {isLoading === true ? (
                          <div className="flex justify-center items-center">
                            {" "}
                            {/* Use flexbox to center content */}
                            <Spinner className="text-center" color="green" />
                          </div>
                        ) : (
                          <h1>No Profile Found </h1>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        {/* View Modal */}
        <AnimatePresence>
          {ViewModalOpen && profile && (
            <motion.div
              className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-opacity-95 bg-[#EDEDEC]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-white w-full  max-w-[600px] p-8 rounded-xl">
                {/* {loading ? (
                  <Spinner className="h-10 w-10" />
                ) : ( */}
                <>
                  <h1 className="mb-4 font-bold md:text-sm">View Profile</h1>
                  <div className="flex">
                    <label className="font-bold text-sm mb-4 w-12">
                      Title:{" "}
                    </label>
                    <div className="flex  gap-2">
                      <p className="text-sm ml-6 w-9/12">{profile.name} </p>
                      {/* <Tooltip
                        content="Total Number Of Test"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                        className="z-50"
                      >
                        <span className=" text-sm pt-1">
                          ({testsCount ? testsCount : 0})
                        </span>
                      </Tooltip> */}
                    </div>
                  </div>
                  <div className="h-48 overflow-y-auto custom-scrollbar md:h-full">
                    {profile.tests && profile.tests.length > 0 && (
                      <div className="flex ">
                        <label className="font-bold text-sm  mb-4 w-2/12 mt-4">
                          Tests:{" "}
                        </label>
                        <div className="ml-6 flex flex-wrap">
                          {profile.tests.map((test, index) => (
                            <div
                              className="flex border border-black p-2 mr-2  mt-2"
                              key={index}
                            >
                              <p className="text-sm text-black">{test.test}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end mt-4">
                    <button
                      onClick={closeViewModal}
                      className="btn-style-1  px-4 font-normal  h-6 rounded-sm"
                    >
                      Close
                    </button>
                  </div>
                </>
                {/* )} */}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Edit Modal */}
        <AnimatePresence>
          {EditModalOpen && profile && (
            <motion.div
              className="fixed top-0 left-0 w-full h-full overflow-y-auto custom-scrollbar items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="modal-container mx-auto rounded-xl justify-center md:w-[60%] bg-white mt-24 md:mt-[4%] ml-0 md:ml-[25%] overflow-y-auto">
                <h1 className="md:text-2xl rounded-sm text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400 text-white px-4 py-2">Edit Profile</h1>
                {/* Package Name */}
                <div className="p-4">
                  <label className="block mt-1 font-bold md:w-2/12">
                    Profile Name:{" "}
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => {
                        const updatedName = e.target.value;
                        setProfileName(updatedName);
                      }}
                      className="w-full mt-3 p-3 appearance-none border rounded-sm text-sm py-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                  <div className=" grid mt-3 md:grid-cols-2 gap-3 grid-cols-1">
                    <div className="">
                      <h1 className="font-medium">
                        Profile ID:{" "}
                      </h1>
                      <input
                        type="text"
                        value={updateProfileId}
                        onChange={(e) => {
                          const updatedId = e.target.value;
                          setUpdateProfileId(updatedId);
                        }}
                        className="w-full  p-3 appearance-none border rounded-sm text-sm py-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                    </div>
                    <div className=" ">
                      <h1 className="font-medium">
                        Profile MRP:{" "}
                      </h1>
                      <input
                        type="text"
                        value={updateProfileMrp}
                        onChange={(e) => {
                          const updatedMRP = e.target.value;
                          setUpdateProfileMrp(updatedMRP);
                        }}
                        className="w-full  p-3 appearance-none border rounded-sm text-sm py-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                    </div>
                  </div>
                  {/* Tests */}
                  <div className="mt-3 rounded-2xl ">
                    <div className="flex flex-col md:flex-row justify-between md:items-center">
                      <h2 className="p-3 font-medium md:mt-4 md:ml-4">
                        Select Tests:
                      </h2>
                      <div className="relative md:pt-4 pb-1 flex w-56 items-center">
                        <input
                          className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          id="username"
                          type="text"
                          placeholder={searchEditTest ? "" : "Search Test"}
                          value={searchEditTest}
                          onChange={(e) => setSearchEditTest(e.target.value)}
                        />
                        {searchEditTest ? null : (
                          <div className="absolute md:block hidden right-3 pr-3">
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
                    <div className="mt-2 max-h-56 h-56 px-5 overflow-y-auto custom-scrollbar bg-white ">
                      {filteredEditTests.length > 0 ? (
                        filteredEditTests.map((test) => (
                          <div key={test._id} className="mb-2">
                            <label className="flex items-center text-gray-800">
                              <input
                                type="checkbox"
                                checked={selectedTests.includes(test._id)}
                                onChange={() => handleTestSelection(test._id)}
                                className="form-checkbox mr-3 h-4 w-4 text-blue-600"
                              />
                              <span className="text-sm">{test.test}</span>
                            </label>
                          </div>
                        ))
                      ) : (
                        <div className="flex justify-center items-center h-full">
                          <h1 className="text-xl text-gray-700">No Test Found</h1>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Add similar inputs for other fields (header, faqs, testimonials, media) */}
                  <div className="flex w-full md:w-1/2 mt-2 gap-3 ">
                    <div className="flex">
                      <button
                        onClick={closeEditModal}
                        className="btn-style-1 w-full px-4 font-normal  h-6 rounded-sm"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="flex">
                      <button
                        onClick={handleEditProfile}
                        className="block relative w-24 btn-style-3  px-3 h-6"
                        disabled={!profileName || profileUpdateSpinner}
                      >
                        {profileUpdateSpinner ? (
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

        {/* </Flex>       */}
      </Flex>
    </>
  );
}
