import type { NextPage } from "next";
import { Content } from "../components/home/content";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { DataContext } from "../store/GlobalState";
import { useRouter } from "next/router";

const Home: NextPage = () => {
  const [counts, setCounts] = useState({
    packages: 0,
    profiles: 0,
    tests: 0,
    landingPages: 0,
  });
  const [userName, setUserName] = useState("");
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const router = useRouter();

  useEffect(() => {
    if (!auth.user) {
      router.push('/Admin');
    } else {
      if (auth.user && auth.user.name) {
        setUserName(auth.user.name);
      }
    }
  }, [auth, router]);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const response = await axios.get("/api/dashboard/counts");
        if (response.data.success && response.data.counts) {
          setCounts(response.data.counts);
        }
      } catch (error) {
        console.error("Error fetching dashboard counts:", error);
      }
    };

    fetchCounts();
  }, []);

  return (
    <Content
      count={counts.packages}
      profileCount={counts.profiles}
      testCount={counts.tests}
      landingPageCount={counts.landingPages}
    />
  );
};

export default Home;
