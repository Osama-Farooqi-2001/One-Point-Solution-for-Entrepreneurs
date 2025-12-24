import React from "react";
import FooterImages from "../Constants/FooterImages";

function Footer() {
  return (
    <footer className="w-full bg-blue-950 py-8">

      <div>
        <h2 className="text-white font-bold text-xl md:text-xl flex items-center justify-center font-sans mb-6"> Our Branches </h2>
      </div>

      <div className="flex flex-col sm:flex-row justify-center flex-wrap gap-6 sm:gap-10 text-white">
        {FooterImages.map((item) => (
          <div key={item.id} className="flex flex-col items-center">
            <img src={item.image} alt={item.name} className="w-auto h-auto sm:w-40 sm:h-40 object-cover" />
            <p className="font-bold text-center">{item.name}</p>
          </div>
        ))}
      </div>

      <hr className="border-t border-white my-4 w-11/12 mx-auto" />

      <p className="text-white text-sm sm:text-base flex justify-center"> © 2025 Digital Ocean. All rights reserved. </p>
    </footer>
  );
}

export default Footer;
