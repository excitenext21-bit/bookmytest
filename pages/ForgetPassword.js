import React, { useState } from "react";
import Image from "next/image";
import logo from "../pages/public/logo.png";
import loginBg from "../pages/public/reset-pw-bg.jpg";
import { motion } from "framer-motion";
import { Card, Typography } from "@material-tailwind/react";
import { successToast, errorToast } from "../components/toast/Toast";
import axios from "axios";
import { Spinner } from "@material-tailwind/react";
import { useRouter } from "next/router";

const containerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { ease: "easeInOut" } },
};

const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const [loader, setLoader] = useState(false);

  const router = useRouter();
  const forgetPassword = async (e) => {
    e.preventDefault();
    setLoader(true);
    try {
      const resp = await axios.post("/api/user/forgetPasswordMail", {
        email,
      });
      console.log(resp);
      if (resp.data.success) {
        successToast(resp.data.message);
        setEmail("");
      } else {
        errorToast(resp.data.message);
      }
    } catch (error) {
      console.error("Error creating landing page:", error);
    } finally {
      setLoader(false);
    }
  };

  const loginPage = () => {
    router.push("/Admin");
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex flex-col items-center justify-center h-screen"
    >
      <div className="flex w-full h-full flex-col md:flex-row justify-center   ">
        <div
          className="w-full md:h-full md:block hidden md:w-1/2 "
          data-aos="fade-right"
          data-aos-offset="200"
          //  data-aos-easing="ease-in-sine"
          data-aos-duration="500"
        >
          <Image
            src={loginBg}
            alt="Login Background Image"
            className="rounded-md"
            style={{
              width: "100%",
              height: "100%",
              margin: "auto",
              objectFit: "cover",
              overflow: "hidden",
              filter: "brightness(0.6)",
            }}
          />
        </div>
        <form className="bg-white rounded-lg px-6 md:px-32 md:pt-12 w-full   md:w-6/12 ">
          {/* Logo */}
          <Image
            src={logo}
            alt="Your Logo"
            className="py-5 "
            style={{ width: "150px", height: "auto", margin: "auto" }}
          />
          <h2
            className="text-2xl font-bold mb-7 tracking-wide"
            variant="h5"
            color="blue-gray"
          >
            Forget Password
          </h2>
          <div className="py-4">
            <label
              htmlFor="email"
              className="block text-gray-700 text-sm font-bold mb-2"
            >
              Enter your email to reset the password
            </label>
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              id="email"
              className=" appearance-none border  rounded-sm  w-full py-3 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm "
              placeholder="Email"
              required
            />
          </div>
          <div className="w-full  pt-5 flex justify-center">
            <button
              disabled={!email || loader}
              onClick={forgetPassword}
              type="submit"
              className="btn-style-4 md:w-11/12  w-full relative block px-3 font-semibold text-base rounded-sm"
            >
              {loader ? (
                <div className="absolute inset-0 flex items-center justify-center">
                <Spinner className="h-4 w-5" color="blue" />
              </div>
              ) : ("Continue")}
            </button>
          </div>
          <div className="text-right mt-2">
            <p className="text-lg text-blue-500">
              <span className="hover:underline cursor-pointer" onClick={() => loginPage()}>
                Remember Password ?
              </span>
            </p>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default ForgetPassword;
