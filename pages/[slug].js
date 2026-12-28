// pages/[slug].js
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Image from 'next/image';
import AccordionPackage from "../components/forms/Accordion";
import axios from "axios";
import AccordionFaq from "../components/forms/AccordionFaq";
import Hero from "../components/landingPage/Hero";
import { Spinner } from "@material-tailwind/react";
import { Button } from '@mui/material';
import whatsppImage from './public/whatsapp-order.png';
import { calculateTotalTestCount } from '../utils/common'
import NotFound from "./not-found"
import { useMediaQuery } from 'react-responsive';
import { BsFacebook, BsInstagram, BsTwitterX, BsYoutube } from "react-icons/bs";
import Slider from "react-slick";
import { StarIcon } from "@heroicons/react/24/solid";
import BannerSection from "../components/landingPage/Banner";

const LandingPage = () => {
  const router = useRouter();
  const { slug } = router.query;
  const [landingPage, setLandingPage] = useState(null);
  const [packageByLandingPage, setPackageByLandingPage] = useState([]);
  const [packageTestCounts, setPackageTestCounts] = useState({});
  const [bookpackageItem, setBookpackageItem] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isPackageLoading, setIsPackageLoading] = useState(false)
  const [headerDescription, setHeaderDescription] = useState("");
  const [isPageNotFound, setIsPageNotFound] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0);

  const isMobile = useMediaQuery({ query: '(max-width: 767px)' });
  const isTablet = useMediaQuery({ query: '(min-width: 769px) and (max-width: 1024px)' });

  const sendWhatsappMsg = () => {
    var phoneNumber = landingPage.mobileNumber;
    var message = landingPage.whatsappMessage;
    var encodedMessage = encodeURIComponent(message);
    var whatsappLink = "https://api.whatsapp.com/send?phone=" + phoneNumber + "&text=" + encodedMessage;
    window.open(whatsappLink, "_blank");
  }

  const mobileCall = () => {
    var phoneNumber = "+" + landingPage.contactMobile;
    window.location.href = `tel:${phoneNumber}`;
  }

  const steps = [
    '',
    '',
    '',
  ];
  useEffect(() => {

    if (slug) {

      setIsLoading(true)
      // Fetch the landing page data based on the slug
      fetch(`/api/get-landing-page?slug=${slug}`)
        .then((response) => response.json())
        .then((data) => {
          if (data.success === false) {
            console.log("page not found");
            setIsPageNotFound(true)
          }
          if (data.success) {

            setHeaderDescription(data.data.description);
            setLandingPage(data.data);
          } else {
            console.error(data.error);
          }
        })
        .then(() => {
          return axios.get(`/api/package/getPackagesByLandingPage?landingPage=${slug}`);
        })
        .then((response) => {
          // Handle the API response data and set it to the state
          const data = response.data.data;
          setIsPackageLoading(true)
          setPackageByLandingPage(data.organizedLandingPackages);

          // Calculate and set the selectedTestCounts
          const counts = {};
          const packageCounts = {}; // To store total counts per package
          data.organizedLandingPackages.forEach((packageItem) => {
            packageItem.selectedProfiles.forEach((selectedProfile) => {
              selectedProfile.profileRef.forEach((profile) => {
                counts[profile._id] = profile?.selectedTests?.length;
              });
            });

            // Calculate and store the total count for this package
            packageCounts[packageItem._id] =
              calculateTotalTestCount(packageItem);
          });
          setIsPackageLoading(false)
          setIsLoading(false)
          setPackageTestCounts(packageCounts); // Set total counts per package
        })
        .catch((error) => {
          // Handle errors here
          console.error("API Error:", error);
        })
        .finally((aa) => {
          // setIsPackageLoading(false)
          setIsLoading(false)
        }
        )

      setIsLoading(false)
      setIsPackageLoading(false)
    }
  }, [slug]);

  function SampleArrow() {
    return (
      <div
        style={{ display: 'none' }}
      />
    );
  }

  const handleBeforeChange = (oldIndex, newIndex) => {
    setCurrentSlide(newIndex);
  };



  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: isMobile ? 1 : 3,
    swipeToSlide: true,
    autoplay: true,
    autoplaySpeed: 3000,
    nextArrow: <SampleArrow />,
    prevArrow: <SampleArrow />,
    beforeChange: handleBeforeChange,
    customPaging: i => (
      <p
        className={`w-2.5 h-2.5 mb-40 border cursor-pointer ${i === currentSlide ? ' border-black' : ' border-gray-400'
          }`}
      />
    ),
  };

  const featureTestinomials = {
    className: "center",
    infinite: true,
    speed: 1000,
    autoplay: true,
    autoplaySpeed: 4000,
    centerPadding: "60px",
    centerPadding: isMobile ? "10px" : "30px",
    slidesToShow: isMobile ? 2 : isTablet ? 3 : 5,
    swipeToSlide: true,
    nextArrow: <SampleArrow />,
    prevArrow: <SampleArrow />,
  };

  const testimonialsData = [
    {
      id: 1,
      text: "Hassle free experience for a health check up package at a discounted price. Thyrocare services are also excellent. Their  technician is very good and competent.",
      author: "Veer Raju Ayilavarapu",
    },
    {
      id: 2,
      text: "Medical Representative who had came for collections of the blood sample was very polite in his behaviour and also on time collection of blood sample. And foremost the report was genuine and fast.",
      author: "Sourav Dey",
    },
    {
      id: 3,
      text: "Service punctual as per appointment. Technician is well trained in sample collection and preservation. Reports posting is also very prompt.",
      author: "Pahamza Pattur",
    },
    {
      id: 4,
      text: "Excellent system and no delays right from the placing order to till the results of blood samples received on line.I give references to my friends and relatives.",
      author: "Cherukuru Venkataramanaiah",
    },
    {
      id: 5,
      text: "The  services in respect of collecting the blood samples and the ease with which it has been done needs word of appreciation",
      author: "Rakesh Chopra",
    }
  ];

  const cardData = [
    {
      header: "Free Sample Collection",
      text: "Our certified Phlebotomists will collect samples from the comfort of your doorstep.",
      imgUrl: "/hand-package.png"
    },
    {
      header: "Fully Automated Labs",
      text: "Our test centers share e-reports within 24-48 hours of sample collection.",
      imgUrl: "/cpu.png"
    },
    {
      header: "On-time Mantra",
      text: "Report on-time, Home Collection in Less than 60 Mins",
      imgUrl: "/alarm-clock.png"
    },
    {
      header: "2000 mn+ Tests carried out",
      text: "With presence in over 500 cities, we are able to cater to most of our customers.",
      imgUrl: "/loupe.png"
    }
  ];

  const imgData = [
    {
      url: "/feature6.png"
    },
    {
      url: "/feature7.png"
    },
    {
      url: "/feature1.png"
    },
    {
      url: "/feature2.png"
    },
    {
      url: "/feature3.png"
    },
    {
      url: "/feature4.png"
    },
    {
      url: "/feature5.png"
    }
  ]

  if (isPageNotFound) {
    return <div className="flex items-center justify-center h-screen">
      <NotFound />
    </div>
  }


  if (!landingPage) {
    return <div className="flex items-center justify-center h-screen">
      <div className="loader">
        <div className="loader-text">Loading...</div>
        <div className="loader-bar"></div>
      </div>
    </div>
  }

  const { header, packages, faqs, testimonials, media } = landingPage;
  const name = ['Package 1', 'Package 2', 'Package 3']

  const colors = ["bg-blue-100", "bg-green-100", "bg-yellow-100", "bg-pink-100", "bg-purple-100", "bg-teal-100"];

  return (
    <>
      {isLoading ? (<div className="flex items-center justify-center h-screen">
        <Spinner className="w-8 h-8 text-blue-500" />
      </div>) : (
        <main className="bg-white max-h-full max-w-full">
          <Hero
            bgImage={media[0].url}
            packageByLandingPages={packageByLandingPage}
            count={packageTestCounts}
            logo={media[1].url}
            header={header}
            name={name}
            bookpackageItem={bookpackageItem}
            isPackageLoading={isPackageLoading}
            packageByLandingPage={packageByLandingPage}
            colors={colors}
            headerDescription={headerDescription}
            landingPage={landingPage}
          />

          <section>
            <div className="bg-[#f7f7f7] hidden sm:block md:mx-0 p-6 rounded-sm">
              <h1 className="font-normal text-center py-4 text-3xl md:text-4xl txt font-rubik">
                Packages
              </h1>
              <div className="mx-3 flex flex-wrap justify-start md:justify-center lg:justify-start md:gap-6">
                {packageByLandingPage.map((packageItem) => (
                  <div
                    key={packageItem._id}
                    className="mb-4 rounded-lg w-96 overflow-hidden bg-white h-full  p-4 border shadow-gray-200 shadow-sm"
                  >
                    <div className=" text-center">
                      <h2 className="md:text-xl p-3 text-black">
                        {packageItem.title}{" "}
                      </h2>
                    </div>

                    <div className="text-center">
                      <span className="text-gray-600  md:text-base">
                        {" "}
                        {packageItem?.selectedTest ? "" : `(${calculateTotalTestCount(packageItem)} Tests)`}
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
                            {packageItem.margin > 0 ? <p className=" bg-green-200 text-xl font-bold text-slate-700"> 1+1 Offer &#64; {okay.Price}</p> : null}
                          </h1>
                        ))}
                    </div>
                    <div className="flex justify-center items-center space-x-2 mt-2 mb-2">
                      {packageItem.discount ? (
                        <h1 className="flex mb-2 text-xl line-through my-auto text-red-500">
                          &#8377; {packageItem.discount}
                        </h1>
                      ) : null}
                      <p className="md:text-2xl text-2xl text-blue-600  p-2 font-bold mr-4">
                        &#8377; {packageItem?.perPersonData[0]?.Price}
                      </p>
                    </div>

                    <div className="m-1 flex ">
                      <div className=" w-full my-auto">
                        <button onClick={() => {
                          setBookpackageItem(packageItem.title);
                        }}
                          className="bg-[#2388C9] text-sm shadow-gray-400 shadow-sm font-bold text-white w-full py-2 rounded-lg md:px-3 px-3 lg:px-10 md:py-3">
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
                                title={`${profile?.name?.toUpperCase()} (${profile.tests.length})`}
                                content={
                                  <ul>
                                    {profile.tests.map((selectedTest) => (
                                      <li key={selectedTest._id} className="text-xs">
                                        {"- "} {selectedTest.test.toUpperCase()}
                                      </li>
                                    ))}
                                  </ul>
                                }
                              />
                            </div>
                          ))}
                          {selectedProfile?.selectedTests?.length > 0 ? (
                            <div className="overflow-auto w-full max-h-20 bg-gray-200 border ">
                              {selectedProfile?.selectedTests?.map((test, index) => (
                                <div key={index} className="bg-gray-100 p-1 text-sm">
                                  {"- "}{test?.test?.toUpperCase()}
                                </div>
                              ))}
                            </div>
                          ) : null}

                          {packageItem.otherTests.length > 0 && (
                            <div className="">
                              <AccordionPackage
                                title="Other"
                                content={
                                  <ul>
                                    {packageItem.otherTests.map((otherTest) => (
                                      <li key={otherTest._id}>
                                        {"- "} {otherTest.name.toUpperCase()}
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
              </div>
            </div>
          </section>
          {/* <section className="banner  w-full  font-pop ">
            <div className="grid-cols-1 md:grid-cols-2 grid">
              <Image alt="Image" src={woo} className='w-full right-0 h-full' />
              <div className="md:ml-8 flex  px-1 py-20">
                <div className="mt-7">
                  <Box sx={{ width: '100%', padding: "20px" }}>
                    <Stepper className=" min-h-56" sx={{ height: '58px' }} activeStep={3} orientation="vertical">
                      {steps.map((label) => (
                        <Step key={label}>
                          <StepLabel>{label}</StepLabel>

                        </Step>
                      ))}
                    </Stepper>
                  </Box>
                </div>
                <div className="mr-12">
                  <h1 className=" text-2xl font-bold"> Why Us?</h1> <br />

                  <h3 className=" text-base font-bold">Quality & Trust assured</h3>

                  <h5 className=" text-sm font-light"> - 99.9% Accurate Reports</h5> <br />
                  <hr className="h-px my-2 bg-gray-200 border-0 dark:bg-gray-700"></hr>

                  <h3 className="text-base font-bold">On-time</h3>

                  <h5 className="  text-sm  font-light">- Report on-time, Home Collection in Less than 60 Mins</h5> <br />
                  <hr className="h-px my-2 bg-gray-200 border-0 dark:bg-gray-700"></hr>

                  <h3 className="text-base font-bold">Affordability</h3>

                  <h5 className="text-sm font-light">- 700+ Tests & Profiles at Budget-friendly Rates</h5>
                </div>
              </div>

            </div>

            {testimonials.length > 0 ? (
              <div className="bg-[#f7f7f7] my-5 ">
                <h1 className="font-bold text-black text-xl md:text-2xl py-4 pt-8  text-center">
                  What Customer&apos;s Say
                </h1>
                <div className="grid-cols-1 text-center ml-14 m md:grid-cols-1 w-9/12 md:my-8 md:ml-[13%] grid">
                  <BannerSection testimonials={testimonials} />
                </div>
              </div>
            ) : (null)}
          </section> */}

          <section>
            <div className="relative px-4 py-6 sm:px-8 sm:py-8 md:px-16 md:py-10">
              <div className="absolute inset-0 bg-[url('/doctor.jpg')] bg-fixed bg-cover bg-no-repeat opacity-30"></div>
              <div className="relative z-10 flex flex-col items-center md:flex-row md:items-center">
                <img src="/google-review.png" height={150} width={200} alt="google review" className="mb-4 md:mb-0" />
                <div className="text-center md:text-left md:mx-6">
                  <p className="text-red-500 text-xs sm:text-sm md:text-sm uppercase tracking-widest font-rubik">Feedback</p>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-thin txt font-rubik">Patient's Testimonials</p>
                  <p className="text-md sm:text-lg md:text-lg mt-1 txt font-rubik">Trusted by Thousands</p>
                </div>
              </div>
              {/* Testimonials */}
              <div className="relative mt-6 sm:mt-8 md:mt-10">
                <Slider {...settings} className="mb-4 sm:mb-6 md:mb-8">
                  {testimonialsData.map((testimonial) => (
                    <div key={testimonial.id} className="px-2 sm:px-4">
                      <div className="bg-white border border-gray-200 m-[10px] rounded-sm h-auto p-4 sm:p-6">
                        <div className="flex items-center mb-2">
                          {[...Array(5)].map((_, index) => (
                            <StarIcon key={index} className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
                          ))}
                        </div>
                        <p className="my-2 text-sm sm:text-base txt font-rubik">{testimonial.text}</p>
                        <p className="mt-4 rounded-sm text-sm sm:text-md font-medium txt font-rubik">{testimonial.author}</p>
                      </div>
                    </div>
                  ))}
                </Slider>
              </div>
            </div>
          </section>

          <section className="mt-12">
            <div className="flex flex-col items-center">
              <p className="text-red-600 text-sm font-normal uppercase tracking-widest font-rubik">Best Lab In India</p>
              <div className="border border-b-0 font-medium border-red-600 w-12 mt-2" />
              <p className="text-4xl mt-6 font-normal tracking-wider txt font-rubik">Why Choose Us?</p>
            </div>
            <div className="flex flex-row flex-wrap justify-center mb-16">
              {cardData.map((card, index) => (
                <div key={index} className="p-2 m-1 mt-6 w-[97%] sm:w-auto md:w-[280px]">
                  <div className="h-[180px] w-full bg-white border rounded-xl shadow-[1px_0px_8px_3px_#00000024] flex flex-col items-center justify-center p-4">
                    <img src={card.imgUrl} alt="My Icon" className="text-red-600 h-12 w-12 mt-4" />
                    <div className="mt-3">
                      <p className="text-md font-medium text-center txt font-rubik">
                        {card.header}
                      </p>
                      <p className="mt-1 text-sm text-center mb-3 text-gray-600 font-rubik">
                        {card.text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="bg-[url('/background1.png')] h-56 sm:h-72">
              <div className=" flex justify-center">
                <p className="mt-6 text-3xl sm:text-4xl txt font-rubik">Our Accreditations</p>
              </div>
              <div className="flex justify-center mt-8 mx-4 gap-2 sm:gap-4 flex-nowrap px-2 sm:px-0">
                <img src="/s1.png" className="w-1/5 sm:w-28 md:w-32" />
                <img src="/s2.png" className="w-1/5 sm:w-28 md:w-32" />
                <img src="/s3.png" className="w-1/5 sm:w-28 md:w-32" />
                <img src="/s4.png" className="w-1/5 sm:w-28 md:w-32" />
                <img src="/s5.png" className="w-1/5 sm:w-28 md:w-32" />
              </div>
            </div>
          </section>

          <section >
            <img src="/map.png" className="px-0 md:px-16" />
          </section>

          <section>
            <div className="bg-[url('/background2.png')] min-h-[480px] h-auto md:min-h-[520px] lg:min-h-[550px]">
              <div className="flex flex-col items-center">
                <p className="mt-8 text-red-600 text-sm uppercase tracking-widest font-rubik">Lab Video</p>
                <div className="border border-b-0 font-medium border-red-600 w-12 mt-2" />
                <p className="text-4xl mt-6 font-normal tracking-wider text-center txt font-rubik">Our Lab</p>
                <div className="bg-white rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] flex justify-center h-[30vh] md:h-[55vh] w-[90%] sm:w-[75%] md:w-[60%] lg:w-[50%] xl:w-[45%] mt-8">
                  <iframe width="100%" height="100%" className="p-3" src="https://www.youtube.com/embed/E3yK57e_PV8?si=tDU_MKpDCCpeX29B" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen>
                  </iframe>
                </div>
              </div>
            </div>
          </section>
          <section>
            <div className="bg-[url('/background1.png')] h-56 sm:h-72">
              <div className="flex justify-center">
                <p className="font-rubik mt-6 text-3xl tracking-wide sm:text-4xl txt">Featured In</p>
              </div>
              <div className="mt-8 mb-8 mx-4 sm:mx-8 md:mx-16">
                <Slider {...featureTestinomials} className="mb-4 sm:mb-6 md:mb-8">
                  {imgData.map((i, index) => (
                    <div key={index} className="p-1">
                      <div className="mx-3 border rounded-2xl h-24 w-36 md:h-32 md:w-52 hover:scale-105 transition-transform duration-300">
                        <img src={i.url} className="h-full w-full p-1" />
                      </div>
                    </div>

                  ))}
                </Slider>
              </div>
            </div>
          </section>

          <section className="faq mt-4 bg-white font-pop mb-4 flex justify-center p-6 md:mx-0 w-full h-full">
            {faqs.length > 0 ? (
              <div className="w-full md:w-11/12">
                <div className="flex justify-center font-pop space-x-2">
                  <div className="border-l-[#3B83FF] border-4"></div>
                  <h1 className="font-medium text-center txt font-rubik">FAQS</h1>
                </div>
                <h1 className="font-medium text-lg md:text-xl p-2 text-center txt font-rubik">
                  Frequently asked questions
                </h1>
                <div className="mt-4 max-h-96 overflow-y-auto font-pop md:mb-10 mb-14 faq-container md:w-full">
                  {faqs.map((faq, i) => (
                    <div key={i} className="pb-1 justify-center flex font-bold txt font-rubik">
                      <AccordionFaq
                        title={faq.question}
                        className="accordion-custom"
                        content={<ul className="px-4 txt font-rubik">{faq.answer}</ul>}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section >
            <div className="bg-[url('/background2.png')] ">
              <div className="flex  justify-center">
                <a
                  href="#"
                  onClick={(e) => {
                    sendWhatsappMsg();
                    e.preventDefault();
                  }}
                >
                  <Image
                    alt="Image"
                    src={whatsppImage}
                    className="h-auto my-12 max-w-xl rounded-lg shadow-xl dark:shadow-gray-800"
                  />
                </a>
              </div>
            </div>
          </section>

          <footer className="w-full bg-[#EDEDED] pb-8">
            <div className="px-4 sm:px-8 lg:px-16">
              <div className="flex flex-col lg:flex-row justify-between pt-12 gap-8">

                {/* Download the App Section */}
                <div className="flex-1 ">
                  <p className="txt text-2xl sm:text-3xl lg:text-xl font-medium sm:tracking-wide font-rubik">Download the App for Free</p>
                  <div className="pt-4 flex flex-row gap-4">
                    <a href="https://play.google.com/store/apps/details?id=com.illionsoft.thyrocare&utm_source=Thyrocare_App&utm_medium=Appdownload&utm_campaign=AppEmlDwld" target="_blank">
                      <img src="/google-play.png" className="h-16 w-44 sm:h-20 sm:w-48 lg:h-12 lg:w-32" />
                    </a>
                    <a href="https://apps.apple.com/in/app/thyrocare/id1117762349" target="_blank">
                      <img src="/app-store.png" className="h-16 w-44 sm:h-20 sm:w-48 lg:h-12 lg:w-32" />
                    </a>
                  </div>
                </div>


                {/* Follow Us Section */}
                <div className="flex-1">
                  <p className="txt text-xl font-medium sm:text-xl font-rubik">Follow us</p>
                  <div className="flex flex-wrap gap-4 pt-4">
                    <a href="https://www.instagram.com/thyrocareindia/" target="_blank">
                      <div className="border h-8 w-8 flex justify-center items-center" style={{
                        background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                      }}>
                        <BsInstagram className="text-white h-4 w-4" />
                      </div>
                    </a>
                    <a href="https://www.facebook.com/Thyrocare/" target="_blank">
                      <div className="border h-8 w-8 flex justify-center items-center bg-[#1877F2]">
                        <BsFacebook className="text-white h-5 w-5" />
                      </div>
                    </a>
                    <a href="https://www.youtube.com/c/thyrocare" target="_blank">
                      <div className="border h-8 w-8 flex justify-center items-center bg-[#E60023]">
                        <BsYoutube className="text-white h-5 w-5" />
                      </div>
                    </a>
                    <a href="https://x.com/thyrocare/" target="_blank">
                      <div className="border h-8 w-8 flex justify-center items-center bg-black">
                        <BsTwitterX className="text-white h-4 w-4" />
                      </div>
                    </a>
                  </div>
                </div>

                {/* Payment Partner Section */}
                <div className="flex-1">
                  <p className="txt text-xl sm:text-xl font-medium font-rubik">Our Payment Partner</p>
                  <div className="pt-4 flex gap-2 mx-2">
                    <a href="#"><img src="/g-pay.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/paytm.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/phone-pe.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/pay.png" className="w-[90%]" /></a>
                  </div>
                  <div className="pt-4 flex gap-2 mx-2">
                    <a href="#"><img src="/master-card.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/maestro.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/visa.png" className="w-[90%]" /></a>
                    <a href="#"><img src="/rupay.png" className="w-[90%]" /></a>
                  </div>
                </div>
              </div>
            </div>
          </footer>

          <div className="bg-[#BB1C2B] sm:mb-0 mb-8">
            <p className="text-center py-4 text-white text-sm tracking-wider">
              Copyright &copy; 2024 Bookmytest. All rights reserved. Design By <span className=" font-extrabold hover:text-blue-600 cursor-pointer"><a href="https://excitesystems.com/" target="_blank">Excite Systems</a></span>
            </p>
          </div>

          <div className="sm:hidden flex justify-between w-full fixed bottom-0 z-50 ">
            <Button
              onClick={sendWhatsappMsg}
              sx={{
                width: '50%',
                bgcolor: '#4CAF50',
                color: '#FFFFFF',
                borderRadius: '0',
                '&:hover': {
                  bgcolor: '#4CAF50',
                },
                '&:disabled': {
                  bgcolor: '#4CAF50',
                }
              }}
            >
              WHATSAPP
            </Button>
            <Button onClick={mobileCall} sx={{
              width: '50%',
              bgcolor: '#2196F3',
              color: '#FFFFFF',
              borderRadius: '0',
              '&:hover': {
                bgcolor: '#2196F3',
              },
              '&:disabled': {
                bgcolor: '#2196F3',
              }
            }}>CALL</Button>
          </div>
        </main>
      )}
    </>
  );
};

export default LandingPage;
