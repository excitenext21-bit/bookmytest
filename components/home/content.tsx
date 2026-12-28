import React, { useEffect, useState, useContext } from "react";
import NextLink from "next/link";
import { TableWrapper } from "../table/table";
import { errorToast } from "../../components/toast/Toast";
import {
  BriefcaseIcon,
  ClipboardDocumentListIcon,
  BeakerIcon,
  DocumentDuplicateIcon,
  BoltIcon,
  ShoppingBagIcon,
  SparklesIcon,
  PlusCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ArrowPathIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { DataContext } from "../../store/GlobalState";
import { ThreeDots } from "react-loader-spinner";
import Aos from "aos";
import "aos/dist/aos.css";

interface ContentProps {
  count: number;
  profileCount: number;
  testCount: number;
  landingPageCount: number;
}

export const Content: React.FC<ContentProps> = ({
  count,
  profileCount,
  testCount,
  landingPageCount,
}) => {
  const [activityLog, setActivityLog] = useState<any[]>([]);
  const [landingPages, setLandingPages] = useState<any[]>([]);
  const [endTime, setEndTime] = useState(new Date().toISOString());
  const [startTime, setStartTime] = useState(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState("Admin");
  const [isActivityOpen, setIsActivityOpen] = useState(false);

  const { state = {} } = useContext(DataContext);
  const { auth = {} } = state;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning!";
    if (hour < 17) return "Good afternoon!";
    return "Good evening!";
  };

  useEffect(() => {
    if (auth?.user?.userName) {
      setDisplayName(auth.user.userName);
    } else if (auth?.user?.name) {
      setDisplayName(auth.user.name);
    } else if (typeof window !== "undefined") {
      try {
        const stored = JSON.parse(sessionStorage.getItem("user") || "{}");
        if (stored.userName) setDisplayName(stored.userName);
      } catch {
        // ignore parse errors
      }
    }
  }, [auth]);

  const createFormatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
      date
    );
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    let period = "AM";

    if (hours >= 12) {
      period = "PM";
      hours = hours % 12 || 12;
    }

    return `${day} ${month} ${year}, ${hours}:${minutes} ${period}`;
  };

  const getFormattedDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  useEffect(() => {
    Aos.init();
    fetchActivityLogSort();
  }, []);

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const providedValue = e.target.value;
    if (providedValue) {
      const selectedStartDate = new Date(providedValue);
      const currentEndDate = new Date(endTime);
      if (selectedStartDate.getTime() >= currentEndDate.getTime()) {
        errorToast("Selected start date must be before the current end date");
      } else {
        setStartTime(providedValue);
      }
    } else {
      setStartTime(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
    }
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const providedValue = e.target.value;
    if (providedValue) {
      const selectedEndDate = new Date(providedValue);
      const startDateTime = new Date(startTime);
      const currentDateTime = new Date();
      if (
        selectedEndDate.getTime() < startDateTime.getTime() ||
        selectedEndDate.getTime() > currentDateTime.getTime()
      ) {
        errorToast("End date cannot be earlier than start date");
      } else {
        setEndTime(providedValue);
      }
    } else {
      setEndTime(new Date().toISOString());
    }
  };

  const fetchActivityLogSort = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/activityLog/getActivityLogBetweenDate?startTime=${startTime}&endTime=${endTime}`
      );
      const res = await response.json();
      if (res.status === 200) {
        setActivityLog(res.activityLog || []);
        setError(null);
      } else {
        setError(res.error || "Unknown error");
      }
    } catch (err) {
      console.error("Error fetching activity logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchLandingPages = async () => {
      try {
        const response = await axios.get("/api/landingpage/getLandingPages");
        if (response.data.success) {
          setLandingPages(response.data.data || []);
        }
      } catch (err) {
        console.error("Error fetching landing pages:", err);
      }
    };
    fetchLandingPages();
  }, []);

  const totalCatalogItems = count + profileCount + testCount;
  const maxMetric = Math.max(count, profileCount, testCount, landingPageCount, 1);
  const barHeights = {
    packages: Math.max(18, Math.round((count / maxMetric) * 100)),
    profiles: Math.max(18, Math.round((profileCount / maxMetric) * 100)),
    tests: Math.max(18, Math.round((testCount / maxMetric) * 100)),
    pages: Math.max(18, Math.round((landingPageCount / maxMetric) * 100)),
  };

  const renderMetricValue = (val: number | string, color: string) =>
    loading ? (
      <div className="h-8 flex items-center">
        <ThreeDots
          visible={true}
          height="26"
          width="32"
          color={color}
          radius="7"
          ariaLabel="loading"
        />
      </div>
    ) : (
      <span className="text-2xl font-bold text-[#111827] tracking-tight">
        {val}
      </span>
    );

  return (
    <div className="w-full min-h-screen bg-[#f4f5f9] font-sans px-5 md:px-8 py-6">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Hero Greeting + System Health Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pt-1">
          <div>
            <p className="text-xs font-medium text-[#6b7280] mb-1">
              {getGreeting()}
            </p>
            <h1 className="text-2xl md:text-[30px] font-semibold text-[#111827] tracking-tight leading-tight">
              Welcome back, {displayName}
            </h1>
            <p className="text-xs md:text-sm text-[#6b7280] mt-1">
              Administrator analytics and performance metrics overview.
            </p>
          </div>

          <div className="w-full lg:w-[380px] bg-white rounded-md border border-[#e5e7eb] px-4 py-3 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9ca3af]">
                  Catalog Status
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="inline-block w-2 h-2 bg-emerald-500" />
                  <p className="text-sm font-semibold text-[#111827]">
                    Optimal &amp; Active
                  </p>
                  <span className="text-[11px] text-[#6b7280]">
                    · {totalCatalogItems} items
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={fetchActivityLogSort}
                title="Refresh activity & metrics"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#e5e7eb] bg-[#f9fafb] hover:bg-[#f3f4f6] text-[11px] font-medium text-[#374151] transition-colors"
              >
                <ArrowPathIcon className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <div className="h-1 bg-[#6366f1]" />
              <div className="h-1 bg-[#a855f7]" />
              <div className="h-1 bg-[#ec4899]" />
            </div>
            <div className="flex items-center justify-between text-[10px] font-medium text-[#9ca3af] mt-1.5">
              <span>LOW</span>
              <span className="text-[#4b5563] font-semibold">HEALTHY</span>
              <span>PEAK</span>
            </div>
          </div>
        </div>

        {/* Section: Overview Metrics (4x2 Grid) */}
        <div>
          <h2 className="text-sm font-semibold text-[#111827] mb-3.5">
            Catalog &amp; Operations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Packages */}
            <NextLink href="/AllPackages" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#f3e8ff] text-[#7e22ce] flex items-center justify-center">
                    <BriefcaseIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#9ca3af] group-hover:text-[#7e22ce] transition-colors">
                    CATALOG
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  Packages
                </p>
                <div className="flex items-baseline justify-between">
                  {renderMetricValue(count, "#7e22ce")}
                  <span className="text-xs font-medium text-[#7e22ce] opacity-80 group-hover:opacity-100">
                    View all &rarr;
                  </span>
                </div>
              </a>
            </NextLink>

            {/* 2. Profiles */}
            <NextLink href="/Profiles" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center">
                    <ClipboardDocumentListIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f0f9ff] text-[#0284c7]">
                    Active
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  Profiles
                </p>
                <div className="flex items-baseline justify-between">
                  {renderMetricValue(profileCount, "#0284c7")}
                  <span className="text-xs font-medium text-[#0284c7] opacity-80 group-hover:opacity-100">
                    View all &rarr;
                  </span>
                </div>
              </a>
            </NextLink>

            {/* 3. Tests */}
            <NextLink href="/Tests" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#d1fae5] text-[#059669] flex items-center justify-center">
                    <BeakerIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#059669]">
                    Live
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  Lab Tests
                </p>
                <div className="flex items-baseline justify-between">
                  {renderMetricValue(testCount, "#059669")}
                  <span className="text-xs font-medium text-[#059669] opacity-80 group-hover:opacity-100">
                    View all &rarr;
                  </span>
                </div>
              </a>
            </NextLink>

            {/* 4. Landing Pages */}
            <NextLink href="/AllLandingPages" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#fef3c7] text-[#d97706] flex items-center justify-center">
                    <DocumentDuplicateIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#9ca3af]">
                    Pages
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  Landing Pages
                </p>
                <div className="flex items-baseline justify-between">
                  {renderMetricValue(landingPageCount, "#d97706")}
                  <span className="text-xs font-medium text-[#d97706] opacity-80 group-hover:opacity-100">
                    View all &rarr;
                  </span>
                </div>
              </a>
            </NextLink>

            {/* 5. Total Catalog Items */}
            <div className="bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-[#ffedd5] text-[#ea580c] flex items-center justify-center">
                  <SparklesIcon className="w-[18px] h-[18px]" />
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-300" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                </span>
              </div>
              <p className="text-xs text-[#6b7280] font-medium mb-1">
                Total Catalog Items
              </p>
              <div className="flex items-baseline gap-1.5">
                {renderMetricValue(totalCatalogItems, "#ea580c")}
                <span className="text-xs text-[#9ca3af]">items</span>
              </div>
            </div>

            {/* 6. Orders Shortcut */}
            <NextLink href="/Orders" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#fce7f3] text-[#db2777] flex items-center justify-center">
                    <ShoppingBagIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#9ca3af]">
                    BOOKINGS
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  Orders Manager
                </p>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-[#111827]">
                    View Orders
                  </span>
                  <span className="text-xs font-medium text-[#db2777]">
                    Open &rarr;
                  </span>
                </div>
              </a>
            </NextLink>

            {/* 7. Activity Events */}
            <div className="bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-[#eef2ff] text-[#4f46e5] flex items-center justify-center">
                  <BoltIcon className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#059669]">
                  7d window
                </span>
              </div>
              <p className="text-xs text-[#6b7280] font-medium mb-1">
                Logged Activities
              </p>
              <div className="flex items-baseline gap-1.5">
                {renderMetricValue(activityLog.length, "#4f46e5")}
                <span className="text-xs text-[#9ca3af]">events</span>
              </div>
            </div>

            {/* 8. Quick Create */}
            <NextLink href="/CreateLandingPage" passHref legacyBehavior>
              <a className="group bg-white rounded-2xl border border-[#eaecf0] p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-md hover:border-[#d1d5db] transition-all duration-200 cursor-pointer block">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ecfeff] text-[#0891b2] flex items-center justify-center">
                    <PlusCircleIcon className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#9ca3af]">
                    QUICK ACTION
                  </span>
                </div>
                <p className="text-xs text-[#6b7280] font-medium mb-1">
                  New Landing Page
                </p>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-[#111827]">
                    Create
                  </span>
                  <span className="text-xs font-medium text-[#0891b2]">
                    Launch &rarr;
                  </span>
                </div>
              </a>
            </NextLink>
          </div>
        </div>

        {/* Section: Highlight Card + Catalog Breakdown Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 4 cols: Admin Quick Actions Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#eaecf0] p-6 shadow-[0_2px_10px_rgba(16,24,40,0.03)] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-gradient-to-br from-[#eef2ff] to-[#fae8ff] opacity-80 pointer-events-none" />
            <div className="relative z-10">
              <span className="inline-block text-[11px] font-medium text-[#6b7280] mb-2">
                Admin workspace
              </span>
              <h3 className="text-xl font-semibold text-[#111827] leading-snug mb-2">
                Manage catalog &amp; campaign pages
              </h3>
              <p className="text-xs text-[#6b7280] leading-relaxed mb-5">
                Jump directly to packages, orders, or your main landing page
                configuration.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-2">
              <NextLink href="/Orders" passHref legacyBehavior>
                <a className="px-4 py-2 rounded-xl bg-[#18181b] hover:bg-[#27272a] text-white text-xs font-medium transition-colors">
                  Explore Orders
                </a>
              </NextLink>
              <NextLink href="/AllPackages" passHref legacyBehavior>
                <a className="px-4 py-2 rounded-xl bg-[#f4f5f9] hover:bg-[#e5e7eb] text-[#111827] text-xs font-medium transition-colors">
                  Packages
                </a>
              </NextLink>
            </div>
          </div>

          {/* Right 8 cols: Catalog Distribution Card (matching "Weight goals") */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#eaecf0] p-6 shadow-[0_2px_10px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#111827]">
                Catalog distribution
              </h3>
              <NextLink href="/AllPackages" passHref legacyBehavior>
                <a className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f4f5f9] hover:bg-[#e5e7eb] text-xs font-medium text-[#374151] transition-colors">
                  See All <ChevronRightIcon className="w-3 h-3" />
                </a>
              </NextLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
              {/* Summary numbers */}
              <div className="md:col-span-6 space-y-4">
                <div className="grid grid-cols-3 gap-3 items-center">
                  <div>
                    <p className="text-[11px] text-[#6b7280] font-medium">
                      Packages
                    </p>
                    <p className="text-lg font-bold text-[#111827]">{count}</p>
                  </div>
                  <div className="bg-[#f4f3ff] rounded-xl px-3 py-2.5 text-center">
                    <p className="text-[11px] text-[#4f46e5] font-medium">
                      Profiles
                    </p>
                    <p className="text-lg font-bold text-[#111827]">
                      {profileCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6b7280] font-medium">
                      Tests
                    </p>
                    <p className="text-lg font-bold text-[#111827]">
                      {testCount}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-[#6b7280]">Total catalog</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#4f46e5] text-xs font-semibold">
                    {totalCatalogItems} items
                  </span>
                </div>
              </div>

              {/* Clean proportional bar chart */}
              <div className="md:col-span-6 flex items-end justify-between gap-2.5 h-28 pt-2 px-2">
                <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full rounded-md bg-[#2563eb] transition-all duration-500"
                    style={{ height: `${barHeights.packages}%` }}
                    title={`Packages: ${count}`}
                  />
                  <span className="text-[10px] text-[#6b7280] font-medium">
                    Pkg
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full rounded-md bg-[#ede9fe] transition-all duration-500"
                    style={{ height: `${barHeights.profiles}%` }}
                    title={`Profiles: ${profileCount}`}
                  />
                  <span className="text-[10px] text-[#6b7280] font-medium">
                    Prof
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full rounded-md bg-[#f97316] transition-all duration-500"
                    style={{ height: `${barHeights.tests}%` }}
                    title={`Tests: ${testCount}`}
                  />
                  <span className="text-[10px] text-[#6b7280] font-medium">
                    Tests
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full rounded-md bg-[#e5e7eb] transition-all duration-500"
                    style={{ height: `${barHeights.pages}%` }}
                    title={`Landing Pages: ${landingPageCount}`}
                  />
                  <span className="text-[10px] text-[#6b7280] font-medium">
                    Pages
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Bottom Two-Column Row (Landing Pages Table + Recent Activities) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-6 items-start">
          <div
            className={
              auth.user && auth.user.role == 1
                ? "lg:col-span-8"
                : "lg:col-span-12"
            }
            data-aos="fade-up"
            data-aos-duration="600"
          >
            <div className="bg-white rounded-2xl border border-[#eaecf0] p-5 shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-base font-semibold text-[#111827]">
                    Recent Landing Pages
                  </h2>
                  <p className="text-xs text-[#6b7280]">
                    Click any row to open the live landing page
                  </p>
                </div>
              </div>
              <TableWrapper landingPages={landingPages} />
            </div>
          </div>

          {auth.user && auth.user.role == 1 ? (
            <div
              className="lg:col-span-4"
              data-aos="fade-left"
              data-aos-duration="600"
            >
              <div className="bg-white rounded-2xl border border-[#eaecf0] p-5 shadow-[0_2px_10px_rgba(16,24,40,0.03)] flex flex-col">
                <button
                  type="button"
                  onClick={() => setIsActivityOpen((prev) => !prev)}
                  aria-expanded={isActivityOpen}
                  className="w-full flex items-center justify-between text-left cursor-pointer group"
                >
                  <div>
                    <h2 className="text-base font-semibold text-[#111827]">
                      Activity Tracker
                    </h2>
                    {!isActivityOpen && (
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Click to view &amp; filter recent logs
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f4f5f9] text-[#6b7280] text-[11px] font-medium">
                      {activityLog.length} logs
                    </span>
                    <ChevronDownIcon
                      className={`w-4 h-4 text-[#6b7280] group-hover:text-[#111827] transition-transform duration-200 ${
                        isActivityOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isActivityOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden flex flex-col mt-4"
                    >
                      {/* Date filter */}
                      <div className="bg-[#f9fafb] rounded-xl p-3 border border-[#eaecf0] mb-4">
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                            <label className="block text-[10px] font-medium text-[#6b7280] mb-1">
                              From
                            </label>
                            <input
                              type="date"
                              className="bg-white border border-[#e5e7eb] text-[#111827] text-[11px] rounded-lg px-2 py-1.5 w-full focus:outline-none focus:border-[#4f46e5]"
                              onChange={handleStartDateChange}
                              value={startTime.split("T")[0]}
                              max={getFormattedDate(new Date())}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-[#6b7280] mb-1">
                              To
                            </label>
                            <input
                              type="date"
                              className="bg-white border border-[#e5e7eb] text-[#111827] text-[11px] rounded-lg px-2 py-1.5 w-full focus:outline-none focus:border-[#4f46e5]"
                              onChange={handleEndDateChange}
                              value={endTime.split("T")[0]}
                              max={getFormattedDate(new Date())}
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={fetchActivityLogSort}
                          className="w-full py-1.5 rounded-lg bg-[#18181b] hover:bg-[#27272a] text-white text-xs font-medium transition-colors"
                        >
                          Filter Activities
                        </button>
                      </div>

                      {error && (
                        <p className="text-xs text-red-500 mb-2">{error}</p>
                      )}

                      <div className="flex-1 max-h-[380px] overflow-y-auto custom-scrollbar space-y-2.5 pr-1">
                        {loading ? (
                          <div className="flex justify-center items-center py-12">
                            <ThreeDots
                              visible={true}
                              height="30"
                              width="40"
                              color="#4f46e5"
                              radius="7"
                              ariaLabel="loading-activities"
                            />
                          </div>
                        ) : activityLog.length > 0 ? (
                          activityLog.map((log: any) => (
                            <div
                              key={log._id}
                              className="p-3 rounded-xl border border-[#f1f5f9] hover:border-[#e2e8f0] hover:bg-[#fafafa] transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-xs font-semibold text-[#111827] capitalize truncate">
                                  {log.userId?.userName || "System"}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[#eef2ff] text-[#4f46e5] text-[10px] font-medium capitalize flex-shrink-0">
                                  {log.activityType}
                                </span>
                              </div>
                              {log.details && log.details.details && (
                                <p className="text-xs text-[#6b7280] leading-relaxed mb-1.5 line-clamp-2">
                                  {log.details.details}
                                </p>
                              )}
                              <p className="text-[10px] text-[#9ca3af] flex items-center gap-1">
                                <ClockIcon className="w-3 h-3" />
                                {log.timestamp
                                  ? createFormatDate(log.timestamp)
                                  : "No timestamp"}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-10 text-xs text-[#9ca3af]">
                            No activities found in this date range.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
