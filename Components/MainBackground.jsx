import React from "react";
import { HomePageImage, MainBackGround } from "../Constants/Images";

function MainBackground() {
  return (
    <main className="grow min-h-[calc(100vh-140px)] p-8 bg-cover bg-center bg-no-repeat" style={{backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${MainBackGround})`,}}>
      <section className="flex flex-col-reverse md:flex-row items-center text-white gap-8">
        
        <div className="md:pl-20 text-center md:text-left">

          <h1 className="text-3xl md:text-4xl font-extrabold"> Welcome To Digital Ocean </h1>
          <p className="mt-2"> Begin your Coding journey with us today </p>

        </div>

        <img src={HomePageImage} alt="Home" className=" w-120 sm:w-120 md:w-120 rounded-xl object-cover"/>

      </section>
    </main>
  );
}

export default MainBackground;
