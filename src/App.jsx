import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "../Components/Header";
import Footer from "../Components/Footer";

import Home from "../Components/HomeMaster";
import About from "../Components/About";
import ContactUs from "../Components/ContactUs";

function App() {
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<ContactUs />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
