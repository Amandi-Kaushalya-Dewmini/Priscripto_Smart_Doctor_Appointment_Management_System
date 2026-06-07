import React from "react";
import logo from "../assets/logo.svg";
import { NavLink } from "react-router-dom";

const Footer = () => {
  return (
    <div className="bg-gray-100 mt-0 w-full mx-auto ">

    <div className="md:mx-10">

      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-10 text-sm">

        {/* Left Section */}
        <div>
          <img className="mb-5 w-40" src={logo} alt="logo" />

          <p className="w-full md:w-2/3 text-gray-600 leading-6">
            We provide trusted and convenient doctor appointment booking
            services with modern healthcare solutions for patients and doctors.
          </p>
        </div>


        {/* Quick Links */}
            <div>
                <p className="text-xl font-medium mb-5">QUICK LINKS</p>

                <ul className="flex flex-col gap-2 text-gray-600">

             <NavLink to="/">
               <li>Home</li>
             </NavLink>

              <NavLink to="/doctor">
                <li>All Doctors</li>
              </NavLink>

             <NavLink to="/about">
             <li>About Us</li>
             </NavLink>

             <NavLink to="/contact">
               <li>Contact</li>
             </NavLink>

             </ul>
            </div>
     

        {/* Right Section */}
        <div>
          <p className="text-xl font-medium mb-5">GET IN TOUCH</p>

          <ul className="flex flex-col gap-2 text-gray-600">

            <li>
              <a href="tel:+94771234567" className="hover:text-blue-500">
                +94 77 123 4567
              </a>
            </li>

           <li>
              <a
               href="mailto:dewmidev@gmail.com"
                className="hover:text-blue-500"
              >
               dewmidev@gmail.com
              </a>
            </li>

          </ul>
        </div>

      </div>

      {/* Bottom Copyright */}
      <div>
        <hr />

        <p className="py-2 text-sm text-center mx-auto text-gray-600 ">
          Copyright 2026 @dewmi.dev - All Rights Reserved.
        </p>
      </div>

    </div>
    </div>
  );
};

export default Footer;