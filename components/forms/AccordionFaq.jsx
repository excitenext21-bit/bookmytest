import React, { useState } from "react";

const AccordionFaq = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div
      className={`${
        isOpen ? "bg-white" : "bg-white"
      } shadow-[#ccc] shadow-md p-5 md:w-8/12 w-full  mb-2`}
    >
      <div className=" p-2 cursor-pointer" onClick={toggleAccordion}>
        <div className={`flex justify-between items-center`}>
          <div className="  font-extralight p-2 Faq-Title text-sm">{title}</div>
          <div className="w-5 h-5 font-thin  bg-[#3B83FF]  rounded-full flex items-center text-white justify-center">
            <span className=" ">{isOpen ? "-" : "+"}</span>
          </div>
        </div>
      </div>
      {isOpen && (
        <div className="bg-white p-2  font-extralight text-xs">{content}</div>
      )}
    </div>
  );
};

export default AccordionFaq;
