import React, { useContext, useEffect } from "react";
import { useRouter } from "next/router";
import { DataContext } from "../store/GlobalState";
import Cookie from "js-cookie";
import { successToast } from "../components/toast/Toast";

const Logout = () => {
    const { dispatch } = useContext(DataContext);
    const router = useRouter();

    useEffect(() => {
        const handleLogout = () => {
            dispatch({ type: "AUTH", payload: {} });

            Cookie.remove("refreshtoken", { path: "/api/auth/accessToken" });
            sessionStorage.removeItem("firstLogin");
            sessionStorage.removeItem("user");

            // successToast("Logout successful");

            router.push("/Admin");
        };

        handleLogout();
    }, [dispatch, router]);

    return (
        <div>

        </div>
    );
};

export default Logout;
