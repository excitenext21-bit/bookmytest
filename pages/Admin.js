import React, { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DataContext } from "../store/GlobalState";
import { postData } from "../utils/fetchData";
import Cookie from "js-cookie";
import { useRouter } from "next/router";
import logo from "../pages/public/logo-white.png";
import logoRed from "../pages/public/logo.png";
import loginBg from "../pages/public/login-bg.jpg";
import { successToast, errorToast } from "../components/toast/Toast";
import Image from "next/image";
import Aos from "aos";
import "aos/dist/aos.css";
import { Spinner } from "@material-tailwind/react";

const containerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { ease: "easeInOut" } },
};

const buttonVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.05 },
  tap: { scale: 0.95 },
};

const Admin = () => {
  const initialState = { userName: "", password: "" };
  const [userData, setUserData] = useState(initialState);
  const { userName, password } = userData;
  const { state = {}, dispatch } = useContext(DataContext);
  const { auth = {} } = state;
  const router = useRouter();
  const [showpassword, setShowpassword] = useState(true);
  const [isLoading, setIsLoading] = useState(false)

  const handleChangeInput = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };
  const showpasswordicon = () => {
    setShowpassword(!showpassword);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await postData("auth/login", userData);
      console.log("res", res);

      if (!res || res.err) {
        console.log("res.errors", res);
        errorToast(res?.err || "Login failed");
        return;
      }

      dispatch({
        type: "AUTH",
        payload: {
          token: res.access_token,
          user: res.user,
        },
      });

      Cookie.set("refreshtoken", res.refresh_token, {
        path: "/api/auth/accessToken",
        expires: 7,
      });

      sessionStorage.setItem("firstLogin", "true");
      sessionStorage.setItem("user", JSON.stringify(res.user));
      const sucMsg = successToast(res.msg);
      if (sucMsg) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      errorToast("Unable to connect to server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPass = () => {
    router.push("/ForgetPassword");
  };

  useEffect(() => {
    Aos.init();
    if (auth.user) {
      router.push("/dashboard");
    }
  }, [auth]);

  return (
    <>
      <div className="flex flex-col md:flex-row">
        {/* Background Image */}
        <div className="w-full md:w-1/2 md:h-full  relative overflow-hidden md:block hidden">
          <Image
            src={loginBg}
            alt="Login Background Image"
            priority
            className="min-h-screen"
            style={{
              width: "100%",
              margin: "auto",
              objectFit: "cover",
              overflow: "hidden",
              filter: "brightness(0.8)",
            }}
          />
          <div className="bg-[#000] absolute min-h-screen w-full h-full top-0 opacity-60"></div>
          {/* Logo */}
          <Image
            src={logo}
            alt="Your Logo"
            className="py-5 absolute top-10 left-10"
            style={{ width: "150px", height: "auto", margin: "auto" }}
          />
          <h1 className="absolute bottom-10 left-10 text-4xl text-white font-bold tracking-wide">
            Book medical tests online,
            <br /> prioritize health.
          </h1>
        </div>

        {/* Login Form */}
        <form
          className="bg-white rounded-lg px-6 py-12 md:px-32 md:pt-12 w-full md:w-1/2 min-h-screen flex flex-col justify-center"
          onSubmit={handleSubmit}
        >
          {/* Logo */}
          <Image
            src={logo}
            alt="Your Logo"
            className="py-5 absolute top-10 left-10  md:hidden"
            style={{ width: "150px", height: "auto", margin: "auto" }}
          />
          <Image
            src={logoRed}
            alt="Your Logo"
            className="py-5 absolute top-10 left-[25%]  md:hidden"
            style={{ width: "150px", height: "auto", margin: "auto" }}
          />
          <h2 className="md:text-3xl text-xl font-bold mb-7 tracking-wide">Log In</h2>
          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="username"
            >
              Username
            </label>
            <input
              className="appearance-none border rounded-sm w-full py-3 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              id="username"
              name="userName"
              value={userName}
              onChange={handleChangeInput}
              type="text"
              required
              placeholder="Enter Username"
            />
          </div>
          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <div className="flex items-center justify-center">
                <input
                  className="appearance-none border rounded-sm w-full py-3 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                  id="password"
                  type={showpassword ? "password" : "text"}
                  name="password"
                  value={password}
                  onChange={handleChangeInput}
                  placeholder="Enter Password"
                />
                <div className="absolute end-3 cursor-pointer">
                  {showpassword ? (
                    <svg
                      onClick={showpasswordicon}
                      width="20px"
                      height="20px"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                      <g
                        id="SVGRepo_tracerCarrier"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></g>
                      <g id="SVGRepo_iconCarrier">
                        {" "}
                        <path
                          d="M15.0007 12C15.0007 13.6569 13.6576 15 12.0007 15C10.3439 15 9.00073 13.6569 9.00073 12C9.00073 10.3431 10.3439 9 12.0007 9C13.6576 9 15.0007 10.3431 15.0007 12Z"
                          stroke="#454545"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>{" "}
                        <path
                          d="M12.0012 5C7.52354 5 3.73326 7.94288 2.45898 12C3.73324 16.0571 7.52354 19 12.0012 19C16.4788 19 20.2691 16.0571 21.5434 12C20.2691 7.94291 16.4788 5 12.0012 5Z"
                          stroke="#454545"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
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
                      <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                      <g
                        id="SVGRepo_tracerCarrier"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></g>
                      <g id="SVGRepo_iconCarrier">
                        {" "}
                        <path
                          d="M2.99902 3L20.999 21M9.8433 9.91364C9.32066 10.4536 8.99902 11.1892 8.99902 12C8.99902 13.6569 10.3422 15 11.999 15C12.8215 15 13.5667 14.669 14.1086 14.133M6.49902 6.64715C4.59972 7.90034 3.15305 9.78394 2.45703 12C3.73128 16.0571 7.52159 19 11.9992 19C13.9881 19 15.8414 18.4194 17.3988 17.4184M10.999 5.04939C11.328 5.01673 11.6617 5 11.9992 5C16.4769 5 20.2672 7.94291 21.5414 12C21.2607 12.894 20.8577 13.7338 20.3522 14.5"
                          stroke="#454545"
                          strokeWidth="1.224"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>{" "}
                      </g>
                    </svg>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="text-right mb-4">
            <p className="text-sm text-blue-500">
              <span
                className="hover:underline cursor-pointer tracking-normal"
                onClick={() => forgotPass()}
              >
                Forget Password ?
              </span>
            </p>
          </div>
          <div className="flex items-center justify-center">
            <motion.button
              className=" w-1/2 bg-[#2f313a] text-white relative  cursor-pointer  h-8 font-semibold text-sm rounded-sm"
              type="submit"
            >
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Spinner className="w-5 h-5" color="blue" />
                </div>
              ) : (
                " Login"
              )}
            </motion.button>
          </div>
          <div className="flex justify-end w-full align-bottom">
            <p className="text-right text-gray-500 text-sm mt-24">
              &copy; Book My Test
            </p>
          </div>
        </form>
      </div>

    </>
  );
};

export default Admin;
