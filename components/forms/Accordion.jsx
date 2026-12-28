
import React, { useState } from "react";


const Accordion = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className={`${isOpen ? "bg-white" : ""} rounded-lg mb-2 transition-colors duration-300`}>
      <div
        className="py-1 px-2 bg-gray-100 cursor-pointer"
        onClick={toggleAccordion}
      >
        <div className={`flex justify-between items-center`}>
          <h3 className="text-sm text-gray-800">{title}</h3>
          <span className="text-xl text-black">
            {isOpen ? "-" : "+"}
          </span>
        </div>
      </div>
      <div className={`${isOpen ? "block" : "hidden"} bg-white h-auto p-2 text-xs transition-all duration-500`} style={{ animation: `${isOpen ? "slideIn 0.4s ease-in-out" : "none"}` }}>
        {content}
      </div>
    </div>
  );
};

export default Accordion;
