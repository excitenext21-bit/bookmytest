import React, { useEffect } from "react";
import { useLockedBody } from "../hooks/useBodyLock";
import { NavbarWrapper } from "../navbar/navbar";
import { SidebarWrapper } from "../sidebar/sidebar";
import { SidebarContext } from "./layout-context";
import { WrapperLayout } from "./layout.styles";
import { useRouter } from "next/router";

interface Props {
  children: React.ReactNode;
}

export const Layout = ({ children }: Props) => {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [_, setLocked] = useLockedBody(false);
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
    setLocked(!sidebarOpen);
  };

  const userExists =
    typeof window !== "undefined" && sessionStorage.getItem("user");

  useEffect(() => {
    if (!userExists) {
      router.push("/Admin");
    }
  }, []);
  const [isMobile, setIsMobile] =React.useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsMobile(true); // Set collapsed to true for mobile view
      } else {
        setIsMobile(false); // Set collapsed to false for desktop view
      }
    };

    // Set initial collapsed state on component mount
    handleResize();

    // Add event listener to handle window resize
    window.addEventListener('resize', handleResize);

    // Clean up event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  const renderCOmponent = () => {
      return (
        <>
          <SidebarContext.Provider
            value={{
              collapsed: sidebarOpen,
              setCollapsed: handleToggleSidebar,
            }}
          >
            <WrapperLayout>
               {!isMobile ?<SidebarWrapper />:'' }
              {sidebarOpen && isMobile? <SidebarWrapper />:''}
              <NavbarWrapper>{children}</NavbarWrapper>
            </WrapperLayout>
          </SidebarContext.Provider>
        </>
      );
  };

  return <>{renderCOmponent()}</>;
};
