import React, { useState } from "react";
import Image from 'next/image';
import logo from '../pages/public/logo.png'
import { successToast, errorToast } from "../components/toast/Toast";
import axios from 'axios';
import { useRouter } from 'next/router'
import resetpassword from "../pages/public/resetpassword.jpg";
import { Spinner } from "@material-tailwind/react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
} from "@material-tailwind/react";
import { motion } from "framer-motion";

export default function ResetPassword() {
    const [showpassword, setShowpassword] = useState(true)
    const [confirmedshowpassword, setConfirmedshowpassword] = useState(true)
    const [setNewPassword, setSetNewPassword] = useState("")
    const [repeatNewPassword, setRepeatNewPassword] = useState("")
    const [confirmedPasswordSpinner, setConfirmedPasswordSpinner] = useState(false)

    const showNewpasswordicon = () => {
        setShowpassword(!showpassword)
    }
    const confirmedshowpasswordicon = () => {
        setConfirmedshowpassword(!confirmedshowpassword)

    }
    const containerVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
        exit: { opacity: 0, transition: { ease: "easeInOut" } },
      };

    const router = useRouter();
    const { Id } = router.query;
    // console.log("Id >>", Id);

    let decodedString;
    if (typeof Id === 'string') {
        decodedString = atob(Id);
    }

    const handleNewPassword = async (e) => {
        e.preventDefault();
        setConfirmedPasswordSpinner(true)
        if (setNewPassword !== repeatNewPassword) {
            errorToast("Passwords do not match");
            return;
        }
        try {
            const user = JSON.parse(sessionStorage.getItem('user') || '{}');
            // const userId = user.userId;
            const response = await axios.patch("/api/user/resetPassword", {
                "password": setNewPassword,
                "userId": decodedString
            });
            console.log("response >>", response);
            if (response.data.status === true) {
                successToast(response.data.msg)
                setSetNewPassword("")
                setRepeatNewPassword("")
                // console.log("setRepeatNewPassword");
            } else {
                errorToast(response.data.msg);
                setConfirmedPasswordSpinner(false)
            }
        } catch (error) {
            console.error("Password reset error:", error);
        } finally {
            setConfirmedPasswordSpinner(false)
        }
    };


    return (
        <>
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col items-center justify-center h-screen"
            >
                <div className=" border-red-600  flex w-full  min-h-screen items-center ">
                    <div className="border-red-600 w-full min-h-screen ">
                        <div className="flex">
                            <div className="flex relative md:block hidden z-40 w-6/12 min-h-screen  ">
                                <Image
                                    src={resetpassword}
                                    alt="Login Background Image"
                                    className="rounded-md "
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        margin: "auto",
                                        objectFit: "cover",
                                        overflow: "hidden",
                                        filter: "brightness(0.8)"
                                    }}
                                />
                            </div>
                            <div className="flex  relative z-30 p-2 md:mt-0 mt-[25%] w-full md:w-6/12 ">
                                <div className="flex  w-full bg-white  flex-col justify-center items-center">
                                    <Image
                                        src={logo}
                                        alt="Your Logo"
                                        className="mb-3"
                                        style={{ width: "150px", height: "auto" }}
                                    />
                                    <div className="mb-7 text-xl">
                                        <h1>Reset Your Password</h1>
                                    </div>
                                    <form className=" px-6 md:px-32 w-full">
                                        <div className="mb-7 relative">
                                            <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your New password</label>
                                            <input onChange={(e) => setSetNewPassword(e.target.value)} value={setNewPassword} type={showpassword ? 'password' : 'text'} id="password" placeholder="Your New password" className="shadow-sm bg-white border py-2 border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full px-3 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 dark:shadow-sm-light" />
                                            <div className=" absolute right-3 top-9">
                                                {
                                                    showpassword ? <svg onClick={showNewpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                    </svg>

                                                        : <svg onClick={showNewpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                }
                                            </div>
                                        </div>
                                        <div className="mb-10 relative">
                                            <label htmlFor="repeat-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Repeat password</label>
                                            <input onChange={(e) => setRepeatNewPassword(e.target.value)} value={repeatNewPassword} type={confirmedshowpassword ? 'password' : 'text'} id="repeat-password" placeholder="Repeat password " className="shadow-sm bg-white border py-2 border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 dark:shadow-sm-light" required />
                                            <div className=" absolute right-3 top-9">
                                                {
                                                    confirmedshowpassword ? <svg onClick={confirmedshowpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                    </svg>
                                                        : <svg onClick={confirmedshowpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                        </svg>
                                                }
                                            </div>
                                        </div>
                                        <button onClick={handleNewPassword} type="submit" className="btn-style-4 w-full text-base  font-semibold  rounded-sm">Confirmed Your New Password</button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/* <div className=" border-red-600 bg-gradient-to-r from-purple-500 to-pink-500  flex justify-center items-center h-screen">
                <Card className="w-full max-w-[54rem] flex-row">
                    <CardHeader
                        shadow={false}
                        floated={false}
                        className="m-0 w-5/12 shrink-0 rounded-r-none"
                    >
                        <Image
                            src={resetpassword}
                            alt="Login Background Image"
                            className="rounded-md"
                            style={{
                                width: "100%",
                                height: "100%",
                                margin: "auto",
                                objectFit: "cover",
                                overflow: "hidden",
                                filter: "brightness(0.8)"
                            }}
                        />
                    </CardHeader>
                    <CardBody className="w-full ">
                        <Typography variant="h6" color="gray" className="mb-4 flex justify-center uppercase">
                            <Image
                                src={logo}
                                alt="Your Logo"
                                className="mb-3"
                                style={{ width: "150px", height: "auto" }}
                            />
                        </Typography>
                        <Typography variant="h5" color="blue-gray" className="mb-2">
                            Reset Your Password
                        </Typography>
                            <form className=" w-full">
                                <div className="mb-5 relative">
                                    <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your New password</label>
                                    <input onChange={(e) => setSetNewPassword(e.target.value)} value={setNewPassword} type={showpassword ? 'password' : 'text'} id="password" placeholder="Your New password" className="shadow-sm bg-white border py-3 border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 dark:shadow-sm-light" />
                                    <div className=" absolute right-3 top-10">
                                        {
                                            showpassword ? <svg onClick={showNewpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                            </svg>

                                                : <svg onClick={showNewpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                </svg>
                                        }
                                    </div>
                                </div>
                                <div className="mb-7 relative">
                                    <label htmlFor="repeat-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Repeat password</label>
                                    <input onChange={(e) => setRepeatNewPassword(e.target.value)} value={repeatNewPassword} type={confirmedshowpassword ? 'password' : 'text'} id="repeat-password" placeholder="Repeat password " className="shadow-sm bg-white border py-3 border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 dark:shadow-sm-light" required />
                                    <div className=" absolute right-3 top-10">
                                        {
                                            confirmedshowpassword ? <svg onClick={confirmedshowpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                            </svg>
                                                : <svg onClick={confirmedshowpasswordicon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                </svg>
                                        }
                                    </div>
                                </div>
                                <button disabled={!setNewPassword || !repeatNewPassword || confirmedPasswordSpinner} onClick={handleNewPassword} type="submit" className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 w-full relative focus:outline-none focus:ring-blue-300 font-medium  text-sm px-5 h-10 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
                                    {confirmedPasswordSpinner ? (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <Spinner className="w-7 h-7" color="blue" />
                                        </div>
                                    ) : (
                                        "Confirmed Your New Password"
                                    )}
                                </button>
                            </form>
                    </CardBody>
                </Card>
            </div> */}
            </motion.div>
        </>
    )
}