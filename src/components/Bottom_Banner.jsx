import React from "react";
import { Link } from "react-router-dom";

const Bottom_Banner = () => {
    return (
        <div className="flex flex-col md:flex-row items-center justify-between w-full mx-auto mt-10 bg-primary rounded-lg">
            
            {/* Left Content */}
            <div className="flex-1 py-8 sm:py-10 md:py-16 lg:py-24 lg:pl-5">
        
            <div className="text-xl sm:text-2xl md:text-4xl font-semibold text-white leading-tight text-center md:text-left">
            <p>Book Appointment</p>
            <p className="mt-4">With 100+ Trusted Doctors</p>
            </div>
            
         \   <div className="mt-6 flex justify-center md:justify-start">
                <button>
                <Link to ="/CreateAccount" className="mt-6 bg-white hover:bg-gray-700 text-primary py-3 px-6 rounded-full shadow-md transition-all">
                Create Account
                </Link>
                </button>
                </div>

            </div>

            {/* Right Image */}
            <img src="src\assets\header_img.png" alt="header image" className="w-full max-w-md object-contain mt-10 md:mt-0" />


        </div>
    );
};

export default Bottom_Banner;
