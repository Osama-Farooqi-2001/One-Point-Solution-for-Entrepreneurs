import Header from "../Components/Header";
import Footer from "../Components/Footer";
import courses from "../Constants/sampledata";
import Slider from "react-slick";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const settings = {
  dots: true,
  infinite: true,
  speed: 300,
  slidesToShow: 3,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 768, settings: { slidesToShow: 1 } },
  ],
};

function Contact() {
  return (
    <>

      <main className="min-h-screen bg-[linear-gradient(rgba(0,0,0,0.5),rgba(0,0,0,0.5)),url('/images/test.jpg')] bg-cover bg-center bg-no-repeat px-6 py-12 text-white">
        
        <h1 className="text-center text-5xl font-bold mb-4"> Our Services </h1>

        <p className="text-center text-xl mb-12"> Quality education to our students ensuring project based learning </p>

        <div className="max-w-6xl mx-auto">
          <Slider {...settings}>
            {courses.map((course) => (
              <div key={course.id} className="px-3">
                <div className="bg-white/55 backdrop-blur-md rounded-xl p-6 text-center text-white">

                  <div className="flex justify-center mb-4"> <img src={course.images} alt={course.name} className="h-36 w-36 rounded-full object-cover"/> </div>

                  <h3 className="text-lg font-semibold mb-1"> {course.name} </h3>

                  <p className="text-sm">Code: {course.courseCode}</p>
                  <p className="text-sm">Duration: {course.duration}</p>
                  <p className="text-sm">Level: {course.level}</p>
                  <p className="text-sm">Instructor: {course.instructor}</p>
                  <p className="text-sm mb-4">Mode: {course.mode}</p>

                  <button className="bg-blue-900 hover:bg-blue-800 transition px-5 py-2 rounded-md text-sm font-medium"> Join Now </button>

                </div>
              </div>
            ))}
          </Slider>
        </div>

      </main>

    </>
  );
}

export default Contact;