import React from "react";
import about_image from "../assets/about_image.png";
import BackButton from "../components/BackButton";

const About = () => {
  return (
    <div className="mx-4 sm:mx-[10%]">
            <div className="pt-6">
        <BackButton title="Home" fallbackRoute="/" />
      </div>

      {/* About Section */}
      <div className="my-16">

        <h1 className="text-4xl font-bold text-center mb-12 text-blue-600">
          ABOUT US
        </h1>

        {/* Image + Paragraphs Flex */}
        <div className="flex flex-col md:flex-row gap-15 items-centermy-10 mb-10">

          {/* Image */}
          <div className="md:w-1/2">
            <img
              src={about_image}
              alt="About"
              className="w-full rounded-2xl shadow-lg"
            />
          </div>

          {/* Paragraphs */}
          <div className="md:w-1/2 flex flex-col gap-6 text-gray-600 text-lg leading-8">

            <p>
              Welcome to Priscripto, your trusted online platform for
              healthcare services. We are dedicated to providing you with
              easy access to quality medical care and personalized health
              solutions. Our mission is to connect patients with experienced
              healthcare professionals, ensuring the best possible care from
              the comfort of your home.
            </p>

            <p>
              At Priscripto, we understand the importance of convenience and
              accessibility in healthcare. Our user-friendly platform allows
              you to book appointments, consult doctors, and manage health
              records seamlessly. We are committed to building a trusted and
              compassionate healthcare experience for everyone.
            </p>

          </div>
        </div>
      </div>


      {/* Mission & Vision Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-16">

        {/* Mission Card */}
        <div className="border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-lg transition duration-300">

          <h2 className="text-2xl font-bold mb-4 text-blue-600">
            Our Mission
          </h2>

          <p className="text-gray-600 text-lg leading-7">
            To revolutionize healthcare delivery by making it more
            accessible, convenient, and personalized for everyone.
          </p>
        </div>

        {/* Vision Card */}
        <div className="border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-lg transition duration-300">

          <h2 className="text-2xl font-bold mb-4 text-blue-600">
            Our Vision
          </h2>

          <p className="text-gray-600 text-lg leading-7">
            To be the leading provider of innovative healthcare solutions
            that empower patients and improve lives worldwide.
          </p>
        </div>
      </div>

      {/* Why Choose Us Section */ }

      <div className="my-16">

          <h2 className="text-blue-600 text-3xl font-bold mb-4 text-center">
            Why Choose Us
          </h2>

          <p className="text-gray-600 text-lg leading-7 text-center max-w-3xl mx-auto mb-10">
            At Priscripto, we are committed to providing you with the best
            healthcare experience through trusted professionals, advanced
            technology, and personalized care.
          </p>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Card 1 */}
            <div className="border rounded-2xl p-6 shadow-sm hover:shadow-lg transition duration-300 gap-6 border-gray-200">
              <h3 className="text-xl font-bold mb-3 text-blue-600">
                Experienced Professionals
              </h3>

              <p className="text-gray-600 leading-7">
                Our team of doctors and healthcare providers are highly
                qualified and dedicated to delivering exceptional care.
              </p>
            </div>

            {/* Card 2 */}
            <div className="border rounded-2xl p-6 shadow-sm hover:shadow-lg transition duration-300 gap-6 border-gray-200">
              <h3 className="text-xl font-bold mb-3 text-blue-600">
                Convenience
              </h3>

              <p className="text-gray-600 leading-7">
                Access healthcare services from the comfort of your home
                with our easy-to-use online platform.
              </p>
            </div>

            {/* Card 3 */}
            <div className="border rounded-2xl p-6 shadow-sm hover:shadow-lg transition duration-300 gap-6 border-gray-200">
              <h3 className="text-xl font-bold mb-3 text-blue-600">
                Personalized Care
              </h3>

              <p className="text-gray-600 leading-7">
                We tailor our healthcare services to match your unique
                medical needs and preferences.
              </p>
            </div>

            {/* Card 4 */}
            <div className="border rounded-2xl p-6 shadow-sm hover:shadow-lg transition duration-300 gap-6 border-gray-200">
              <h3 className="text-xl font-bold mb-3 text-blue-600">
                Comprehensive Services
              </h3>

              <p className="text-gray-600 leading-7">
                From general consultations to specialized treatments,
                we provide complete healthcare solutions.
              </p>
            </div>

            {/* Card 5 */}
            <div className="border rounded-2xl p-6 shadow-sm hover:shadow-lg transition duration-300 gap-6 border-gray-200">
              <h3 className="text-xl font-bold mb-3 text-blue-600">
                Trusted Platform
              </h3>

              <p className="text-gray-600 leading-7">
                Your privacy and medical data are always protected with
                our secure healthcare platform.
              </p>
            </div>

          </div>
        </div>

      {/* Team Section */}
      <div className="my-16 w-full">

        <h2 className="text-3xl font-bold text-center mb-6 text-blue-600">
          Our Team
        </h2>

        <p className="text-lg text-gray-600 text-center mb-8">
          Meet our dedicated healthcare professionals passionate about
          delivering exceptional care.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-gray-200">

          <div className="border rounded p-5 shadow-sm border-gray-200 flex flex-row items-center text-center gap-4 ">
            <div>
              <img
                src="src\assets\doc6.png"
                alt="Dr. Sampath Kumar"
                className="w-auto h-auto  rounded-full mb-1 shadow-md"
              />
            </div>
            <div>
            <h3 className="font-bold text-xl">Dr. Sampath Kumar</h3>
            <p className="text-gray-600">
              General Practitioner with 15+ years of experience.
            </p>
            </div>
          </div>

          <div className="border rounded-xl p-5 shadow-sm border-gray-200 flex flex-row items-center text-center gap-4">
            <div>
              <img
                src="src\assets\doc7.png"
                alt="Dr. Wasu Nanayakkara"
                className="w-auto h-auto rounded-full mb-1 shadow-md"
              />
            </div>
            <div>
            <h3 className="font-bold text-xl">Dr. Wasu Nanayakkara</h3>
            <p className="text-gray-600">
              Pediatrician specializing in child wellness.
            </p>
          </div>
          </div>

          <div className="border rounded-xl p-5 shadow-sm border-gray-200 flex flex-row items-center text-center gap-4">
            <div>
              <img
                src="src\assets\doc8.png"
                alt="Dr. Michael Dilhara"
                className="w-auto h-auto rounded-full mb-1 shadow-md"
              />
            </div>
            <div>
            <h3 className="font-bold text-xl">Dr. Michael Dilhara</h3>
            <p className="text-gray-600">
              Cardiologist focused on preventive heart care.
            </p>
          </div>
          </div>

          <div className="border rounded-xl p-5 shadow-sm border-gray-200 flex flex-row items-center text-center gap-4">
            <div>
              <img
                src="src\assets\doc9.png"
                alt="Dr. Sara danushi"
                className="w-auto h-auto rounded-full mb-1 shadow-md"
              />
            </div>
            <div>
            <h3 className="font-bold text-xl">Dr. Sara danushi</h3>
            <p className="text-gray-600">
              Dermatologist with expertise in skincare treatment.
            </p>
          </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default About;