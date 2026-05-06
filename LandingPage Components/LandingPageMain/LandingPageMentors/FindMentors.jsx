import React from "react";
import MentorsHero from '../LandingPageMentors/MentorsHero';
import MentorsGrid from '../LandingPageMentors/MentorsGrid';
import JoinMentorSection from '../LandingPageMentors/JoinMentorSection';
import { localMentors } from '../LandingPageMentors/mentorData';

export default function FindMentors() {
  return (
    <main className="w-full bg-slate-50 min-h-screen py-8 md:py-12 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* SECTION 1: HERO CONTAINER */}
        <MentorsHero />

        {/* SECTION 2: MENTORS SLIDESHOW GRID */}
        <MentorsGrid items={localMentors} />

        {/* SECTION 3: JOIN MENTOR SECTION */}
        <JoinMentorSection />

      </div>
    </main>
  );
}