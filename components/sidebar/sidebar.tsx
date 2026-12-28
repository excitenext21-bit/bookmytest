import React, { useContext, useState, useEffect } from "react";
import { Box } from "../styles/box";
import { Sidebar } from "./sidebar.styles";
import { CollapseItems, DrawerSubItem } from "./collapse-items";
import { motion, AnimatePresence } from "framer-motion";
import { SidebarItem } from "./sidebar-item";
import { useSidebarContext } from "../layout/layout-context";
import { useRouter } from "next/router";
import Cookie from "js-cookie";
import { DataContext } from "../../store/GlobalState";
import axios from "axios";
import { CiLogout } from "react-icons/ci";
import { PiPassword } from "react-icons/pi";
import {
  HomeIcon,
  BriefcaseIcon,
  DocumentDuplicateIcon,
  ShoppingBagIcon,
  UsersIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  Bars3Icon,
} from "@heroicons/react/24/outline";

export const SidebarWrapper = () => {
  const router = useRouter();
  const { collapsed, setCollapsed } = useSidebarContext();
  const [mini, setMini] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showpassword, setShowpassword] = useState(true);

  const { state = {}, dispatch } = useContext(DataContext);
  const { auth = {} } = state;

  useEffect(() => {
    document.title = "Bookmytest | Dashboard";
  }, []);

  const handleResetPassword = async (e: any) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }
    try {
      const user = JSON.parse(sessionStorage.getItem("user") || "{}");
      const userId = user.userId;
      const response = await axios.patch("/api/user/resetPassword", {
        password,
        userId,
      });
      setMessage(response.data.msg);
    } catch (error) {
      console.error("Password reset error:", error);
    }
  };

  const handleSettingsClick = () => {
    if (mini) {
      setMini(false);
      setShowSettingsModal(true);
      return;
    }
    setShowSettingsModal((prev) => !prev);
  };

  const handlePasswordClick = () => {
    setShowPasswordModal((prev) => !prev);
  };

  const handleLogout = () => {
    Cookie.remove("refreshtoken", { path: "/api/auth/refreshToken" });
    sessionStorage.removeItem("firstLogin");
    sessionStorage.removeItem("user");
    dispatch({ type: "AUTH", payload: {} });
    window.location.href = "/Admin";
  };

  const handlePasswordClose = () => {
    setShowPasswordModal(false);
  };

  const showpasswordicon = () => {
    setShowpassword(!showpassword);
  };

  const productItems: DrawerSubItem[] = [
    { link: "/AllPackages", text: "Packages" },
    { link: "/Profiles", text: "Profiles" },
    { link: "/Tests", text: "Tests" },
  ];

  const isAdmin = auth.user && auth.user.role == 1;
  const landingPageItems: DrawerSubItem[] = [
    { link: "/AllLandingPages", text: "Landing Pages" },
    ...(isAdmin
      ? [
          { link: "/MainLandingPage", text: "Main Landing Page" },
          { link: "/thyrocarePassword", text: "Credentials" },
        ]
      : []),
  ];

  return (
    <Box
      as="aside"
      css={{
        height: "100vh",
        zIndex: 202,
        position: "sticky",
        top: "0",
      }}
    >
      {collapsed ? <Sidebar.Overlay onClick={setCollapsed} /> : null}

      <Sidebar collapsed={collapsed} mini={mini}>
        <Sidebar.Header
          className={
            mini
              ? "!flex-col !items-center !justify-center gap-2.5 !px-0 !pb-3"
              : ""
          }
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#2563eb] flex items-center justify-center flex-shrink-0 shadow-sm">
              <svg
                className="w-4 h-4 text-white"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M4 6.5L12 13l8-6.5V11l-8 6.5L4 11V6.5z" />
              </svg>
            </div>
            {!mini && (
              <span className="text-[17px] font-semibold text-white tracking-tight truncate">
                Bookmytest
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMini((prev) => !prev)}
            title={mini ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-md text-[#8e939e] hover:text-white hover:bg-[#24262c] transition-colors flex-shrink-0"
          >
            {mini ? (
              <Bars3Icon className="w-4 h-4" />
            ) : (
              <ChevronLeftIcon className="w-4 h-4" />
            )}
          </button>
        </Sidebar.Header>

        <Sidebar.Body>
          <SidebarItem
            title="Dashboard"
            icon={<HomeIcon className="w-[18px] h-[18px]" />}
            isActive={router.pathname === "/dashboard"}
            href="/dashboard"
            mini={mini}
          />

          <CollapseItems
            title="Product Manager"
            icon={<BriefcaseIcon className="w-[18px] h-[18px]" />}
            items={productItems}
            mini={mini}
            onExpandSidebar={() => setMini(false)}
          />

          <CollapseItems
            title="Landing Pages"
            icon={<DocumentDuplicateIcon className="w-[18px] h-[18px]" />}
            items={landingPageItems}
            mini={mini}
            onExpandSidebar={() => setMini(false)}
          />

          <SidebarItem
            title="Orders"
            icon={<ShoppingBagIcon className="w-[18px] h-[18px]" />}
            isActive={router.pathname === "/Orders"}
            href="/Orders"
            mini={mini}
          />

          {isAdmin ? (
            <SidebarItem
              title="Users"
              icon={<UsersIcon className="w-[18px] h-[18px]" />}
              isActive={router.pathname === "/Register"}
              href="/Register"
              mini={mini}
            />
          ) : null}
        </Sidebar.Body>

        <Sidebar.Footer>
          <button
            type="button"
            onClick={handleSettingsClick}
            title={mini ? "Settings" : undefined}
            className={`group w-full flex items-center ${
              mini ? "justify-center px-2" : "gap-3 px-3"
            } py-2.5 rounded-lg text-[14px] transition-all duration-150 cursor-pointer ${
              showSettingsModal
                ? "bg-[#24262c] text-white font-medium"
                : "text-[#9ca3af] hover:bg-[#1c1e24] hover:text-white font-normal"
            }`}
          >
            <Cog6ToothIcon className="w-[18px] h-[18px] flex-shrink-0 text-[#8e939e] group-hover:text-white" />
            {!mini && <span>Settings</span>}
          </button>

          <AnimatePresence>
            {showSettingsModal && !mini && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="overflow-hidden flex flex-col gap-1.5 pt-1"
              >
                <button
                  type="button"
                  onClick={handlePasswordClick}
                  className="flex items-center gap-2.5 px-3 py-2 w-full text-[13px] bg-[#1c1e24] hover:bg-[#24262c] text-gray-200 rounded-lg transition-colors"
                >
                  <PiPassword className="w-4 h-4 text-[#8e939e]" />
                  <span>Change Password</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 px-3 py-2 w-full text-[13px] bg-red-600/15 hover:bg-red-600/25 text-red-400 rounded-lg transition-colors"
                >
                  <CiLogout className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </Sidebar.Footer>

        {showPasswordModal && (
          <motion.div
            className="bg-[#141518] text-white fixed inset-0 w-full h-full flex flex-col items-center justify-center bg-opacity-95 z-50 p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-full max-w-md bg-[#1c1e24] border border-[#262930] rounded-xl p-6 shadow-xl">
              <h2 className="text-xl text-center font-semibold mb-5">
                Reset Password
              </h2>
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label
                    className="block text-sm font-medium text-gray-300 mb-1"
                    htmlFor="password"
                  >
                    New Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showpassword ? "password" : "text"}
                      id="password"
                      value={password}
                      placeholder="Enter New Password"
                      className="w-full rounded-lg px-3 py-2 bg-[#141518] border border-[#2a2d35] text-white text-sm focus:outline-none focus:border-blue-500"
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={showpasswordicon}
                      className="absolute right-3 text-gray-400 hover:text-white text-xs"
                    >
                      {showpassword ? "Show" : "Hide"}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    className="block text-sm font-medium text-gray-300 mb-1"
                    htmlFor="confirmPassword"
                  >
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    placeholder="Confirm your password"
                    className="w-full rounded-lg px-3 py-2 bg-[#141518] border border-[#2a2d35] text-white text-sm focus:outline-none focus:border-blue-500"
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                    type="submit"
                  >
                    Reset Password
                  </button>
                  <button
                    className="flex-1 py-2.5 bg-[#24262c] hover:bg-[#2d3038] text-gray-200 text-sm font-medium rounded-lg transition-colors"
                    onClick={handlePasswordClose}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </form>
              {message && (
                <p className="mt-3 text-center text-sm text-gray-300">
                  {message}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </Sidebar>
    </Box>
  );
};
