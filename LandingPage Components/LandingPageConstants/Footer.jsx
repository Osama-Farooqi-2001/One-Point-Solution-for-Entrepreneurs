// import React from "react";
// import FooterImages from '../../Constants/FooterImages'

// function Footer() {
//   return (
//     <footer className="w-full bg-blue-950 py-8">

//       <div>
//         <h2 className="text-white font-bold text-xl md:text-xl flex items-center justify-center font-sans mb-6"> Our Branches </h2>
//       </div>

//       <div className="flex flex-col sm:flex-row justify-center flex-wrap gap-6 sm:gap-10 text-white">
//         {FooterImages.map((item) => (
//           <div key={item.id} className="flex flex-col items-center">
//             <img src={item.image} alt={item.name} className="w-auto h-auto sm:w-40 sm:h-40 object-cover" />
//             <p className="font-bold text-center">{item.name}</p>
//           </div>
//         ))}
//       </div>

//       <hr className="border-t border-white my-4 w-11/12 mx-auto" />

//       <p className="text-white text-sm sm:text-base flex justify-center"> © 2025 Digital Ocean. All rights reserved. </p>
//     </footer>
//   );
// }

// export default Footer;


import React from "react";

function Footer() {
  return (
    <footer className="w-full bg-blue-950 py-12 px-6 sm:px-12 md:px-20 text-white font-sans">
      {/* Main Links Container */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
        
        {/* Brand/Contact Column */}
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold tracking-wide italic">Upstart</h2>
          <div className="flex flex-col gap-2 text-sm text-gray-300">
            <p className="flex items-center gap-2"><span>📍</span> Karachi</p>
            <p className="flex items-center gap-2"><span>📞</span> 0342-2244545</p>
            <p className="flex items-center gap-2"><span>✉️</span> info@upstart.com</p>
          </div>
        </div>

        {/* Explore Column */}
        <div>
          <h3 className="font-bold text-base mb-4 text-white">Explore</h3>
          <ul className="flex flex-col gap-2 text-sm text-gray-300">
            <li><a href="/marketplace" className="hover:text-white transition">Marketplace</a></li>
            <li><a href="/mentors" className="hover:text-white transition">Book Mentors</a></li>
            <li><a href="/marketplace" className="hover:text-white transition">Join as Vendor</a></li>
          </ul>
        </div>

        {/* Support Column */}
        <div>
          <h3 className="font-bold text-base mb-4 text-white">Support</h3>
          <ul className="flex flex-col gap-2 text-sm text-gray-300">
            <li><a href="/contact" className="hover:text-white transition">Contact & Help</a></li>
          </ul>
        </div>

        {/* Account Column */}
        <div>
          <h3 className="font-bold text-base mb-4 text-white">Account</h3>
          <ul className="flex flex-col gap-2 text-sm text-gray-300">
            <li><a href="/login" className="hover:text-white transition">Sign In / Register</a></li>
          </ul>
        </div>

      </div>

      {/* Divider */}
      <hr className="border-t border-gray-700 max-w-7xl mx-auto my-6" />

      {/* Bottom Copyright Section */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400 gap-4">
        <p>© 2025 Upstart. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Made with <span className="text-red-500">❤️</span> for entrepreneurs
        </p>
      </div>
    </footer>
  );
}

export default Footer;