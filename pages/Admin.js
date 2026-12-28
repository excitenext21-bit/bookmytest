import React, { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DataContext } from "../store/GlobalState";
import { postData } from "../utils/fetchData";
import Cookie from "js-cookie";
import { useRouter } from "next/router";
import logo from "../pages/public/logo-white.png";
import logoRed from "../pages/public/logo.png";
import { successToast, errorToast } from "../components/toast/Toast";
import Image from "next/image";
import {
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  UserIcon,
  ShieldCheckIcon,
  ChartBarSquareIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";

const Admin = () => {
  const initialState = { userName: "", password: "" };
  const [userData, setUserData] = useState(initialState);
  const { userName, password } = userData;
  const { state = {}, dispatch } = useContext(DataContext);
  const { auth = {} } = state;
  const router = useRouter();
  const [showpassword, setShowpassword] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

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

      if (!res || res.err) {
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
    document.title = "Bookmytest | Admin Login";
    if (auth.user) {
      router.push("/dashboard");
    }
  }, [auth, router]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f4f5f9] font-sans">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#141518] text-white relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <Image
            src={logo}
            alt="Book My Test"
            priority
            style={{ width: "160px", height: "auto" }}
          />
          <span className="px-3 py-1 rounded-full bg-[#24262c] border border-[#2f323a] text-[11px] font-medium text-gray-300">
            Admin Portal
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white">
            Book medical tests online, prioritize health.
          </h1>
          <p className="text-sm text-gray-400 leading-relaxed">
            Manage diagnostic packages, lab profiles, tests, campaign landing
            pages, and customer orders from one unified workspace.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-xs text-gray-300">
              <div className="w-8 h-8 rounded-lg bg-[#24262c] flex items-center justify-center text-blue-400 flex-shrink-0">
                <Squares2X2Icon className="w-4 h-4" />
              </div>
              <span>Catalog &amp; package management in real time</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-300">
              <div className="w-8 h-8 rounded-lg bg-[#24262c] flex items-center justify-center text-emerald-400 flex-shrink-0">
                <ChartBarSquareIcon className="w-4 h-4" />
              </div>
              <span>Landing page builder &amp; order tracking</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-300">
              <div className="w-8 h-8 rounded-lg bg-[#24262c] flex items-center justify-center text-purple-400 flex-shrink-0">
                <ShieldCheckIcon className="w-4 h-4" />
              </div>
              <span>Role-based access &amp; activity audit logs</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-gray-500">
          &copy; {new Date().getFullYear()} Book My Test. All rights reserved.
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-md bg-white rounded-2xl border border-[#eaecf0] p-7 sm:p-9 shadow-[0_8px_30px_rgba(16,24,40,0.06)]"
        >
          <div className="flex justify-center mb-6 lg:hidden">
            <Image
              src={logoRed}
              alt="Book My Test"
              priority
              style={{ width: "150px", height: "auto" }}
            />
          </div>

          <div className="mb-7">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1.5">
              Administrator Access
            </span>
            <h2 className="text-2xl font-semibold text-[#111827] tracking-tight">
              Sign in to your account
            </h2>
            <p className="text-xs text-[#6b7280] mt-1">
              Enter your credentials to continue to the dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                className="block text-xs font-medium text-[#374151] mb-1.5"
                htmlFor="username"
              >
                Username
              </label>
              <div className="relative flex items-center">
                <UserIcon className="w-4 h-4 text-[#9ca3af] absolute left-3.5 pointer-events-none" />
                <input
                  className="w-full bg-[#f9fafb] border border-[#e5e7eb] rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-[#111827] placeholder-[#9ca3af] focus:bg-white focus:outline-none focus:border-[#18181b] focus:ring-2 focus:ring-[#18181b]/10 transition-all"
                  id="username"
                  name="userName"
                  value={userName}
                  onChange={handleChangeInput}
                  type="text"
                  required
                  placeholder="Enter your username"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="block text-xs font-medium text-[#374151]"
                  htmlFor="password"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={forgotPass}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <LockClosedIcon className="w-4 h-4 text-[#9ca3af] absolute left-3.5 pointer-events-none" />
                <input
                  className="w-full bg-[#f9fafb] border border-[#e5e7eb] rounded-xl py-2.5 pl-10 pr-10 text-sm text-[#111827] placeholder-[#9ca3af] focus:bg-white focus:outline-none focus:border-[#18181b] focus:ring-2 focus:ring-[#18181b]/10 transition-all"
                  id="password"
                  type={showpassword ? "password" : "text"}
                  name="password"
                  value={password}
                  onChange={handleChangeInput}
                  required
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={showpasswordicon}
                  aria-label={showpassword ? "Show password" : "Hide password"}
                  className="absolute right-3 text-[#6b7280] hover:text-[#111827] cursor-pointer"
                >
                  {showpassword ? (
                    <EyeIcon className="w-4 h-4" />
                  ) : (
                    <EyeSlashIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.99 }}
              disabled={isLoading}
              className="w-full bg-[#18181b] hover:bg-[#27272a] disabled:opacity-60 text-white font-medium text-sm py-3 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              type="submit"
            >
              {isLoading ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                "Sign In"
              )}
            </motion.button>
          </form>

          <p className="text-center text-xs text-[#9ca3af] mt-7 lg:hidden">
            &copy; {new Date().getFullYear()} Book My Test
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Admin;
