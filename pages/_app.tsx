// _app.js
import '../styles/globals.css';
import React, { useContext, useState, useEffect } from "react";

import type { AppProps } from 'next/app';
import { DataProvider } from '../store/GlobalState'
import { createTheme, NextUIProvider } from '@nextui-org/react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { Layout } from '../components/layout/layout';
import CustomLayout from '../components/layout/CustomLayout'; // Import the custom layout component
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DataContext } from "../store/GlobalState";
import Head from 'next/head';

const sharedFonts = {
   sans: "'Poppins', sans-serif",
   mono: "'Poppins', sans-serif",
};

const lightTheme = createTheme({
   type: 'light',
   theme: {
      colors: {},
      fonts: sharedFonts,
   },
});

const darkTheme = createTheme({
   type: 'dark',
   theme: {
      colors: {},
      fonts: sharedFonts,
   },
});

function MyApp({ Component, pageProps }: AppProps) {
   const router = useRouter();

   // useEffect(() => {
   //    const user = localStorage.getItem('user')
   //    if (!user) {
   //       router.push("/Admin");
   //    }
   //    else {
   //       router.push("/");
   //    }
   // }, [])

   const isSlugPage = router.pathname === '/[slug]' || router.pathname === '/thankyou/[slug]' || router.pathname === '/Admin' || router.pathname === '/ForgetPassword' || router.pathname === '/ResetPassword' || router.pathname === '/';

   return (
      <>
         <ToastContainer />
         <DataProvider>
            <NextThemesProvider
               defaultTheme="system"
               attribute="class"
               value={{
                  light: lightTheme.className,
                  dark: darkTheme.className,
               }}
            >
               <NextUIProvider>
                  {isSlugPage ? ( // Use CustomLayout for [slug].js, else use Layout
                     <CustomLayout>
                        <Component {...pageProps} />
                     </CustomLayout>
                  ) : (
                     <Layout>
                        <Component {...pageProps} />
                     </Layout>
                  )}
               </NextUIProvider>
            </NextThemesProvider>
         </DataProvider>
      </>

   );
}

export default MyApp;
