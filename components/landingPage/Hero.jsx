// Hero.js

import React, { useState } from "react";
import BookingForm from "../forms/BookingForm";
import { calculateTotalTestCount } from "../../utils/common";
import AccordionPackage from "../../components/forms/Accordion";

const Hero = ({
  bgImage,
  logo,
  count,
  header,
  packageByLandingPages,
  name,
  bookpackageItem,
  isPackageLoading,
  packageByLandingPage,
  colors,
  headerDescription,
  landingPage,
}) => {

  const [bookPackItem, setBookPackItem] = useState('');
  
  const heroStyle = {
    backgroundImage: `url(${bgImage})`,
  };
  const headerArray = header.split(" ");
  const modifiedHeader = headerArray.map((word, index) => {
    if (index === 1) {
      // Apply styles for the first word
      return (
        <span key={index} className="bg-[#f15f56] ml-2 px-2 py-0  rounded-sm ">
          {word}
        </span>
      );
    } else {
      // Apply styles for the rest of the words
      return <span key={index}> {word}</span>;
    }
  });

  return (
    <>
      <div
        className="relative bg-no-repeat bg-cover md:bg-cover flex md:flex bg-fixed md:justify-center"
        style={heroStyle}
      >

        {/* Content Container */}
        <div className="container mt-[2%] md:mt-[2%] text-white ">
          <div className="grid grid-cols-1 md:items-center md:grid-cols-2 ">
            <div className="flex justify-center items-center">
              <img
                src={logo}
                className="md:w-[60%] w-[70%] top-6 shadow-style bg-[#ffffff29] rounded-sm px-1 py-2"
              />
            </div>
            <div className="md:mx-[25%] mx-[10%] flex text-black">
              {landingPage.contactMobile && (
                <div className="flex items-center md:block hidden">
                  <div>
                    <a href={`tel:${landingPage.contactMobile}`} className="hover:text-blue-800 flex justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="md:w-7 mr-2 cursor-pointer hover:text-gray-600 pb-4">
                        <path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z" />
                      </svg>
                      <p className="hover:text-blue-800 tracking-normal md:text-4xl pb-4 font-rubik">
                        +91{landingPage.contactMobile}
                      </p>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="lg:flex md:flex-row flex-col justify-between md:gap-20 gap-8 mx-auto w-full">
            <div className="relative w-full md:w-[93%] lg:w-1/2">
              <div className="w-full md:mt-5 md:w-full md:mx-10 gap-4 ">
                <div className="mt-4 md:mt-0">
                  <div className="bg-[#00000034] mx-auto">
                    <h1 className="text-center md:text-left md:text-4xl lg:text-3xl text-lg w-full rounded tracking-wide text-white md:mt-12 !leading-snug font-pop font-semibold px-4 py-3">
                      {modifiedHeader}
                    </h1>
                    <div className="text-center md:text-left md:text-4xl md:mb-4 lg:text-3xl text-lg font-pop md:pb-3 font-normal mx-4">
                      {headerDescription}
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:mt-[10%] md:block hidden">
                <div className="grid md:grid-cols-2 md:ml-16 mt-12 grid-cols-1 lg:grid-cols-2 md:gap-3 gap-3 my-4 md:mx-1 mx-4">
                  {packageByLandingPage?.slice(0, 8).map((packageItem, i) => (
                    <div
                      key={i}
                      className={`max-w-80 p-3 px-2 bg-white bg-teal border rounded-sm shadow-md shadow-style-card border-gray-300  text-wrap`}
                    >
                      <div className="whitespace-normal mb-2 ">
                        <h5 className="text-sm  text-center font-bold tracking-tight text-gray-900 ">
                          {packageItem.title}
                        </h5>
                      </div>
                      <hr className="h-px my-1 bg-gray-400 border-0 dark:bg-gray-700" />
                      <p className="mb-1 text-center  text-gray-700 pt-2 font-semibold">
                        ({packageItem?.selectedTest ? "" : `${calculateTotalTestCount(packageItem)} Tests`})
                      </p>

                      <div className="flex justify-center space-x-3 mb-6 mt-3">
                        {packageItem.discount ? (
                          <h1 className="line-through text-base my-auto text-red-500">
                            &#8377; {packageItem.discount}
                          </h1>
                        ) : null}
                        <h1 className="text-base text-black my-auto">
                          &#8377; {packageItem?.perPersonData[0]?.Price ? packageItem?.perPersonData[0]?.Price : 0}
                        </h1>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="md:mt-[10%] sm:hidden flex justify-center">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-4 mx-14 w-full md:w-auto">
                  {packageByLandingPage?.slice(0, 8).map((packageItem, i) => (
                    <div
                      key={i}
                      className="w-full p-3 bg-[#FFFEFA] border border-[#207D78] shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] rounded-sm"
                    >
                      <div className="whitespace-normal mb-2">
                        <h5 className="text-sm text-center font-medium tracking-tight text-gray-900 font-rubik">
                          {packageItem.title}
                        </h5>
                      </div>
                      <hr className="h-px my-1 bg-gray-400 border-0 dark:bg-gray-700" />
                      <p className="text-center font-medium text-gray-700 mt-2 mb-2 font-rubik">
                        ({calculateTotalTestCount(packageItem)} Tests)
                      </p>
                      <div className="flex justify-center space-x-3 mt-4 font-rubik mb-4">
                        {packageItem.discount ? (
                          <h1 className="line-through text-xl my-auto text-red-500">
                            &#8377; {packageItem.discount}
                          </h1>
                        ) : null}
                        <h1 className="text-base text-black my-auto">
                          &#8377; {packageItem?.perPersonData[0]?.Price ? packageItem?.perPersonData[0]?.Price : 0}
                        </h1>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <section>
                <div className=" block sm:hidden md:mx-0 p-6 rounded-sm">
                  <h1 className="font-normal text-black text-center py-4 text-3xl md:text-4xl txt font-rubik">
                    Packages
                  </h1>
                  <div className="flex justify-center flex-wrap md:gap-6">
                    {packageByLandingPage.map((packageItem) => (
                      <div
                        key={packageItem._id}
                        className=" mb-4 rounded-lg w-96 overflow-hidden bg-white h-full  p-4 border shadow-gray-200 shadow-sm"
                      >
                        <div className=" text-center">
                          <h2 className="md:text-xl p-3 text-black">
                            {packageItem.title}{" "}
                          </h2>
                        </div>

                        <div className="text-center">
                          <span className="text-gray-600  md:text-base">
                            {" "}
                            ({calculateTotalTestCount(packageItem)} Tests)
                          </span>
                        </div>
                        <div className="text-center">
                          {packageItem.perPersonData
                            .filter((okay) => okay.Ben === 2)
                            .map((okay, index) => (
                              <h1
                                key={index}
                                className="text-gray-600  font-semibold md:text-lg"
                              >
                                {packageItem.margin === 0 ? null : (
                                  <p className=" bg-green-200 text-xl font-bold text-slate-700">
                                    {" "}
                                    1+1 Offer &#64; {okay.Price}
                                  </p>
                                )}
                              </h1>
                            ))}
                        </div>
                        <div className="text-center">
                          <p className="md:text-2xl text-2xl text-blue-600  p-2 font-bold mr-4">
                            &#8377; {packageItem.mrp}
                          </p>
                        </div>

                        <div className="m-1 flex ">
                          <div className=" w-full my-auto">
                            <button
                              onClick={() => {
                                setBookPackItem(packageItem.title);
                                // window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="bg-[#2388C9] text-sm shadow-gray-400 shadow-sm font-bold text-white w-full py-2 rounded-lg md:px-3 px-3 lg:px-10 md:py-3"
                            >
                              BOOK NOW
                            </button>
                          </div>
                        </div>
                        <div className="flex  items-center"></div>
                        <div className="  p-4 ">
                          {packageItem.selectedProfiles.map((selectedProfile) => (
                            <div className=" h-auto" key={selectedProfile._id}>
                              {/* Map through profileRef */}
                              {selectedProfile.profileRef.map((profile) => (
                                <div className=" " key={profile._id}>
                                  <AccordionPackage
                                    title={`${profile.name} (${profile.tests.length} )`}
                                    content={
                                      <ul>
                                        {profile.tests.map((selectedTest) => (
                                          <li
                                            key={selectedTest._id}
                                            className="text-xs"
                                          >
                                            - {selectedTest.test}
                                          </li>
                                        ))}
                                      </ul>
                                    }
                                  />
                                  {/* Map through selectedTests */}
                                </div>
                              ))}
                              {packageItem.otherTests.length > 0 && (
                                <div className="">
                                  <AccordionPackage
                                    title="Other"
                                    content={
                                      <ul>
                                        {packageItem.otherTests.map((otherTest) => (
                                          <li key={otherTest._id}>
                                            - {otherTest.name}
                                          </li>
                                        ))}
                                      </ul>
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {/* </div> */}
                  </div>
                </div>
              </section>

            </div>
            <div className="mt-4 md:mt-0 px-4">
              <BookingForm
                isPackageLoading={isPackageLoading}
                packageByLandingPages={packageByLandingPages}
                count={count}
                name={name}
                bookpackageItem={bookPackItem.length > 0 ? bookPackItem : bookpackageItem}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Hero;
