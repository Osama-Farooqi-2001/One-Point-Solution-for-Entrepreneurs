import React from "react";
import Slider from "react-slick";

// Native slick-carousel styles required for structural layout
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function Testimonials({ items }) {
  const settings = {
    dots: false,           // Keeps the bottom pagination buttons hidden
    infinite: true,
    speed: 900,
    slidesToShow: 2,       // Displays 2 cards side-by-side
    slidesToScroll: 1,     // Moves 1 card at a time to bring a new one from the right
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: false,         // Keeps side arrows hidden
    responsive: [
      {
        breakpoint: 768,   // Mobile fallback
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        }
      }
    ]
  };

  if (!items || items.length === 0) return null;

  return (
    <section className="w-full bg-gray-50 py-20 px-6 border-t border-gray-200">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold text-blue-950 font-sans">Ecosystem Feedback</h3>
          <p className="text-gray-400 text-sm mt-1">What local founders are saying about our platform execution</p>
        </div>

        {/* Slider Frame */}
        <div className="testimonial-slider-container">
          <Slider {...settings}>
            {items.map((t, index) => (
              <div key={index} className="px-4 outline-none pb-4">
                {/* Bigger padding, taller minimum height, and modern shadow */}
                <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-md min-h-[220px] flex flex-col justify-between h-full hover:shadow-lg transition-shadow duration-300">
                  <p className="text-gray-600 text-base italic leading-relaxed mb-6">
                    "{t.quote}"
                  </p>
                  <div>
                    <h4 className="text-base font-bold text-blue-950">{t.author}</h4>
                    <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mt-1">
                      {t.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>

      </div>
    </section>
  );
}