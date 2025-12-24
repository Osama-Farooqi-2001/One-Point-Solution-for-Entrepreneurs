import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import { AboutImg, MainBackGround } from "../Constants/Images";

function About() {
    return (
        <>
            
            <main className="grow min-h-[calc(100vh-140px)] p-8 bg-cover bg-center bg-no-repeat " style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${MainBackGround})`, }}>
                <section className="flex flex-col-reverse md:flex-row items-center text-white gap-8">
                    <div className="md:pl-20 text-center md:text-left pt-20 pl-10">
                        <h2 className="text-3xl md:text-4xl font-extrabold"> About</h2>
                        <p className="mt-2"> &nbsp; Digital Ocean aims in providing industry level skills to its student for hands on expereince</p>
                    </div>

                    <img src={AboutImg} alt={AboutImg} className="w-120 sm:w-120 md:w-120 rounded-xl object-cover mt-2"></img>
                </section>
            </main>
          
        </>
    )
}

export default About
