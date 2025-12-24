// import React, { useState } from "react";
// import { Link } from "react-router-dom";

// function Header() {
//     const [isOpen, setIsOpen] = useState(false);
//     return (
//         <header className="w-full bg-blue-950">
//             <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

//                 <div className="text-white text-xl font-bold font-sans">Digital Ocean</div>

//                 <ul className="hidden md:flex gap-8 text-white text-sm">
//                     <li className="hover:text-gray-300"><Link to="/">Home</Link></li>

//                     <li className="hover:text-gray-300"><Link to="/about">About</Link></li>

//                     <li className="hover:text-gray-300"><Link to="/contact">Contact Us</Link></li>
//                 </ul>

//                 <div className="flex gap-3">
//                     <button className="bg-blue-800 text-white text-sm gap-2 px-4 py-2 rounded-md transition">Sign in </button>
//                     <button className="bg-blue-800 text-white text-sm px-4 py-2 rounded-md transition">Log In</button>
//                 </div>

//                 <button className="md:hidden text-white text-2xl" onClick={() => setIsOpen(!isOpen)} >|||</button>

//                 {isOpen (
//                      <div className="md:hidden bg-blue-900 px-6 py-4 space-y-4 text-white text-sm">
//                         <Link to="/" className="block">Home</Link>
//                         <Link to="/about" className="block">About</Link>
//                         <Link to="/contact" className="block">Contact Us</Link>

//                         <hr />
//                         <button className="w-full bg-blue-800 rounded-md">Sign Up</button>
//                         <button className="w-full bg-blue-800 rounded-md">Log In</button>
//                     </div>
//                 ) }
//             </nav>
//         </header>
//     );
// }
// export default Header;

import React, { useState } from "react";
import { Link } from "react-router-dom";

function Header() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="w-full bg-blue-950">
            <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">


                <div className="text-white text-xl font-bold font-sans">
                    Digital Ocean
                </div>


                <ul className="hidden md:flex gap-8 text-white text-sm">
                    <li className="hover:text-gray-300">
                        <Link to="/">Home</Link>
                    </li>
                    <li className="hover:text-gray-300">
                        <Link to="/about">About</Link>
                    </li>
                    <li className="hover:text-gray-300">
                        <Link to="/contact">Contact Us</Link>
                    </li>
                </ul>

                <div className="hidden md:flex gap-3">
                    <button className="bg-blue-800 text-white text-sm px-4 py-2 rounded-md">
                        Sign In
                    </button>
                    <button className="bg-blue-800 text-white text-sm px-4 py-2 rounded-md">
                        Log In
                    </button>
                </div>

                <button
                    className="md:hidden text-white text-2xl"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    ☰
                </button>
            </nav>

            {isOpen && (
                <div className="md:hidden bg-blue-950 px-6 py-4 space-y-4 text-white text-sm">
                    <Link to="/" className="flex justify-center">Home</Link>
                    <Link to="/about" className="flex justify-center">About</Link>
                    <Link to="/contact" className="flex justify-center">Contact Us</Link>

                    <hr className="border-white" />

                    <button className="w-full bg-blue-800 py-2 rounded-md">
                        Sign In
                    </button>
                    <button className="w-full bg-blue-800 py-2 rounded-md">
                        Log In
                    </button>
                </div>
            )}
        </header>
    );
}

export default Header;
