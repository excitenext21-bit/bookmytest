import Link from "next/link";
import React, {
    useState,
    useEffect,
    useRef,
    Fragment,
    useContext,
} from "react";
import { postData } from "../utils/fetchData";
import { successToast, errorToast } from "../components/toast/Toast";
import { Dialog, Transition } from "@headlessui/react";
import { Tooltip } from "@material-tailwind/react";
import { Button, IconButton } from "@material-tailwind/react";
import { ArrowRightIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { DataContext } from "../store/GlobalState";
import { useRouter } from "next/router";
import { Spinner } from "@material-tailwind/react";
import { Breadcrumbs, Crumb } from "../components/breadcrumb/breadcrumb.styled";
import { HouseIcon } from "../components/icons/breadcrumb/house-icon";
import { Text } from "@nextui-org/react";
import Aos from "aos";
import "aos/dist/aos.css";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';

export default function thyrocarePassword() {
    const initialState = { userName: "", password: "", email: "" };
    const [userData, setUserData] = useState(initialState);
    const [userInformation, setUserInformation] = useState([]);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [deletingUserId, setDeletingUserId] = useState(null);
    const { userName, password, email } = userData;
    const [open, setOpen] = useState(false);
    const [getUser, setGetUser] = useState([]);
    const [selectedPackages, setSelectedPackages] = useState([]);
    const [editedData, setEditedData] = useState({
        userName: "",
        password: "",
    });
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [User, setUser] = useState([]);
    const { state, dispatch } = useContext(DataContext);
    const { auth } = state;
    const router = useRouter();
    const [showpassword, setShowpassword] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [addUserLoading, setAddUserLoading] = useState(false);
    const [updateUserLoading, setUpdateUserLoading] = useState(false);

    const openEditModal = (user) => {
        setSelectedPackages(user);
        setEditedData({
            userName: user.userName,
            password: user.password,
        });

        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedPackages(null);
    };

    useEffect(() => {
        const user = sessionStorage.getItem("user");
        if (!user) {
            router.push("/Admin");
        }
    }, [auth, router]);

    console.log("editedData <<", editedData);

    const handleEditPackage = async () => {
        setUpdateUserLoading(true);
        try {
            const response = await axios.put("/api/credentialApi/updateCredentialapiUser", {
                id: selectedPackages._id,
                userName: editedData.userName,
                password: editedData.password,
            });

            if (response.data.success) {
                successToast(response.data.message);
                setUser((prevPackages) =>
                    prevPackages.map((packagez) =>
                        packagez._id === response.data.data._id
                            ? response.data.data
                            : packagez
                    )
                );
                getUserData();
                closeEditModal();
            } else {
                console.error("Error editing user:", response.data.error);
                setUpdateUserLoading(false);
            }
        } catch (error) {
            console.error("Error editing user:", error);
            errorToast(response.data.message);
        } finally {
            setUpdateUserLoading(false);
        }
    };
    const [active, setActive] = useState(1);
    const [searchValue, setSearchValue] = useState("");

    // const { state, dispatch } = useContext(DataContext);
    // const { auth = {} } = state;

    const handleChangeInput = (e) => {
        const { name, value } = e.target;
        setUserData({ ...userData, [name]: value });
    };

    //Get User
    const getUserData = async () => {
        try {
            setIsLoading(true);
            const response = await axios.get("/api/credentialApi/getCredentialapiUser");
            console.log("response>>>", response);
            if (response.data.success) {
                setGetUser(response.data.data);
                setIsLoading(false);
            }
        } catch (error) {
            console.error("Error fetching packages:", error);
        }
    };
    useEffect(() => {
        Aos.init();

        getUserData();
    }, []);
    console.log("deletingUserId  >>", deletingUserId);

    // Register api fetch
    const handleSubmit = async (e) => {
        e.preventDefault();
        setAddUserLoading(true);
        try {
            const res = await postData("/auth/register", userData);
            console.log(res);
            if (res.msg) {
                setUserInformation([...userInformation, userData]);
                setUserData(initialState);
                successToast(res.msg);
                setOpen(false);
                getUserData();
                console.log(userInformation);
            } else {
                errorToast(res.err);
                setAddUserLoading(false);
            }
        } catch {
            console.log("Error to add User");
        } finally {
            setAddUserLoading(false);
        }
    };

    // const handleEditClick = (_id) => {
    //   try {

    //     const editUsers = userInformation.find((element) => {
    //       return element._id === _id;
    //     });
    //     setUserData(editUsers);
    //   } catch (error) {
    //     console.error('Error deleting user:', error.message);
    //     errorToast('Error updating user. Please try again.');
    //   }
    // };

    //Delete Api
    const handleDeleteUser = async (id) => {

        // handleConfirmDelete();
    };

    const handleConfirmDelete = async (id) => {
        try {
            // console.log("delId >>",id);
            setDeletingUserId(id);
            const result = await Swal.fire({
                title: "Are you sure?",
                text: "You want to delete this User?",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, delete it!",
            });
            if (result.isConfirmed) {
                const response = await fetch(`/api/user/deleteUser/${id}`, {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
                console.log("response>>", response);
                if (response.status === 200) {
                    Swal.fire({
                        title: "Deleted!",
                        text: "Test has been deleted.",
                        icon: "success",
                    });
                    getUserData();
                } else {
                    console.error("Failed to delete user:", data.error);
                    errorToast(data.error);
                    console.error(
                        "Failed to delete user. Server returned:",
                        response.status,
                        response.statusText
                    );
                    errorToast("Failed to delete user. Please try again.");
                    Swal.fire({
                        title: "Error",
                        text: "Failed to delete the file. Please try again.",
                        icon: "error",
                    });
                }
            }
        } catch (error) {
            console.error("Error deleting user:", error.message);
            errorToast("Error deleting user. Please try again.");
        }
    };

    const handleCancelDelete = () => {
        setShowConfirmation(false);
    };

    console.log("getUser>>", getUser);
    const cancelButtonRef = React.useRef();

    const handleAddUserClick = () => {
        setOpen(true);
        setAddUserLoading(false);
    };

    const handleCloseModal = () => {
        setOpen(false);
        setUserData("")

    };
    // const filteredUsers = getUser.filter((user) =>
    //     user.userName.toLowerCase().includes(searchValue.toLowerCase())
    // );
    // const handleSearchTermChange = (newSearchTerm) => {
    //     setSearchValue(newSearchTerm);
    //     setActive(1);
    // };
    //Add pagination
    // const renderPageButtons = () => {
    //     if (getUser.length === 0) {
    //         // If there is no data, return null or an empty array
    //         return null;
    //     }

    //     const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    //     const visiblePages = 3; // Adjust this value as needed

    //     let startPage, endPage;

    //     if (totalPages <= visiblePages) {
    //         startPage = 1;
    //         endPage = totalPages;
    //     } else {
    //         if (active <= Math.ceil(visiblePages / 2)) {
    //             startPage = 1;
    //             endPage = visiblePages;
    //         } else if (active + Math.floor(visiblePages / 2) >= totalPages) {
    //             startPage = totalPages - visiblePages + 1;
    //             endPage = totalPages;
    //         } else {
    //             startPage = active - Math.floor(visiblePages / 2);
    //             endPage = active + Math.floor(visiblePages / 2);
    //         }
    //     }

    //     const pageButtons = [];

    //     for (let i = startPage; i <= endPage; i++) {
    //         pageButtons.push(
    //             <Button key={i} {...getItemProps(i)}>
    //                 {i}
    //             </Button>
    //         );
    //     }

    //     if (endPage < totalPages) {
    //         // Add an ellipsis for remaining pages
    //         pageButtons.push(<span key="ellipsis">...</span>);
    //         pageButtons.push(
    //             <Button key={totalPages} {...getItemProps(totalPages)}>
    //                 {totalPages}
    //             </Button>
    //         );
    //     }

    //     return pageButtons;
    // };
    // const itemsPerPage = 8;
    // const totalUsers = filteredUsers.length;
    // const totalPages = Math.ceil(totalUsers / itemsPerPage);

    // const getItemProps = (index) => ({
    //     variant: active === index ? "filled" : "text",
    //     color: "gray",
    //     onClick: () => setActive(index),
    //     className: " border-2 rounded-full border-gray-500 bg-slate-300",
    // });

    // const next = () => {
    //     if (active === totalPages) return;
    //     setActive(active + 1);
    // };

    // const prev = () => {
    //     if (active === 1) return;
    //     setActive(active - 1);
    // };
    // const handleChange = (event, page) => {
    //     setActive(page); // Update the current page when pagination changes
    // };

    // const startIndex = (active - 1) * itemsPerPage;
    // const endIndex = Math.min(startIndex + itemsPerPage, totalUsers);

    //show password
    const showpasswordicon = () => {
        setShowpassword(!showpassword);
    };

    return (
        <>
            {auth.user && auth.user.role == 1 ?

                <div className=" w-11/12 ml-auto   mr-auto items-center mt-[25px]">
                    <div className="flex justify-between ">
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
                                    Users
                                </a>
                            </Crumb>
                        </Breadcrumbs>
                        {/* <button
              className="btn-style-1 px-3 font-normal  text-sm rounded-sm"
              onClick={handleAddUserClick}
            >
              Add User +
            </button> */}
                    </div>
                    {/* <div className="w-full flex ">
                        <AnimatePresence>
                            {open && (
                                <motion.div
                                    className="fixed top-0 left-0 w-full h-full overflow-y-auto custom-scrollbar  items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >

                                    <div className="mt-32 md:mt-32 md:ml-[25%] bg-white max-w-full w-full md:w-2/4 shadow-black rounded-xl">
                                        <div>
                                            <h2 className=" md:text-2xl text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2">
                                                Register
                                            </h2>
                                            <div className=" flex justify-center items-center">
                                                <form
                                                    className=" w-full mx-4 my-3"
                                                    onSubmit={handleSubmit}
                                                >
                                                    <div className="mb-4">
                                                        <label
                                                            className="block text-gray-700 text-sm font-bold mb-2"
                                                            htmlFor="username"
                                                        >
                                                            Username
                                                        </label>
                                                        <input
                                                            className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                            id="username"
                                                            name="userName"
                                                            value={userName}
                                                            onChange={handleChangeInput}
                                                            type="text"
                                                            placeholder="Enter Username"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="mb-4">
                                                        <label
                                                            className="block text-gray-700 text-sm font-bold mb-2"
                                                            htmlFor="username"
                                                        >
                                                            Email
                                                        </label>
                                                        <input
                                                            className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                            id="email"
                                                            name="email"
                                                            value={email}
                                                            onChange={handleChangeInput}
                                                            type="text"
                                                            placeholder="Enter Email"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="relative mb-2">
                                                        <label
                                                            className="block text-gray-700 text-sm font-bold mb-2"
                                                            htmlFor="password"
                                                        >
                                                            Password
                                                        </label>
                                                        <input
                                                            className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline w-full"
                                                            id="password"
                                                            type={showpassword ? "password" : "text"}
                                                            name="password"
                                                            value={password}
                                                            onChange={handleChangeInput}
                                                            placeholder="Enter Password"
                                                            required
                                                        />
                                                        <div className=" absolute  top-10 end-4 cursor-pointer">
                                                            {showpassword ? (
                                                                <svg
                                                                    onClick={showpasswordicon}
                                                                    width="20px"
                                                                    height="20px"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <g
                                                                        id="SVGRepo_bgCarrier"
                                                                        strokeWidth="0"
                                                                    ></g>
                                                                    <g
                                                                        id="SVGRepo_tracerCarrier"
                                                                        strokeLinecap="round"
                                                                        stroke-linejoin="round"
                                                                    ></g>
                                                                    <g id="SVGRepo_iconCarrier">
                                                                        {" "}
                                                                        <path
                                                                            d="M15.0007 12C15.0007 13.6569 13.6576 15 12.0007 15C10.3439 15 9.00073 13.6569 9.00073 12C9.00073 10.3431 10.3439 9 12.0007 9C13.6576 9 15.0007 10.3431 15.0007 12Z"
                                                                            stroke="#454545"
                                                                            strokeWidth="1.2"
                                                                            strokeLinecap="round"
                                                                            stroke-linejoin="round"
                                                                        ></path>{" "}
                                                                        <path
                                                                            d="M12.0012 5C7.52354 5 3.73326 7.94288 2.45898 12C3.73324 16.0571 7.52354 19 12.0012 19C16.4788 19 20.2691 16.0571 21.5434 12C20.2691 7.94291 16.4788 5 12.0012 5Z"
                                                                            stroke="#454545"
                                                                            strokeWidth="1.2"
                                                                            strokeLinecap="round"
                                                                            stroke-linejoin="round"
                                                                        ></path>{" "}
                                                                    </g>
                                                                </svg>
                                                            ) : (
                                                                <svg
                                                                    onClick={showpasswordicon}
                                                                    width="20px"
                                                                    height="20px"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <g
                                                                        id="SVGRepo_bgCarrier"
                                                                        strokeWidth="0"
                                                                    ></g>
                                                                    <g
                                                                        id="SVGRepo_tracerCarrier"
                                                                        strokeLinecap="round"
                                                                        stroke-linejoin="round"
                                                                    ></g>
                                                                    <g id="SVGRepo_iconCarrier">
                                                                        {" "}
                                                                        <path
                                                                            d="M2.99902 3L20.999 21M9.8433 9.91364C9.32066 10.4536 8.99902 11.1892 8.99902 12C8.99902 13.6569 10.3422 15 11.999 15C12.8215 15 13.5667 14.669 14.1086 14.133M6.49902 6.64715C4.59972 7.90034 3.15305 9.78394 2.45703 12C3.73128 16.0571 7.52159 19 11.9992 19C13.9881 19 15.8414 18.4194 17.3988 17.4184M10.999 5.04939C11.328 5.01673 11.6617 5 11.9992 5C16.4769 5 20.2672 7.94291 21.5414 12C21.2607 12.894 20.8577 13.7338 20.3522 14.5"
                                                                            stroke="#454545"
                                                                            strokeWidth="1.224"
                                                                            strokeLinecap="round"
                                                                            stroke-linejoin="round"
                                                                        ></path>{" "}
                                                                    </g>
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>

                                        <div className=" px-4 pb-6 flex md:justify-end gap-3 md:gap-3  sm:px-6">
                                            <button
                                                type="button"
                                                className=" me-2 bg-white px-4 btn-style-1  text-sm font-semibold text-gray-900 "
                                                onClick={handleCloseModal}
                                                ref={cancelButtonRef}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"

                                                className={`btn-style-3 w-28 relative  px-6 font-semibold text-base ${!userName || !email || !password ? "opacity-50 cursor-not-allowed"
                                                    : ""}`}
                                                onClick={handleSubmit}
                                                disabled={addUserLoading || !userName || !email || !password}
                                            >
                                                {addUserLoading ? (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <Spinner className="w-5 h-5" color="blue" />
                                                    </div>
                                                ) : (
                                                    "Save"
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div> */}
                    <div className="border  rounded-md px-4  mb-4 mt-4 py-4" data-aos="fade-up"
                        data-aos-duration="800">
                        {/* <div className="flex justify-between flex-col md:flex-row pb-2 ">
                            <div className="relative w-52 flex items-center">
                                <input
                                    className="appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    id="username"
                                    type="text"
                                    placeholder={searchValue ? "" : "Search Users"}
                                    value={searchValue}
                                    onChange={(e) => handleSearchTermChange(e.target.value)}
                                />
                                {searchValue ? null : (
                                    <div className="absolute md:block hidden right-2 pr-3">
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
                            <div className="flex items-center mt-2 md:mt-0 gap-8">
                                <Stack spacing={2}>
                                    <Pagination count={totalPages} page={active} size="small" // Controlled component: provide the current page
                                        onChange={handleChange} />
                                </Stack>
                            </div>
                        </div> */}



                        <div className="relative flex flex-col min-w-0 break-words w-full mb-6 border rounded-lg ">
                            <div className=" border block  w-full rounded-lg overflow-x-auto  ">
                                <table className="w-full text-sm text-left  rtl:text-right text-black dark:text-gray-400 rounded-lg">
                                    <thead className="text-sm text-white capitalize bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th scope="col" className="md:px-6 pr-2 pl-6  py-3">
                                                Sr.no
                                            </th>
                                            <th scope="col" className="px-6 py-3">
                                                Username
                                            </th>
                                            <th scope="col" className="px-6 py-3" >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {getUser && getUser.length > 0 ? (
                                            getUser.map((user, index) => {
                                                return (
                                                    <tr key={user._id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                                        <td className="px-6 py-3">
                                                            {index + 1}
                                                        </td>
                                                        <td
                                                            key={user?._id}
                                                            className=" px-6 py-3 "
                                                        >
                                                            {user?.userName}
                                                        </td>
                                                        <td className="px-6 py-3  ">
                                                            <Tooltip
                                                                content="Edit"
                                                                animate={{
                                                                    mount: { scale: 1, y: 0 },
                                                                    unmount: { scale: 0, y: 25 },
                                                                }}
                                                            >
                                                                <svg
                                                                    onClick={() => openEditModal(user)}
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
                                                        {showConfirmation && (
                                                            <div className="fixed inset-0 z-10 overflow-y-auto">
                                                                <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                                                                    <div
                                                                        className="fixed inset-0 transition-opacity"
                                                                        aria-hidden="true"
                                                                    >
                                                                        <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                                                                    </div>

                                                                    <span
                                                                        className="hidden sm:inline-block sm:align-middle sm:h-screen"
                                                                        aria-hidden="true"
                                                                    >
                                                                        &#8203;
                                                                    </span>

                                                                    <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                                                                        <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                                                            <div className="sm:flex sm:items-start">
                                                                                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                                                                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                                                        Are you sure?
                                                                                    </h3>
                                                                                    <div className="mt-2">
                                                                                        <p className="text-sm text-gray-500">
                                                                                            Do you really want to delete this user?
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                                                            <button
                                                                                // onClick={() => handleConfirmDelete(user._id)}
                                                                                type="button"
                                                                                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-500 text-base font-medium text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                                                                            >
                                                                                Delete
                                                                            </button>
                                                                            <button
                                                                                onClick={handleCancelDelete}
                                                                                type="button"
                                                                                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                                                            >
                                                                                Cancel
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </tr>
                                                );
                                            })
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
                                                        <h1> No User Found </h1>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Edit Modal User */}
                    <div className="w-full flex">
                        <AnimatePresence>
                            {isEditModalOpen && (
                                <motion.div
                                    className="fixed top-0 left-0 w-full h-full overflow-y-auto custom-scrollbar items-center justify-center bg-opacity-95 bg-[#EDEDEC] z-50"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <div className=" mx-a max-w-full  md:w-2/4 modal-container w-full md:ml-[25%]  md:mt-[10%] rounded-xl justify-center  bg-white mt-40">
                                        <h2 className="md:text-xl text-start tracking-wider font-semibold bg-[#2f313a] dark:bg-gray-700 dark:text-gray-400  text-white px-4 py-2 rounded-t-xl">
                                            Edit  User
                                        </h2>
                                        <div className="px-4 flex-col md:flex-row md:w-full md:space-x-4 py-4 ">
                                            <label className="block mb-2 font-bold">UserName</label>
                                            <input
                                                type="text"
                                                value={editedData.userName}
                                                onChange={(e) =>
                                                    setEditedData({
                                                        ...editedData,
                                                        userName: e.target.value,
                                                    })
                                                }
                                                className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                            />
                                            <label className="block mb-2 font-bold mt-4"> New User Password</label>
                                            <input
                                                type="text"
                                                value={editedData.password}
                                                onChange={(e) =>
                                                    setEditedData({
                                                        ...editedData,
                                                        password: e.target.value,
                                                    })
                                                }
                                                className="w-full appearance-none border rounded-sm text-sm py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                            />
                                            <div className="flex w-full justify-end p-2 mt-4">
                                                <button
                                                    onClick={closeEditModal}
                                                    className="btn-style-1 me-2 bg-white px-4 text-sm font-semibold"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleEditPackage}
                                                    className={`btn-style-3 relative w-24 font-semibold text-base ${updateUserLoading || !editedData.password || !editedData.userName ? "opacity-50 cursor-not-allowed"
                                                        : ""}`}
                                                    disabled={updateUserLoading || !editedData.password || !editedData.userName}
                                                >
                                                    {updateUserLoading ? (
                                                        <div className="absolute  inset-0 flex items-center justify-center">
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
                            )}
                        </AnimatePresence>
                    </div>

                    {/* <p className="text-center text-white  text-xs">&copy;Book My Test</p> */}
                </div>
                : null
            }
        </>
    );
}
