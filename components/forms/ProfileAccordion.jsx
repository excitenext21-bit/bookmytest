import React, { useState, useEffect } from 'react'

// Component for rendering a single profile
const ProfileAccordion = ({ profile, isOpen, profileSelection }) => {

    
    return (
        <div>
            <div
                className=' text-black gap-2 cursor-pointer mt-4 '
               
            >
                <input
                    type='checkbox'
                    className=''
                    checked={isOpen}
                    onChange={profileSelection}
                />
              
                <svg
                    data-accordion-icon
                    className={`w-3 h-7  shrink-0`}
                    aria-hidden='true'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='none'
                    viewBox='0 0 10 6'
                >
                    <path stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M9 5 5 1 1 5' />
                </svg>
            </div>
        </div>
    );
};

export default ProfileAccordion;