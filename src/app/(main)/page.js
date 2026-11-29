"use client";

import "./home.css";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import HeroSection from "@/components/home/HeroSection";
import QuickSection from "@/components/home/QuickSection";
import NoticesSection from "@/components/home/NoticesSection";
import AboutSection from "@/components/home/AboutSection";
import WhyUsSection from "@/components/home/WhyUsSection";
import StatsSection from "@/components/home/StatsSection";
import BlogsSection from "@/components/home/BlogsSection";
import ActivitiesSection from "@/components/home/ActivitiesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FaqSection from "@/components/home/FaqSection";
import CtaSection from "@/components/home/CtaSection";
import SiteFooter from "@/components/home/SiteFooter";
import LoginModal from "@/components/home/LoginModal";

function HomePage() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="site-shell">
        <main>
          <HeroSection />
          <QuickSection />
          <NoticesSection />
          <AboutSection />
          <WhyUsSection />
          <StatsSection />
          <BlogsSection />
          <ActivitiesSection />
          <TestimonialsSection />
          <FaqSection />
          <CtaSection />
        </main>

        <SiteFooter />

        {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
      </div>
    </MotionConfig>
  );
}

export default HomePage;
