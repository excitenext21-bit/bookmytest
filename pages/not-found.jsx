import React from 'react'
import NotFoundimg from "../public/404Not.png"
import Image from "next/image";
import { useRouter } from 'next/router';

export default function NotFound() {

    const router = useRouter();

    const handleGoBack = () => {
        router.push('/'); // Redirects to the home page
    };
    return (
        <div className=" grid grid-cols-2">
            <div className='PageNot-Found-Style'>
                <Image src={NotFoundimg} alt="Page Not Found Image" />
            </div>
            <div className=' flex justify-center  items-center text-center'>
                <div className=''>
                    <h1 className=" text-2xl ">404 Page Not Found</h1>
                    <h2 className="my-5 ">The requested URL page was not found on this server.</h2>
                    <button onClick={handleGoBack} className="bg-blue-500 ml-[2%] hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                        Go Back
                    </button>
                </div>
            </div>
        </div>
    )
}


