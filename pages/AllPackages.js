import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { DataContext } from "../store/GlobalState";
import Swal from "sweetalert2";
import { successToast, errorToast } from "../components/toast/Toast";
import { Tooltip } from "@material-tailwind/react";
import {
  Breadcrumbs,
  Crumb,
} from "components/breadcrumb/breadcrumb.styled";
import { HouseIcon } from "components/icons/breadcrumb/house-icon";
import { Text } from "@nextui-org/react";
import { Spinner } from "@material-tailwind/react";
import Aos from "aos";
import "aos/dist/aos.css";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import excel from "../public/excel.png"
import Image from "next/image";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function AllLandingPages() {
  const [packages, setPackages] = useState([]);
  const [singlePackage, setSinglePackage] = useState([]);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [editedData, setEditedData] = useState({
    title: "",
    defaultMrp: "",
    profiles: "",
    tests: "",
  });

  const { state } = useContext(DataContext);
  const { auth } = state;
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [ViewModalOpen, setViewModalOpen] = useState(false);
  const [active, setActive] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [tests, setTests] = useState([]);
  const [selectedProfiles, setSelectedProfiles] = useState([]);
  const [selectedTests, setSelectedTests] = useState([]);
  const [searchTest, setSearchTest] = useState("");
  const [searchEditProfile, setSearchEditProfile] = useState("");
  const [packageCount, setPackageCount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdatePackageLoading, setIsUpdatePackageLoading] = useState(false);
  const [ViewTestModalOpen, setViewTestModalOpen] = useState(false);
  const [getProfileTest, setGetProfileTest] = useState([])
  const [excelPackage, setExcelPackage] = useState([]);
  useEffect(() => {
    Aos.init();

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

  const handleProfileSelection = (profileId) => {
    setSelectedProfiles((prevSelectedProfiles) => {
      if (prevSelectedProfiles.includes(profileId)) {
        return prevSelectedProfiles.filter((id) => id !== profileId);
      } else {
        return [...prevSelectedProfiles, profileId];
      }
    });
  };

  const handleTestSelection = (testId) => {
    setSelectedTests((prevSelectedTests) => {
      if (prevSelectedTests.includes(testId)) {
        return prevSelectedTests.filter((id) => id !== testId);
      } else {
        return [...prevSelectedTests, testId];
      }
    });
  };
  const openEditModal = (packagez) => {
    // Set initial data in the modal, e.g., the current landing page data
    setSelectedPackages(packagez._id);
    fetchPackageById(packagez._id);
    setSelectedTests(packagez.tests);
    if (packagez.profiles != null) {
      setSelectedProfiles(
        packagez.profiles
          ? packagez.profiles.map((profile) => profile._id)
          : packagez.profiles
      );
    }
    setEditedData({
      title: packagez.title,
      defaultMrp: packagez.defaultMrp,
    });
    setIsEditModalOpen(true);
  };
  const handleViewModal = (id) => {
    setViewModalOpen(true);
    fetchPackageById(id);
  };

  const fetchPackageById = async (id) => {
    try {
      const response = await axios.get(`/api/package/${id}`);
      if (response.data.success) {
        setPackageCount(response.data.testsCount);
        setSinglePackage(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  const fetchPackages = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/getPackages");
      if (response.data.success) {
        setPackages(response.data.data);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };
  useEffect(() => {
    // Fetch packages when the component mounts
    fetchPackages();
    fetchPackageForExcel();
  }, []);

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedPackages(null);
    setSearchTest("");
    setSearchEditProfile("");
  };

  const closeViewModal = () => {
    setViewModalOpen(false);
    setIsUpdatePackageLoading(false);
  };

  const handleEditPackage = async () => {
    setIsUpdatePackageLoading(true);
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      const profileIds = selectedProfiles; // handleTestSelection
      const TestsIds = selectedTests;

      const response = await axios.post("/api/editPackage", {
        id: selectedPackages,
        title: editedData.title,
        defaultMrp: editedData.defaultMrp,
        profiles: profileIds,
        tests: TestsIds,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });

      if (response.data.status == 400) {
        errorToast(response.data.error);
      }

      if (response.data.success) {
        // Update the packages state with the edited package
        successToast("Package updated successfully");
        setPackages((prevPackages) =>
          prevPackages.map((packagez) =>
            packagez._id === response.data.data._id
              ? response.data.data
              : packagez
          )
        );

        // Close the View modal
        closeEditModal();
        fetchPackages();
      } else {
        // Handle error response
        errorToast(response.data.message)
        setIsUpdatePackageLoading(false);
      }
    } catch (error) {
      console.error("Error editing package:", error);
    } finally {
      setIsUpdatePackageLoading(false);
    }
  };

  const handleDeletePackage = async (packageId) => {
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }

      const packageToDelete = packages.find(
        (packagez) => packagez._id === packageId
      );
      const packageTitle = packageToDelete.title;
      // Make API call to deletePackage
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You want to delete this Package?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });
      if (result.isConfirmed) {
        // Make API call to deletePackage
        const response = await axios.post("/api/deletePackage", {
          id: packageId,
          userId: auth.user.userId,
          userName: auth.user.userName,
          title: packageTitle,
        });

        if (response.data.success) {
          // Remove the deleted package from the packages state
          setPackages((prevPackages) =>
            prevPackages.filter((packagez) => packagez._id !== packageId)
          );
          Swal.fire({
            title: "Deleted!",
            text: "Package has been deleted.",
            icon: "success",
          });
        } else {
          // Handle error response
          console.error("Error deleting package:", response.data.error);
          Swal.fire({
            title: "Error!",
            text: `Failed to delete package: ${response.data.error}`,
            icon: "error",
          });
        }
      }
    } catch (error) {
      console.error("Error deleting package:", error);
    }
  };

  // search Test Edit
  const filteredTests = tests.filter((test) =>
    test.test.toLowerCase().includes(searchTest.toLowerCase())
  );

  //search Edit profile

  const filteredEditProfile = profiles.filter((profile) =>
    profile.name.toLowerCase().includes(searchEditProfile.toLowerCase())
  );


  // search
  const filteredPackages = packages.filter((packageItem) =>
    packageItem.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const handleSearchChange = (newSearchTerm) => {
    setSearchQuery(newSearchTerm);
    // Reset the active page to 1 when the search query changes
    setActive(1);
  };

  //pagination
  const itemsPerPage = 7; // Number of items to display per page
  const totalPages = Math.ceil(filteredPackages.length / itemsPerPage);

  const paginatedPackages = filteredPackages.slice(
    (active - 1) * itemsPerPage,
    active * itemsPerPage
  );

  const handleChange = (event, page) => {
    setActive(page); // Update the current page when pagination changes
  };

  const handleViewTestModal = (id) => {
    const FindProfiletest = profiles.find((test) => test._id === id);
    setGetProfileTest(FindProfiletest.tests)
    setViewTestModalOpen(true);
    // fetchProfileById(id);
  };
  const handleClose = () => {
    setViewTestModalOpen(false);
  }

  const fetchPackageForExcel = async () => {
    try {
      const response = await axios.get(`/api/package/getPackageForExcel`);
      if (response.data.status == 200) {
        setExcelPackage(response?.data?.data);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  const packageExcelDownload = () => {
    try {
      const transformedData = excelPackage.map(pack => ({
        name: `${pack?.title} (${pack?.profileTestCount})`,
        mrp: pack?.defaultMrp,
        profiles: pack?.profiles?.map(profile => `${profile.name} (${profile.profileTestCount})`).join(', '),
        subtest: pack?.profiles?.flatMap((prof) => prof?.tests.map((test) => test.test)).join(', '),
        tests: pack?.tests.map(test => test.test).join(', ')
      }));
      const worksheet = XLSX.utils.json_to_sheet(transformedData);

      worksheet['!cols'] = [
        { wch: 30 },
        { wch: 10 },
        { wch: 80 },
        { wch: 80 },
        { wch: 80 },
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Packages');

      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      });

      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      saveAs(blob, 'Packages.xlsx');
    } catch (error) {
      console.error('Error generating Excel file', error);
    }
  }

  return (
    <>
      <div className="pt-3 pl-10">
        <Breadcrumbs>
          <Crumb>
            <HouseIcon />
            <Link legacyBehavior href={"/dashboard"}>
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
              Packages
            </a>
          </Crumb>
        </Breadcrumbs>
      </div>
      <div className="flex justify-between rounded-t mb-0 px-4 pl-8  border-0 pb-3">
        <div className="flex justify-between">
          <div className="relative w-full  px-4 max-w-full flex-grow flex-1">
            <h3 className=" pt-2  md:text-lg text-start tracking-wide font-semibold">
              Packages{" "}
            </h3>
          </div>
        </div>
        <div className="pr-6">
          <div className="flex items-center">
            <Image alt="excel-image" src={excel} className=' w-[2.5rem] mr-2 right-0 h-[2.5rem]'
              onClick={() => packageExcelDownload()}
            />
            <Link href="/Packages">
              <button className="btn-style-1 w-full  px-4 font-normal rounded-sm">
                Create Package +
              </button>
            </Link>
          </div>
        </div>
      </div>
      <div
        className="border  rounded-md mx-4 md:mx-10 px-4 pb-3 mb-4"
        data-aos="fade-up"
        data-aos-duration="800"
      >
        <div className="flex flex-col md:flex-row justify-between pb-1 pt-3  ">
          <div className="relative pb-3 md:w-48  flex items-center ">
            <input
              className="appearance-none border w-48 md:w-52 rounded-sm text-sm py-3 px-1 md:px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="username"
              type="text"
              placeholder={searchQuery ? "" : "Search package"}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {searchQuery ? null : (
              <div className="absolute md:block hidden  right-0">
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

          <div className="flex md:mt-0 md:justify-end mt-1 md:w-full w-96">
            <Stack spacing={2}>
              <Pagination count={totalPages} page={active}
                onChange={handleChange} />
            </Stack>
          </div>
        </div>
        <div className="block  border  rounded-lg  overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-black dark:text-gray-400">
            <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Sr.No
                </th>
                <th scope="col" className="px-2 py-3">
                  Title
                </th>
                <th scope="col" className="px-6 py-3" colSpan={3}>
                  {" "}
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedPackages && paginatedPackages.length > 0 ? (
                paginatedPackages.map((packagez, i) => (
                  <tr key={i} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                    <td className="px-6 py-3">
                      <span className={" font-medium"}>
                        <h1>{i + 1 + (active - 1) * itemsPerPage}</h1>
                      </span>
                    </td>
                    <td className="pr-12  py-3 w-8/12 overflow-hidden">
                      {packagez.title}
                    </td>
                    <td className="px-1 py-3">
                      <Tooltip
                        content="View"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => handleViewModal(packagez._id)}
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
                    <td className="px-1 py-3">
                      <Tooltip
                        content="Edit"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => openEditModal(packagez)}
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
                    <td className="px-1 py-3">
                      <Tooltip
                        content="Delete"
                        animate={{
                          mount: { scale: 1, y: 0 },
                          unmount: { scale: 0, y: 25 },
                        }}
                      >
                        <svg
                          onClick={() => handleDeletePackage(packagez._id)}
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
                    className="text-center border-t-0 py-4 border-l-0 border-r-0 whitespace-nowrap"
                    colSpan={3}
                  >
                    {isLoading === true ? (
                      <div className="flex justify-center items-center">
                        {" "}
                        <Spinner className="text-center" color="green" />
                      </div>
                    ) : (
                      <h2>No Packages Found</h2>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && singlePackage && (
          <motion.div
            className="fixed top-0 left-0 w-full h-full overflow-y-scroll items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="modal-container md:ml-[23%]  rounded-xl justify-center md:w-[75%]  bg-white mt-[2%] md:mt-10 overflow-y-auto">
              <h1 className=" md:text-2xl rounded-sm  text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2">Edit package</h1>
              {/* Package Name */}
              <div className="p-6">
                <label className="block mt-1 font-bold w-full md:w-2/12">
                  Package Name{" "}
                </label>
                <div className="flex">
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
                </div>
                {/* Mrp */}
                <label className="block mt-1 font-bold w-2/12">Mrp</label>
                <div className="flex mt-4">
                  <input
                    type="text"
                    placeholder="Enter Package Price"
                    value={editedData.defaultMrp}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        defaultMrp: e.target.value,
                      })
                    }
                    className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
                {/* Profile */}
                <div className="grid grid-cols-1 gap-4 md:mt-3">
                  <div className="flex flex-col md:flex-row justify-between  md:items-center">
                    <h2 className="p-2 font-bold md:mt-4">Select Profiles</h2>
                    <div className="relative md:pt-4  pb-1 flex w-56 items-center">
                      <input
                        className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="username"
                        type="text"
                        placeholder={searchQuery ? "" : "Search Profile"}
                        value={searchEditProfile}
                        onChange={(e) => setSearchEditProfile(e.target.value)}
                      />
                      {searchEditProfile ? null : (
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

                  <div className=" border-slate-100 border-2 max-h-56 h-56 px-5 rounded-sm overflow-y-auto custom-scrollbar">
                    <div className="p-5 ">
                      {filteredEditProfile && filteredEditProfile.length > 0 ? (
                        filteredEditProfile.map((profile) => (
                          <div key={profile._id} className="mb-2">
                            <span className="flex items-center space-x-2">
                             <label type="">
                              <input
                                type="checkbox"
                                checked={selectedProfiles.includes(profile._id)}
                                onChange={() =>
                                  handleProfileSelection(profile._id)
                                }
                                className="mr-3 bg-white"
                              />
                              <span className="text-sm">{`${profile.name} (${profile.tests.length})`}</span>
                             </label>
                              <svg
                                onClick={() => handleViewTestModal(profile._id)}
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
                  </div>
                </div>
                {/* Tests */}
                <div className="mt-4 rounded-2xl ">
                  <div className="flex flex-col md:flex-row justify-between  md:items-center">
                    <h2 className="p-2 font-bold md:mt-4">Select Tests</h2>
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

                  <div className=" border-slate-100 border-2 max-h-56 h-56 px-6 py-3 rounded-sm overflow-y-auto custom-scrollbar">
                    {filteredTests && filteredTests.length > 0 ? (
                      filteredTests.map((test) => (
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
                        <h1 className="md:text-xl text-gray-700">No tests found</h1>
                      </div>
                    )}
                  </div>
                </div>
                {/* Add similar inputs for other fields (header, faqs, testimonials, media) */}
                <div className=" gap-6 flex mt-8">
                  <div className=" flex">
                    <button
                      onClick={closeEditModal}
                      className="btn-style-1 w-full px-4 font-normal  rounded-sm">
                      Cancel
                    </button>
                  </div>
                  <div className=" flex">
                    <button
                      onClick={handleEditPackage}
                      className="block relative w-24 btn-style-3 "
                      disabled={isUpdatePackageLoading}
                    >
                      {isUpdatePackageLoading ? (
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
            {ViewTestModalOpen && (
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {ViewModalOpen && singlePackage && (
          <motion.div
            className="fixed top-0 left-0 w-full h-full overflow-y-scroll items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="modal-container mx-auto rounded-xl justify-center w-full md:w-[60%] bg-white p-8 md:ml-[25%] mt-12 md:mt-[4%] overflow-y-auto">
              <h1 className="mb-4 font-bold text-xl">View Package</h1>
              <div className="flex ">
                <label className=" font-bold text-sm mb-4 w-16">
                  Title:{" "}
                </label>
                <div className="flex gap-1">
                  <p className="text-sm ml-6 w-9/12">{singlePackage.title} </p>
                  <Tooltip
                    content="Total number of test in profiles"
                    animate={{
                      mount: { scale: 1, y: 0 },
                      unmount: { scale: 0, y: 25 },
                    }}
                    className="z-50"
                  >
                    <span className="pt-1 text-sm">
                      ({packageCount ? packageCount : 0})
                    </span>
                  </Tooltip>
                </div>
              </div>
              <div className="flex ">
                <label className=" font-bold text-sm mb-4 w-16">Mrp: </label>
                <p className="text-sm ml-6">
                  &#8377; {singlePackage.defaultMrp}
                </p>
              </div>
              <div className=" md:mt-2 h-24 overflow-y-auto custom-scrollbar md:h-full">
                {singlePackage.profiles && singlePackage.profiles.length > 0 && (
                  <div className="flex">
                    <label className=" font-bold text-sm mb-4 w-16 mt-4">
                      Profiles:{" "}
                    </label>
                    <div className="ml-6 flex  flex-wrap">
                      {singlePackage.profiles.map((profile, index) => (
                        <div
                          className="flex border-black border p-2 mr-2  mt-2"
                          key={index}
                        >
                          <p className="text-sm text-black">{profile.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {/* tests */}
              <div className="h-48 mt-10 md:mt-2 overflow-y-auto custom-scrollbar md:h-full">
                {singlePackage.tests && singlePackage.tests.length > 0 && (
                  <div className="flex mt-2">
                    <label className=" font-bold text-sm mb-4 w-16 mt-4">
                      Tests:{" "}
                    </label>
                    <div className="ml-6 flex flex-wrap">
                      {singlePackage.tests.map((test, index) => (
                        <div
                          className="flex border-black border p-2 mr-2  mt-2"
                          key={index}
                        >
                          <p className="text-sm text-black">{test.test}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {/* Cancle Button */}
              <div className="flex  md:mt-5 mt-5 gap-6 justify-end text-center">
                <button
                  onClick={closeViewModal}
                  className="btn-style-1  px-4 font-normal rounded-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
