import React from 'react'

// Component for rendering tests for a single profile
const TestsByProfile = ({ isOpen, tests, testSelection, checkingbitch }) => {
    return (
        isOpen && (
            <div className='p-4 '>
                <div className=' '>
                    <div>
             
                   
                            <div className='flex gap-2 mt-4'>
                                <input
                                    type='checkbox'
                                    className=''
                                    checked={checkingbitch}
                                    onChange={testSelection}
                                />
                                <h1 className='text-white'>{tests.test}</h1>
                            </div>
          
                    </div>
            
                </div>
            </div>
        )
    );
};

export default TestsByProfile