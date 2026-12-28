// CreatePackageByLandingPage.js

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Spinner } from "@material-tailwind/react";
const CreatePackageByLandingPage = (props) => {
  const {
    openModal,
    closeModal,
    submitModal,
    disableSubmitButton,
    selectedPackageTitle,
    optionalTests,
    setOptionalTests,
    optionalTestsContent,
    handleCheckboxChangeOption,
    packagez,
    expandedProfiles,
    tests,
    mrp,
    productCode,
    setProductCode,
    page,
    setPage,
    productContent,
    setProductContent,
    discount,
    setDiscount,
    price,
    handleBenChange,
    selectedBen,
    handlePriceChange,
    handleAdd,
    perPersonData,
    handleDeleteBen,
    perPersonErrorMessage,
    margin,
    setMargin,
    packageData,
    setPackage,
    setPerPersonData
  } = props;
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const updMargin = (e) => {
    setMargin(e);
  }

  const filteredTests = tests.filter(test =>
    test.test.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function handleInput(event) {
    const inputValue = event.target.value;
    if (event.target.validity.valid) {
      setValue(inputValue);
    } else {
      setValue('');
    }
  }

  return (
    <div className="w-full">
      <div className="modal-container  border border-neutral-300  p-4 w-full  md:mt-[0%] md:ml-[0%]   rounded-sm md:w-full  md:max-w-[100%] lg:max-w-[100%] xl:max-w-[100%] 2xl:max-w-[100%]" onClick={(e) => e.stopPropagation()}>
        <h1 className="text-center font-bold text-base underline p-3">
          {selectedPackageTitle}
        </h1>

        <div className="grid md:grid-cols-1 grid-cols-1  gap-7">
          <div className="mt-2">
            <label className=" text-sm md:ml-4 ml-0 pt-2 ">
              Select Person Price (&#8377;)
            </label>

            <div className="p-2 flex  items-center justify-center md:mt-2">
              <div className="grid md:grid-cols-3  items-center md:flex gap-6 grid-cols-2">
                <select
                  className=" bg-white px-2 py-0"
                  onChange={handleBenChange}
                  value={selectedBen}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((ben) => (
                    <option key={ben} value={ben}>{ben}</option>
                  ))}
                </select>
                <div className="">
                  <label className="text-sm">Margin</label>
                  <input
                    type="number"
                    label="Enter Margin"
                    name="Margin"
                    placeholder="Enter Margin"
                    value={margin}
                    onChange={(e) => updMargin(e.target.value)}
                    className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-black bg-[#ffffff] leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
                <div className="">
                  <label className="text-sm">Project Id</label>
                  <input
                    required
                    type="string"
                    label="Enter reportCode"
                    name="reportCode"
                    placeholder="Enter reportCode"
                    value={productContent}
                    onChange={(e) => setProductContent(e.target.value)}
                    className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 text-black bg-white leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
                <div>
                  <button
                    onClick={handleAdd}
                    className={`text-white px-2 md:px-3 mt-2  md:m-3 btn-style-3  rounded ${!productContent
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                      }`}
                    disabled={!productContent}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
            <p className='text-red-700'>{perPersonErrorMessage.length ? perPersonErrorMessage : null}</p>
            <div className="">
              <h1 className="text-center"> Prices (&#8377;)</h1>
              <div className="max-h- min-h-20 grid-cols-1 grid  md:mb-6 px-4 border overflow-y-auto custom-scrollbar">
                {perPersonData.length === 0 ?
                  <p className=" text-red-500 flex justify-center items-center text-lg">Select alteast one per person data</p>
                  :
                  (<div>
                    {perPersonData.map((data, index) => (
                      <div className="flex p-2" key={index}>
                        <p className="space-x-6">
                          <span>{data.Ben} Person</span>
                          <span>Price : {data.Price}</span>
                          <span >reportCode : {data.productContent}</span>
                          <button>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              onClick={() => handleDeleteBen(index)}
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="w-6 h-6 text-red-600 pt-2"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </p>
                      </div>
                    ))}
                  </div>)
                }
              </div>

            </div>
          </div>
        </div>
        <div>
          <div className="grid gap-3  md:grid-cols-2">

            <div className="">
              <label className=" text-sm ">Cutting Price  (&#8377;)</label>
              <input
                required
                type="number"
                label="Enter Price"
                name="discount"
                placeholder="Enter Price"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 bg-white text-black leading-tight focus:outline-none focus:shadow-outline"
                min="0"
              />
            </div>

            <div className="">
              <label className="text-sm">MRP (&#8377;)</label>
              <input
                required
                readOnly
                label="Enter Cutting Price"
                name="discount"
                value={mrp}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full appearance-none border rounded-sm mb-2 text-sm py-3 px-4 bg-white text-black leading-tight focus:outline-none focus:shadow-outline"
                min="0"
                onInput={handleInput}
              />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-1">

            <div className="">
              <label className="text-sm">Api Content</label>
              <textarea
                required
                type="string"
                label="Enter product"
                name="product"
                rows={3}
                placeholder="Enter product"
                value={packageData}
                onChange={(e) => setPackage(e.target.value)}
                className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 bg-white text-black leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="">
              <label className="text-sm ">DSA Id</label>
              <input
                required
                type="string"
                label="Enter refCode"
                name="refCode"
                placeholder="Enter refCode"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 bg-white text-black leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            <div className="grid gap-2 md:grid-cols-1">
              <label className="text-sm ">Sequence number</label>
              <input
                required
                type="number"
                label="Enter sequence number"
                name="sequence number"
                placeholder="Enter sequence number"
                value={page}
                onChange={(e) => setPage(e.target.value)}
                className="w-full appearance-none border mb-2 rounded-sm text-sm py-3 px-4 bg-white text-black leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            <div className="border mb-3 border-gray-300 rounded-sm w-full dark:bg-gray-700">
              <div className="p-3">
                <label htmlFor="input-group-search" className="sr-only">Search</label>
                <div className="relative">
                  <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                    <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
                    </svg>
                  </div>
                  <input value={searchTerm}
                    onChange={handleSearchChange} type="text" id="input-group-search" className=" border border-neutral-300 bg-white text-black text-sm  focus:ring-blue-500 focus:border-black block w-48 ps-10 p-2.5 " placeholder="Search Option Test" />
                </div>
              </div>
              <div className="h-44 bg-white overflow-y-auto">
                {filteredTests && filteredTests.length > 0 ? (
                  filteredTests.map((test) => (
                    <ul key={test._id} className="px-3 pb-1 overflow-y-auto  custom-scrollbar text-sm text-gray-700 dark:text-gray-200" aria-labelledby="dropdownSearchButton">
                      <li>
                        <div key={test._id} className="flex items-center p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600">
                          <input
                            id={`checkbox-item-${test._id}`}
                            checked={optionalTests.includes(test._id)}
                            onChange={() => {
                              handleCheckboxChangeOption(test._id);
                            }}
                            type="checkbox"
                            value=""
                            className="w-4 h-4 bg-white text-blue-600  border-gray-300 rounded "
                          />
                          <label htmlFor={`checkbox-item-${test._id}`} className="w-full ms-2 text-sm font-medium text-gray-900 rounded dark:text-gray-300">{test.test} (<span>{test.mrp}</span>)</label>
                        </div>
                      </li>
                    </ul>
                  ))
                ) : (
                  <h2 className=" text-center">NO Test Found</h2>
                )}
              </div>
            </div>
          </div>
          <div className="grid gap-3 grid-cols-2">

          </div>
        </div>


        <div className="grid w-full">

        </div>
        <div className="p-3 gap-6 flex">
          <button
            onClick={closeModal}
            className="btn-style-1  px-4 font-normal h-6 rounded-sm"
          >
            Discard
          </button>
          <button
            onClick={submitModal}
            className={`btn-style-3 relative w-24 px-4 font-normal h-6 rounded-sm ${disableSubmitButton === true || !packageData || !productCode ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={disableSubmitButton === true || !packageData || !productCode}
          >
            {disableSubmitButton ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <Spinner className="w-4 h-4" color="blue" />
              </div>
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePackageByLandingPage;