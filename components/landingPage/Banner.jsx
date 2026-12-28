import React, { useEffect } from "react";
import Slider from "react-slick";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const BannerSection = ({ testimonials }) => {
  // Custom Arrow Components
  const CustomPrevArrow = (props) => (
    <button
      {...props}
      className="absolute  bottom-16 z-50  left-0 transform "
      
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="w-7 h-7 "
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 19l-7-7 7-7"
        />
      </svg>
    </button>
  );

  const CustomNextArrow = (props) => (
    <button
      {...props}
      className="absolute bottom-16 right-4 transform "
      
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="w-7 h-7 "
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5l7 7-7 7"
        />
      </svg>
    </button>
  );

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    prevArrow: <CustomPrevArrow />,
    nextArrow: <CustomNextArrow />,
  };

  return (
    <>
      <div className="banner-sec">
      
        {/* SVG Lines */}
        <Slider {...sliderSettings}>
          {/* Slide 1 */}
          {testimonials.map((testimonial, i) => (
            <div
              key={i}
              className="slide "
            >
              <div className="w-11/12 md:pl-16 ">
                <h1 className="md:text-2xl block font-medium mb-4 ">
                  {testimonial.author}
                  {/* <br></br>
                  <span className="text-amber-400">&#9733;</span>
                  <span className="text-amber-400">&#9733;</span>
                  <span className="text-amber-400">&#9733;</span>
                  <span className="text-amber-400">&#9733;</span>
                  <span className="text-amber-400">&#9734;</span> */}
                </h1>

                <p className="md:text-lg   mb-8 z-10">{testimonial.content}</p>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </>
  );
};

export default BannerSection;
