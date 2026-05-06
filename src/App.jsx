import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

// Layout Constants
import Header from '../LandingPage Components/LandingPageConstants/Header';
import Footer from '../LandingPage Components/LandingPageConstants/Footer';

// Page Modules
import Home from '../LandingPage Components/LandingPageMain/LandingpageHome/HomeMaster';
import Marketplace from '../LandingPage Components/LandingPageMain/LandingPageMarketplace/Marketplace';
import About from '../LandingPage Components/LandingPageMain/LandingPageAbout/About';
import ContactUs from '../LandingPage Components/LandingPageMain/LandingPageContactUs/ContactUs';
import Mentors from '../LandingPage Components/LandingPageMain/LandingPageMentors/FindMentors';

// Authentication Modules
import Login from '../CredentialsValidations/Login';
import Signup from '../CredentialsValidations/Signup';
import ForgotPassword from '../CredentialsValidations/ForgotPassword';

function AppContent() {
  const location = useLocation();
  const isAuthPage = ['/login', '/signup', '/forgot-password'].includes(location.pathname);

  return (
    <>
      {/* Header only for non-auth pages */}
      {!isAuthPage && <Header />}

      {/* Main content */}
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/mentors" element={<Mentors />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </main>

      {/* Footer only for non-auth pages */}
      {!isAuthPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;