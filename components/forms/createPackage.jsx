import React, { useState, useEffect, useContext } from "react";
import { Flex } from "../styles/flex";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { DataContext } from "../../store/GlobalState";
import { successToast, errorToast } from "../../components/toast/Toast";
import { useRouter } from "next/router";
import { Spinner } from "@material-tailwind/react";
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, Modal, Popper, Tooltip, Typography } from "@mui/material";
// import { useHistory } from 'react-router-dom';

export default function createPackage() {
  const [packageName, setPackageName] = useState("");
  const [packageNameValid, setPackageNameValid] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tests, setTests] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [defaultMrp, setDefaultMrp] = useState("");
  const [defaultMrpValid, setDefaultMrpValid] = useState(false);
  const [selectedTests, setSelectedTests] = useState([]); // To store selected tests
  const [selectedProfiles, setSelectedProfiles] = useState([]); // To store selected tests
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryTest, setSearchQueryTest] = useState("");
  const [createPackageSpinner, setCreatePackageSpinner] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [ViewModalOpen, setViewModalOpen] = useState(false);
  const [getProfileTest, setGetProfileTest] = useState([])
  const router = useRouter();

  const toggleModal = () => {
    setShowModal(!showModal);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreatePackageSpinner(true);
    // Check if all validations are true
    if (!packageNameValid) {
      console.log("Form is not valid. Please fill in all fields.");
      return;
    }

    if (!defaultMrpValid) {
      console.log("Form is not valid. Please fill in all fields.");
      return;
    }

    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }

      const response = await axios.post("/api/package/createPackage", {
        title: packageName,
        tests: selectedTests,
        profiles: selectedProfiles,
        defaultMrp,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });
      // Clear the input field after successful submission
      if (response.data.success) {
        successToast("Package created successfully"); // Show the modal on tost
        setPackageName("");
        setDefaultMrp("");
        setSelectedTests([]); // Clear the selected tests here
        setSelectedProfiles([]);
        router.push("/AllPackages");
      } else {
        errorToast(response.data.message);
      }
    } catch (error) {
      console.error("Error creating profile:", error);
    } finally {
      setCreatePackageSpinner(false);
    }
  };

  useEffect(() => {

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
        const response = await axios.get("/api/getProfile");
        if (response.data.success) {
          setProfiles(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching profiles:", error);
      }
    };
    // Fetch tests when the component mounts
    fetchTests();
    fetchProfiles();
  }, []);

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
  // search profile
  console.log("profiles", profiles);
  console.log("getProfileTest", getProfileTest);

  const handleViewModal = (id) => {
    const FindProfiletest = profiles.find((test) => test._id === id);
    console.log("FindProfiletest", FindProfiletest.tests);
    setGetProfileTest(FindProfiletest.tests)
    setViewModalOpen(true);
    // fetchProfileById(id);
  };

  const filtered = profiles.filter((profile) =>
    profile.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const handleSearchChange = (newSearchTerm) => {
    setSearchQuery(newSearchTerm);
  };

  // search test
  const filteredTest = tests.filter((test) =>
    test.test.toLowerCase().includes(searchQueryTest.toLowerCase())
  );
  const handleSearchChangeTest = (newSearchTerm) => {
    setSearchQueryTest(newSearchTerm);
  };

  const handlePackageNameChange = (e) => {
    const value = e.target.value;
    setPackageName(value);
    setPackageNameValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };
  // Add similar handlers for other inputs
  const handleMrpValidChange = (e) => {
    const value = e.target.value;
    setDefaultMrp(value);
    setDefaultMrpValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  const history = useRouter();

  const handleCancelClick = () => {
    // Navigate to /AllPackages
    router.push("/AllPackages");
  };
  //
  const handleVeiwTest = () => {
    setOpenView(true)
  }
  const handleClose = () => {
    setViewModalOpen(false);
  }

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

      <div className="w-full flex mb-4">
        <div className=" hidden md:block">
        </div>

        <div className="mt-4 bg-white    w-full  border shadow-black  rounded-xl ">
          <h3 className="md:text-2xl rounded-sm  text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2">
            Create Packages
          </h3>
          <div className=" p-5 ">
            <h1 className="py-3 font-medium text-sm tracking-wide">Package Name</h1>
            <input
              required
              type="text"
              label="Package Name"
              name="Package name"
              placeholder="Enter Package Name"
              value={packageName} // Connect the value to the state
              onChange={handlePackageNameChange}
              className={`w-full rounded-sm border border-gray-400 px-4 py-2 text-sm  ${!packageNameValid ? "border-red-500" : ""
                }`}
            />
            <div className="  max-h-56  rounded-2xl ">
              <h1 className="py-3 font-medium text-sm tracking-wide">MRP</h1>
              <input
                isrequired
                type="number"
                label="Package Price"
                name="price"
                placeholder="Enter Package Price"
                value={defaultMrp}
                onChange={handleMrpValidChange}
                className={`w-full rounded-sm border border-gray-400 px-4 py-2 text-sm ${!defaultMrpValid ? "border-red-500" : ""
                  }`}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 mt-5">
              <div className="md:flex justify-between items-center">
                <h1 className="py-3 font-semibold md:text-base tracking-wide">Select Profiles</h1>
                <div className="relative flex items-center">
                  <input
                    className="border appearance-none  rounded-sm  py-2 md:px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="username"
                    type="text"
                    placeholder={searchQuery ? "" : "Search Profile"}
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                  {searchQuery ? null : (
                    <div className="absolute md:block hidden left-44 pr-3">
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
              <div className=" border-slate-100 border-2 max-h-56 h-56 px-5 rounded-sm overflow-y-auto custom-scrollbar">
                <div className="p-5 ">
                  {filtered && filtered.length > 0 ? (
                    filtered.map((profile) => (
                      <div key={profile._id} className="mb-2">
                        <span className=" flex items-center space-x-2">
                         <label className="">
                          <input
                            type="checkbox"
                            checked={selectedProfiles.includes(profile._id)}
                            onChange={() => handleProfileSelection(profile._id)}
                            className="mr-3 "
                          />
                          <span className="text-sm">{`${profile.name} (${profile.tests.length})`}</span>
                         </label>
                          <svg
                            onClick={() => handleViewModal(profile._id)}
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-4 h-4 text-orange-600 cursor-pointer"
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
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-center items-center h-full">
                      <h1 className="md:text-xl text-gray-700">No Profile found</h1>
                    </div>
                  )}
                </div>

                {ViewModalOpen && (
                  <Dialog
                    open={open}
                    oia-describedby="alert-dialog-description"
                  >
                    <div className=" md:w-96  w-full ">
                      <DialogTitle id="alert-dialog-title">
                        {"Test in this profile"}
                      </DialogTitle>
                      <DialogContent>
                        <div className="max-h-40 overflow-y-auto custom-scrollbar ">
                          <ul className="list-disc pl-5">
                            {getProfileTest.map((test, i) => (
                              <li key={i} className="mb-2 text-base text-gray-700">
                                {test.test}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </DialogContent>
                      <DialogActions>
                        <button className="btn-style-1 w-1/2" onClick={handleClose}>Close</button>
                      </DialogActions>
                    </div>
                  </Dialog>

                )}
              </div>
            </div>
            {openView &&
              <div
                className="w-[250px] z-50 flex flex-col p-4 relative items-center justify-right bg-gray-800 border border-gray-800 shadow-lg rounded-2xl"
              >

              </div>
            }
            <div className="grid  grid-cols-1">
              <div className="mt-8  rounded-2xl ">
                <div className="md:flex justify-between items-center">
                  <h1 className="py-3 font-semibold md:text-base tracking-wide">Select Tests</h1>
                  <div className="relative flex md:pb-4 items-center">
                    <input
                      className=" appearance-none border rounded-sm mb-3 md:mb-0  py-2 md:px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="username"
                      type="text"
                      placeholder={searchQueryTest ? "" : "Search Test"}
                      value={searchQueryTest}
                      onChange={(e) => handleSearchChangeTest(e.target.value)}
                    />
                    {searchQueryTest ? null : (
                      <div className="absolute md:block hidden left-44 pr-3">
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
                <div className=" border-slate-100 border-2 max-h-56 h-56 px-5 rounded-sm overflow-y-auto custom-scrollbar">
                  {filteredTest.length > 0 ? (
                    filteredTest.map((test) => (
                      <div key={test._id} className="mb-2">
                        <label className="">
                          <input
                            type="checkbox"
                            checked={selectedTests.includes(test._id)}
                            onChange={() => handleTestSelection(test._id)}
                            className="mr-3"
                          />
                          <span className="text-sm">{test.test}</span>
                        </label>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-center items-center h-full">
                      <h1 className="text-xl text-gray-700">No tests found</h1>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className=" gap-6 flex mt-8">
              <div className=" flex">
                <button
                  onClick={handleCancelClick}
                  className="btn-style-1 w-full px-4 font-normal  rounded-sm"
                >
                  Cancel
                </button>
              </div>
              <div className=" flex">
                <button
                  onClick={handleSubmit}
                  className={`block relative w-32 btn-style-3  py-1 ${!packageNameValid ||
                    !defaultMrpValid ||
                    selectedProfiles?.length === 0 && selectedTests?.length === 0 ||
                    createPackageSpinner
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                    }`}
                  disabled={
                    !packageNameValid ||
                    !defaultMrpValid ||
                    selectedProfiles?.length === 0 && selectedTests?.length === 0 ||
                    createPackageSpinner
                  }
                >
                  {createPackageSpinner ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Spinner className="w-5 h-5" color="blue" />
                    </div>
                  ) : (
                    "Create Package"
                  )}
                </button>
              </div>
            </div>
          </div>
          <AnimatePresence>
            {showModal && (
              <motion.div
                className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="">
                  <h1 className="text-black text-xl pt-4 font-book font-bold text-center">
                    Package created successfully!
                  </h1>
                  <button
                    className="bg-[#2F374B] text-white active:bg-blueGray-600 text-sm font-bold uppercase px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mt-4"
                    onClick={toggleModal}
                  >
                    OK
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Flex>
  );
}
