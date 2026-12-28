import React, { useState, useEffect, useContext } from "react";
import { Flex } from "../styles/flex";
import { Button as NextUIButton, Text } from "@nextui-org/react";
import { Breadcrumbs, Crumb } from "../breadcrumb/breadcrumb.styled";
import { HouseIcon } from "../icons/breadcrumb/house-icon";
import { AnimatePresence, motion } from "framer-motion";
import { DataContext } from "../../store/GlobalState";
import axios from "axios";
import Link from "next/link";
import { successToast, errorToast } from "../../components/toast/Toast";
import { Tooltip } from "@material-tailwind/react";
import Swal from "sweetalert2";
import { Spinner } from "@material-tailwind/react";
import Aos from "aos";
import "aos/dist/aos.css";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import excel from "../../public/excel.png"
import Image from "next/image";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function CreateTest() {
  const [testName, setTestName] = useState("");
  const [testID, setTestID] = useState("");
  const [testNameValid, setTestNameValid] = useState(false);
  const [testMrpValid, setTestMrpValid] = useState(false);
  const [testIDValid, setTestIDValid] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tests, setTests] = useState([]);
  const [newTestName, setNewTestName] = useState("");
  const [newTestID, setNewTestID] = useState("");
  const [updatedMrp, setUpdatedMrp] = useState("");
  const [testMrp, setTestMrp] = useState("");
  const [editTestId, setEditTestId] = useState(null); // Track the ID of the test being edited
  const { state, dispatch } = useContext(DataContext);
  const [showModalcreate, setShowModalcreate] = useState(false);
  const { auth } = state;
  const [active, setActive] = useState(1);
  const [searchTest, setSearchTest] = useState("");
  const [selectedTestIds, setSelectedTestIds] = useState([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const itemsPerPage = 7;
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateTestLoading, setIsUpdateTestLoading] = useState(false);
  const [createUpdateTestLoading, setCreateUpdateTestLoading] = useState(false);

  const toggleModal = () => {
    setShowModal(!showModal);
  };

  const handleEditClick = (id) => {
    const handleEditData = tests.find((elem) => {
      return elem._id === id;
    });

    setEditTestId(id);
    setNewTestName(handleEditData.test);
    setNewTestID(handleEditData?.testID)
    setUpdatedMrp(handleEditData.mrp); // Set the initial value for the mrp
  };

  const closeEdit = () => {
    setEditTestId(null);
    setIsUpdateTestLoading(false);
    setCreateUpdateTestLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreateUpdateTestLoading(true);
    // Check if all validations are true
    if (!testNameValid) {
      console.log("Form is not valid. Please fill in all fields.");
      // errorToast(res.err);
      return;
    }
    try {
      // Ensure that auth.user is available and has a userId
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }

      const response = await axios.post("/api/test/createTest", {
        test: testName,
        testID: testID,
        mrp: testMrp,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });
      if (response.data.status === 400) {
        errorToast(response.data.message);
        setCreateUpdateTestLoading(false);
        // setTestName("");
        // setTestMrp("");
        // setTestID("");
      }
      if (response.status === 201) {
        fetchTests();
        setTestName("");
        setTestMrp("");
        setTestID("");
        setTestNameValid(false);
        setTestMrpValid(false);
        setTestIDValid(false);
        successToast("Test created successfully");
      }
    } catch (error) {
      errorToast("Test not created");
      setCreateUpdateTestLoading(false);
      console.error("Error creating test:", error);
    } finally {
      setCreateUpdateTestLoading(false);
    }
  };
  useEffect(() => {
    Aos.init();

    // Check if auth.user exists before accessing userId
    if (auth.user) {
      console.log("User ID in Auth state:", auth.user.userId);
    } else {
      console.log("User object is not available.");
    }
  }, [auth]);

  useEffect(() => {
    // Fetch tests when the component mounts
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/getTest");
      if (response.data.success) {
        setTests(response.data.data);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  };

  // Function to handle the edit of a test
  const handleEditTest = async (id, isActive) => {
    setIsUpdateTestLoading(true);
    try {
      // setIsUpdateTestLoading(true)
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      const response = await axios.put("/api/test/editTest", {
        id,
        updatedTest: newTestName,
        testID: newTestID,
        updatedMrp,
        isActive: true,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });
      if (response.data.success) {
        // If edit is successful, fetch updated tests
        fetchTests();
        setEditTestId(false); // Clear the edit mode
        successToast("Test updated successfully");
        // setIsUpdateTestLoading(false)
      } else {
        errorToast(response?.data?.message)
        // Handle the case when the test is not found
        console.error("Test not found");
      }
    } catch (error) {
      errorToast("please Enter valid MRP");
      console.error("Error updating test:", error);
    } finally {
      setIsUpdateTestLoading(false);
    }
  };

  const CreateTestModal = () => {
    setShowModalcreate(!showModalcreate);
  };
  const CreateTestModalCancel = () => {
    setShowModalcreate(false);
    setTestName("");
    setTestID("");
    setTestMrp("");
  };

  // Function to handle the deletion of a test
  const handleDeleteTest = async (id) => {
    try {
      if (!auth.user || !auth.user.userId) {
        console.log("User not available");
        return;
      }
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You want to delete this Test?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });
      if (result.isConfirmed) {
        const response = await axios.delete(
          `api/test/deleteTest?id=${id}&userId=${auth.user.userId}&userName=${auth.user.userName}`
        );
        if (response?.data?.success) {
          Swal.fire({
            title: "Deleted!",
            text: "Test has been deleted.",
            icon: "success",
          });
          fetchTests();
        } else {
          Swal.fire({
            title: "Error",
            text: "Failed to delete the file. Please try again.",
            icon: "error",
          });
          // Handle the case when the test is not found
          console.error("Test not found");
        }
      }
    } catch (error) {
      console.error("Error deleting test:", error);
    }
  };

  const handleTestNameChange = (e) => {
    const value = e.target.value;
    setTestName(value);
    setTestNameValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  const handleTestMrpChange = (e) => {
    const value = e.target.value;
    setTestMrp(value);
    setTestMrpValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  const handleTestIDChange = (e) => {
    const value = e.target.value;
    setTestID(value);
    setTestIDValid(value.trim() !== ""); // Simple validation: Check if it's not empty
  };

  //search
  const filteredTests = tests.filter((test) =>
    test.test.toLowerCase().includes(searchTest.toLowerCase())
  );
  const handleSearchTermChange = (newSearchTerm) => {
    setSearchTest(newSearchTerm);
    setActive(1);
  };

  const handleChange = (event, page) => {
    setActive(page); // Update the current page when pagination changes
  };
  // Calculate the start and end index for the current page
  const startIndex = (active - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const totalPages = Math.ceil(filteredTests.length / itemsPerPage);
  const visibleTests = filteredTests.slice(startIndex, endIndex);
  const allVisibleSelected =
    visibleTests.length > 0 &&
    visibleTests.every((t) => selectedTestIds.includes(t._id));

  const handleToggleTestSelection = (id) => {
    setSelectedTestIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAllVisible = () => {
    const visibleIds = visibleTests.map((t) => t._id);
    if (allVisibleSelected) {
      setSelectedTestIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedTestIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleBulkDeleteTests = async () => {
    if (selectedTestIds.length === 0) return;
    if (!auth.user || !auth.user.userId) {
      errorToast("User session not found");
      return;
    }

    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You want to delete ${selectedTestIds.length} selected test(s)?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: `Yes, delete ${selectedTestIds.length} test(s)!`,
    });

    if (!result.isConfirmed) return;

    setIsBulkDeleting(true);
    try {
      const response = await axios.post("/api/test/deleteMultipleTests", {
        ids: selectedTestIds,
        userId: auth.user.userId,
        userName: auth.user.userName,
      });

      if (response?.data?.success) {
        Swal.fire({
          title: "Deleted!",
          text: `${response.data.deletedCount} test(s) have been deleted.`,
          icon: "success",
        });
        setSelectedTestIds([]);
        fetchTests();
      } else {
        Swal.fire({
          title: "Error",
          text: response?.data?.message || "Failed to delete selected tests.",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error deleting selected tests:", error);
      Swal.fire({
        title: "Error",
        text: "Failed to delete selected tests. Please try again.",
        icon: "error",
      });
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const testExcelDownload = () => {
    try {
      const transformedData = tests.map(({ test, mrp, testID }) => ({ test, mrp, testID }));
      const worksheet = XLSX.utils.json_to_sheet(transformedData);

      worksheet['!cols'] = [
        { wch: 30 },
        { wch: 10 },
        { wch: 10 } 
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Tests');

      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      });

      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      saveAs(blob, 'tests.xlsx');
    } catch (error) {
      console.error('Error generating Excel file', error);
    }
  };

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
              Tests
            </a>
          </Crumb>
        </Breadcrumbs>
        <div className="flex items-center justify-between">
          <h3 className="ps-2 pt-2 md:text-lg text-start tracking-wide font-semibold">
            Tests
          </h3>
          <div className="flex items-center">
            <Image alt="excel-image" src={excel} className=' w-[2.5rem] mr-2 right-0 h-[2.5rem]'
              onClick={() => testExcelDownload()}
            />
            <button
              onClick={CreateTestModal}
              className="btn-style-1  px-6 font-normal  text-sm rounded-sm"
            >
              Create Test +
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
        <div className="w-full flex ">
          <AnimatePresence>
            {showModalcreate && (
              <motion.div
                className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mt-1 md:mt-8 bg-white max-w-full w-full md:w-2/4 shadow-black rounded-xl">
                  <h2 className="md:text-2xl rounded-sm text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400 text-white px-4 py-2">
                    Test
                  </h2>
                  <div className="p-5">
                    {/* Form inputs */}
                    <div className="flex flex-col md:flex-col md:w-full ">
                      <div className="md:flex md:flex-col md:w-full">
                        <label
                          className="block text-gray-700 text-sm font-bold mb-2"
                          htmlFor="username"
                        >
                          Test Name
                        </label>
                        <input
                          required
                          type="text"
                          label="Test Name"
                          name="testName"
                          placeholder="Enter Test Name"
                          value={testName}
                          onChange={handleTestNameChange}
                          className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>

                      {/* Test ID */}
                      <div className="md:flex md:flex-col md:w-full mt-5 md:mt-6">
                        <label
                          className="block text-gray-700 text-sm font-bold mb-2"
                          htmlFor="username"
                        >
                          Test ID
                        </label>
                        <input
                          required
                          type="text"
                          label="Test Id"
                          name="testID"
                          placeholder="Enter Test ID"
                          value={testID}
                          onChange={handleTestIDChange}
                          className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>

                      <div className="md:flex md:flex-col md:w-full mt-5 md:mt-6">
                        <label
                          className="block text-gray-700 text-sm font-bold mb-2"
                          htmlFor="username"
                        >
                          Test MRP
                        </label>
                        <input
                          required
                          type="text"
                          label="Test Mrp"
                          name="testMrp"
                          placeholder="Enter Test MRP"
                          value={testMrp}
                          onChange={handleTestMrpChange}
                          className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                      </div>

                    </div>
                    <div className="flex w-full md:w-1/2 gap-2 mt-5 md:space-x-4">
                      <div className="flex">
                        <button
                          onClick={CreateTestModalCancel}
                          className="btn-style-1 w-full px-4 font-normal rounded-sm"
                        >
                          Cancel
                        </button>
                      </div>
                      <div className="flex">
                        <button
                          onClick={handleSubmit}
                          className={`block relative w-28 btn-style-3 px-3 h-6 ${!testNameValid || createUpdateTestLoading || (testID && !testMrp)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                          disabled={
                            !testNameValid || createUpdateTestLoading || (testID && !testMrp)
                          }
                        >
                          {createUpdateTestLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Spinner className="w-5 h-5" color="blue" />
                            </div>
                          ) : (
                            "Create"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* form */}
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
                    Test created successfully!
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
        <div className="border rounded-md px-4 mb-4 mt-4" data-aos="fade-up" data-aos-duration="800">
          <div className="flex flex-col md:justify-between md:flex-row pb-1 pt-3 px-1">
            <div className="relative pt-1 pb-1 flex w-56 items-center">
              <input
                className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="username"
                type="text"
                placeholder={searchTest ? "" : "Search Test"}
                value={searchTest}
                onChange={(e) => handleSearchTermChange(e.target.value)}
              />
              {searchTest ? null : (
                <div className="absolute md:block hidden right-4 pr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 512 512">
                    <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex md:w-full mt-2 md:mt-0 md:justify-end items-center gap-3 flex-wrap">
              {selectedTestIds.length > 0 && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-md">
                  <span className="text-xs font-medium text-red-700">
                    {selectedTestIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTestIds([])}
                    className="text-xs text-gray-600 hover:text-gray-900 underline"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    disabled={isBulkDeleting}
                    onClick={handleBulkDeleteTests}
                    className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                  >
                    {isBulkDeleting
                      ? "Deleting..."
                      : `Delete Selected (${selectedTestIds.length})`}
                  </button>
                </div>
              )}
              <Stack spacing={2}>
                <Pagination count={totalPages} page={active} size="small" onChange={handleChange} />
              </Stack>
            </div>
          </div>
          <div className="relative flex flex-col min-w-0 break-words w-full mb-6 border rounded-lg">
            <div className="block w-full rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-left rtl:text-right text-black dark:text-black">
                <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-4 py-3 w-12">
                      <input
                        type="checkbox"
                        aria-label="Select all visible tests"
                        checked={allVisibleSelected}
                        onChange={handleToggleSelectAllVisible}
                        className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-red-600"
                      />
                    </th>
                    <th scope="col" className="px-6 py-3">Sr.No</th>
                    <th scope="col" className="px-6 py-3">Test</th>
                    <th scope="col" className="px-6 py-3">Price</th>
                    <th scope="col" className="px-6 py-3" colSpan={2}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTests && filteredTests.length > 0 ? (
                    visibleTests.map((test, i) => (
                      <tr
                        key={test._id || i}
                        className={`border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 ${
                          selectedTestIds.includes(test._id) ? "bg-red-50/40" : "bg-white"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label={`Select ${test.test}`}
                            checked={selectedTestIds.includes(test._id)}
                            onChange={() => handleToggleTestSelection(test._id)}
                            className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-red-600"
                          />
                        </td>
                        <td className="px-6 py-3">
                          <span className={"font-medium"}>
                            <h1 key={test._id}>{startIndex + i + 1}</h1>
                          </span>
                        </td>

                        <td className="px-6 py-3">
                          <div className="font-medium w-64 overflow-hidden">
                            <h1 key={test._id}>{test.test}</h1>
                          </div>
                        </td>
                        <td className="px-6 w-48 overflow-hidden py-3">
                          <span className="font-medium">
                            <h1 key={test._id}> &#8377; {test.mrp ? test.mrp : "0"}</h1>
                          </span>
                        </td>
                        <td className="md:px-1 px-3 py-3">
                          <Tooltip
                            content="Edit"
                            animate={{
                              mount: { scale: 1, y: 0 },
                              unmount: { scale: 0, y: 25 },
                            }}
                          >
                            <svg
                              onClick={() => handleEditClick(test._id)}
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
                              onClick={() => handleDeleteTest(test._id)}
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
                        colSpan="6"
                        className="border-t-0  px-6 align-middle text-center border-l-0 border-r-0 text-lg whitespace-nowrap p-4 col-span-4"
                      >
                        {isLoading === true ? (
                          <div className="flex justify-center items-center">
                            {" "}
                            {/* Use flexbox to center content */}
                            <Spinner className="text-center" color="green" />
                          </div>
                        ) : (
                          <h1> No Test Found </h1>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

            </div>
          </div>
        </div>
        <div className="w-full flex">
          <AnimatePresence>
            {editTestId && (
              <motion.div
                className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="rounded-xl justify-center w-full max-w-2xl bg-white">
                  <h1 className="md:text-2xl rounded-sm text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400 text-white px-4 py-2">
                    Edit Test Name
                  </h1>
                  <div className="p-6">
                    <label className="block mb-2 font-bold md:text-lg">
                      Test Name:
                    </label>
                    <input
                      type="text"
                      label="New Test Name"
                      name="newTestName"
                      placeholder="Enter New Test Name"
                      value={newTestName}
                      onChange={(e) => setNewTestName(e.target.value)}
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />

                    {/* Test ID */}
                    <label className="block mb-2 font-bold md:text-lg">
                      Test ID:
                    </label>
                    <input
                      type="text"
                      label="Test ID"
                      name="newTestID"
                      placeholder="Enter Test ID"
                      value={newTestID}
                      onChange={(e) => setNewTestID(e.target.value)}
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />

                    <label className="block mb-2 font-bold mt-4 md:text-lg">
                      Test MRP:
                    </label>
                    <input
                      type="text"
                      label="New Test MRP"
                      name="newTestMrp"
                      placeholder="Enter New Test Mrp"
                      value={updatedMrp}
                      onChange={(e) => setUpdatedMrp(e.target.value)}
                      className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                    <div className="gap-3 flex mt-8">
                      <div className="flex">
                        <button
                          onClick={() => closeEdit()}
                          className="btn-style-1 w-full px-4 font-normal h-6 rounded-sm"
                        >
                          Cancel
                        </button>
                      </div>
                      <div className="flex">
                        <button
                          onClick={() => handleEditTest(editTestId)}
                          className={`block relative w-28 btn-style-3 px-3 h-6 ${!newTestName || isUpdateTestLoading || (newTestID && !updatedMrp)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                          disabled={!newTestName || isUpdateTestLoading}
                        >
                          {isUpdateTestLoading ? (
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
        </div>
      </Flex>
    </>
  );
}
