"use client";

import { useState, useEffect } from "react";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import FooterComponent from "@/lib/components/navigation/footer";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import {  Smartphone, FileText, Check, ArrowRight, Instagram, Sparkles } from "lucide-react";

export default function FeaturedPlacesPage() {
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsVisible((prev) => ({
            ...prev,
            [entry.target.id]: true,
          }));
        }
      });
    }, observerOptions);

    const sections = document.querySelectorAll("[data-animate]");
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--kBackgroundColor)]">
      <NavBar />
      
      {/* Hero Section */}
      {/* <section className="relative h-screen px-4 md:px-8 overflow-hidden flex items-center justify-center"> */}
      <section className="relative min-h-[calc(100vh-50px)] md:min-h-[calc(100vh-80px)] px-4 md:px-8 overflow-hidden flex items-center justify-center">

        {/* Background Image */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('/featured-places/background.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--kBackgroundColor)]/90 via-[var(--kBackgroundColor)]/70 to-[var(--kBackgroundColor)]/95" />
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10 px-4 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--kCardsColor)]/90 backdrop-blur-sm border border-white/20 mb-6 md:mb-8 shadow-lg animate-slide-down">
            <Sparkles className="w-4 h-4 text-[var(--kBlueColor)] animate-pulse" />
            <span className="text-sm font-medium text-[var(--kBodyTextColor)]">QAP – Featured Places</span>
          </div>
          
          <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-4 md:mb-6 leading-tight drop-shadow-lg animate-slide-up">
            Get discovered when people are deciding where to go in Qatar.
          </h1>
          
          <p className="text-base md:text-lg lg:text-xl text-[var(--kBodyTextColor)] mb-6 md:mb-8 max-w-2xl mx-auto leading-relaxed drop-shadow-md animate-fade-in-delay">
            We feature selected places across Instagram, the QAP app, and our website — so locals don&apos;t just see you, they choose you.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4 md:mb-6 animate-fade-in-delay-2">
            <a
              href="#apply"
              className="px-8 md:px-10 py-4 md:py-5 bg-[var(--kBlueColor)] hover:bg-[var(--kBlueColor)]/90 text-white font-semibold rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 flex items-center gap-2 group text-base md:text-lg"
            >
              Apply to be Featured
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
          
          <p className="text-xs md:text-sm text-[var(--kBodyTextColor)]/80 font-medium animate-fade-in-delay-3">
            Limited monthly spots available.
          </p>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce hidden md:block">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
            <div className="w-1.5 h-1.5 bg-white/50 rounded-full animate-scroll-indicator" />
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section 
        data-animate
        id="social-proof"
        className={`px-4 md:px-8 py-6 md:py-10 transition-all duration-1000  ${
          isVisible["social-proof"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block px-4 md:px-6 py-3 md:py-4 rounded-full bg-[var(--kCardsColor)] border border-white/10 shadow-lg hover:shadow-xl transition-shadow">
            <p className="text-sm md:text-base lg:text-lg text-[var(--kBodyTextColor)] leading-relaxed">
              QAP is followed by <span className="font-bold text-[var(--kBlueColor)] text-lg md:text-xl lg:text-2xl">5,000+ locals</span> in Qatar and is building a platform designed to help people discover places, experiences, and things to do — all in one place.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section 
        data-animate
        id="how-it-works"
        className={`px-4 md:px-8 py-12 md:py-20 bg-[#1A1A1A] transition-all duration-1000 ${
          isVisible["how-it-works"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-4">
              How It Works
            </h2>
            <div className="w-16 md:w-24 h-1 bg-[var(--kBlueColor)] mx-auto rounded-full" />
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <div className="text-center group transform transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6 rounded-full bg-gradient-to-br from-[var(--kBlueColor)]/30 to-[var(--kBlueColor)]/10 flex items-center justify-center border-2 border-[var(--kBlueColor)]/30 group-hover:border-[var(--kBlueColor)] transition-all group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-[var(--kBlueColor)]/30">
                <span className="text-2xl md:text-3xl font-bold text-[var(--kBlueColor)]">1</span>
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-3 md:mb-4">
                We create and publish content
              </h3>
              <p className="text-sm md:text-base text-[var(--kBodyTextColor)] leading-relaxed">
                We visit your venue and create high-quality content that showcases your place clearly and authentically.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center group transform transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6 rounded-full bg-gradient-to-br from-[var(--kBlueColor)]/30 to-[var(--kBlueColor)]/10 flex items-center justify-center border-2 border-[var(--kBlueColor)]/30 group-hover:border-[var(--kBlueColor)] transition-all group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-[var(--kBlueColor)]/30">
                <span className="text-2xl md:text-3xl font-bold text-[var(--kBlueColor)]">2</span>
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-3 md:mb-4">
                We distribute it across 3 surfaces
              </h3>
              <p className="text-sm md:text-base text-[var(--kBodyTextColor)] leading-relaxed">
                Your place is featured across QAP&apos;s Instagram, the QAP mobile app, and a dedicated article on our website.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center group transform transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6 rounded-full bg-gradient-to-br from-[var(--kBlueColor)]/30 to-[var(--kBlueColor)]/10 flex items-center justify-center border-2 border-[var(--kBlueColor)]/30 group-hover:border-[var(--kBlueColor)] transition-all group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-[var(--kBlueColor)]/30">
                <span className="text-2xl md:text-3xl font-bold text-[var(--kBlueColor)]">3</span>
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-3 md:mb-4">
                People discover you at the right moment
              </h3>
              <p className="text-sm md:text-base text-[var(--kBodyTextColor)] leading-relaxed">
                When locals are browsing where to go, what to do, or what&apos;s happening — your place is prioritised.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What You Get Section */}
      <section 
        data-animate
        id="what-you-get"
        className={`px-4 md:px-8 py-12 md:py-20 transition-all duration-1000 ${
          isVisible["what-you-get"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-3 md:mb-4">
              What You Get
            </h2>
            <p className="text-base md:text-lg text-[var(--kBodyTextColor)] mb-3 md:mb-4">
              One venue visit. One content cycle. Three distribution channels.
            </p>
            <div className="w-16 md:w-24 h-1 bg-[var(--kBlueColor)] mx-auto rounded-full" />
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            {/* Instagram */}
            <div className="bg-[var(--kCardsColor)] rounded-2xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-2 active:scale-95">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4 md:mb-6 shadow-lg transform transition-transform hover:scale-110">
                <Instagram className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-4 md:mb-6">
                Instagram
              </h3>
              <ul className="space-y-3 md:space-y-4 text-sm md:text-base text-[var(--kBodyTextColor)]">
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Feed posts</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Story support</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Exposure to QAP&apos;s local audience</span>
                </li>
              </ul>
            </div>

            {/* QAP App */}
            <div className="bg-[var(--kCardsColor)] rounded-2xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-[var(--kBlueColor)]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--kBlueColor)]/10 hover:-translate-y-2 active:scale-95">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[var(--kBlueColor)] to-cyan-500 flex items-center justify-center mb-4 md:mb-6 shadow-lg transform transition-transform hover:scale-110">
                <Smartphone className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-4 md:mb-6">
                QAP App
              </h3>
              <ul className="space-y-3 md:space-y-4 text-sm md:text-base text-[var(--kBodyTextColor)]">
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Featured placement</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Priority visibility in your category</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:hbg-[#232323]-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>&quot;Featured&quot; badge during your active period</span>
                </li>
              </ul>
            </div>

            {/* Blog / Website */}
            <div className="bg-[var(--kCardsColor)] rounded-2xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-amber-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-2 active:scale-95">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-4 md:mb-6 shadow-lg transform transition-transform hover:scale-110">
                <FileText className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h3 className="text-lg md:text-xl lg:text-2xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-4 md:mb-6">
                Blog / Website
              </h3>
              <ul className="space-y-3 md:space-y-4 text-sm md:text-base text-[var(--kBodyTextColor)]">
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Dedicated informational article about your place</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Listed under the relevant category</span>
                </li>
                <li className="flex items-start gap-2 md:gap-3">
                  <Check className="w-4 h-4 md:w-5 md:h-5 text-[var(--kBlueColor)] flex-shrink-0 mt-0.5" />
                  <span>Discoverable via search and internal linking</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section 
        data-animate
        id="packages"
        className={`px-4 md:px-8 py-12 md:py-20 bg-[#1A1A1A] transition-all duration-1000 ${
          isVisible["packages"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-4">
              Packages
            </h2>
            <div className="w-16 md:w-24 h-1 bg-[var(--kBlueColor)] mx-auto rounded-full" />
          </div>
          
          <div className={`grid ${isMobile ? "grid-cols-1" : "md:grid-cols-3"} gap-4 md:gap-6 lg:gap-8`}>
            {/* Featured Package */}
            <div className="bg-[#232323] rounded-2xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-[var(--kBlueColor)]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--kBlueColor)]/20 hover:-translate-y-2 active:scale-95">
              <div className="mb-5 md:mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--kBlueColor)]/20 text-[var(--kBlueColor)] text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <span>🔷</span>
                  <span>FEATURED</span>
                </div>
                <div className="text-2xl md:text-3xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-1 md:mb-2">
                  2,000 QAR
                  <span className="text-xs md:text-sm text-[var(--kBodyTextColor)]">/ month</span>
                </div>
                
              </div>
              
              <p className="text-xs md:text-sm text-[var(--kBodyTextColor)] mb-4 md:mb-6">
                Best for places that want visibility with minimal frequency.
              </p>
              
              <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Instagram className="w-3 h-3 md:w-4 md:h-4" />
                    Instagram:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• 1 feed post + story support</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Smartphone className="w-3 h-3 md:w-4 md:h-4" />
                    App:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• Featured placement for 7 days</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <FileText className="w-3 h-3 md:w-4 md:h-4" />
                    Blog:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• 1 dedicated article (live for the month)</li>
                  </ul>
                </div>
              </div>
              
              <p className="text-xs text-[var(--kBodyTextColor)]/70 italic">
                Limited availability.
              </p>
            </div>

            {/* Discovery Package - Most Popular */}
            <div className={`bg-[#232323] rounded-2xl p-5 md:p-6 lg:p-8 border-2 border-[var(--kBlueColor)] relative hover:shadow-2xl hover:shadow-[var(--kBlueColor)]/30 transition-all duration-300 hover:-translate-y-2 active:scale-95 ${isMobile ? "" : "md:scale-105"}`}>
              <div className="absolute -top-3 md:-top-4 left-1/2 -translate-x-1/2 px-4 md:px-5 py-1 md:py-1.5 bg-gradient-to-r from-[var(--kBlueColor)] to-cyan-500 text-white text-xs font-bold rounded-full shadow-lg">
                Most Popular
              </div>
              
              <div className="mb-5 md:mb-6 mt-3 md:mt-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--kBlueColor)]/20 text-[var(--kBlueColor)] text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <span>🔷</span>
                  <span>DISCOVERY</span>
                </div>
                <div className="text-2xl md:text-3xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-1 md:mb-2">
                  3,000 QAR
                  <span className="text-xs md:text-sm text-[var(--kBodyTextColor)]">/ month</span>
                </div>
                
              </div>
              
              <p className="text-xs md:text-sm text-[var(--kBodyTextColor)] mb-4 md:mb-6">
                Designed for consistent exposure and stronger discovery.
              </p>
              
              <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Instagram className="w-3 h-3 md:w-4 md:h-4" />
                    Instagram:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• 2 feed posts across the month + story support</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Smartphone className="w-3 h-3 md:w-4 md:h-4" />
                    App:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• Featured placement for 14 days</li>
                    <li>• Higher priority in listings</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <FileText className="w-3 h-3 md:w-4 md:h-4" />
                    Blog:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• In-depth article (800–1,000 words)</li>
                    <li>• Highlighted during feature period</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Dominate Package */}
            <div className="bg-[#232323] rounded-2xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-[var(--kBlueColor)]/50 transition-all duration-300 relative hover:shadow-xl hover:shadow-[var(--kBlueColor)]/20 hover:-translate-y-2 active:scale-95">
              <div className="absolute -top-3 md:-top-4 right-3 md:right-4 px-3 md:px-4 py-1 md:py-1.5 bg-gradient-to-r from-amber-500/30 to-orange-500/30 text-amber-300 text-xs font-bold rounded-full border border-amber-500/50 shadow-lg backdrop-blur-sm">
                Limited Slots
              </div>
              
              <div className="mb-5 md:mb-6 mt-3 md:mt-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--kBlueColor)]/20 text-[var(--kBlueColor)] text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <span>🔷</span>
                  <span>DOMINATE</span>
                </div>
                <div className="text-2xl md:text-3xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-1 md:mb-2">
                  5,000 QAR
                  <span className="text-xs md:text-sm text-[var(--kBodyTextColor)]">/ month</span>
                </div>
               
              </div>
              
              <p className="text-xs md:text-sm text-[var(--kBodyTextColor)] mb-4 md:mb-6">
                Maximum visibility across all QAP surfaces.
              </p>
              
              <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Instagram className="w-3 h-3 md:w-4 md:h-4" />
                    Instagram:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• 3 feed posts</li>
                    <li>• Ongoing story coverage</li>
                    <li>• 1 pinned post for 7 days</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <Smartphone className="w-3 h-3 md:w-4 md:h-4" />
                    App:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• Featured placement for 30 days</li>
                    <li>• Top priority in category</li>
                    <li>• Highlighted in &quot;Happening Now&quot;</li>
                  </ul>
                </div>
                
                <div>
                  <div className="font-semibold text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] mb-2 flex items-center gap-2">
                    <FileText className="w-3 h-3 md:w-4 md:h-4" />
                    Blog:
                  </div>
                  <ul className="text-xs md:text-sm text-[var(--kBodyTextColor)] space-y-1 ml-5 md:ml-6">
                    <li>• Premium long-form article (1,200+ words)</li>
                    <li>• Homepage or category highlight</li>
                  </ul>
                </div>
              </div>
              
              <p className="text-xs text-[var(--kBodyTextColor)]/70 italic">
                Very limited monthly slots.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Important Notes Section */}
      <section 
        data-animate
        id="notes"
        className={`px-4 md:px-8 py-10 md:py-12 transition-all duration-1000 ${
          isVisible["notes"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-4xl mx-auto">
          <div className="bg-[var(--kCardsColor)]/50 rounded-xl p-5 md:p-6 lg:p-8 border border-white/10 hover:border-white/20 transition-all">
            <h3 className="text-base md:text-lg font-semibold text-[var(--kHeadingsAndLogosColor)] mb-3 md:mb-4">
              Important Notes
            </h3>
            <ul className="space-y-2 text-xs md:text-sm text-[var(--kBodyTextColor)]">
              <li className="flex items-start gap-2">
                <span className="text-[var(--kBlueColor)] mt-1">•</span>
                <span>This is a monthly feature, not an ad campaign.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--kBlueColor)] mt-1">•</span>
                <span>All features are curated to protect content quality.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--kBlueColor)] mt-1">•</span>
                <span>Packages renew monthly unless paused.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        data-animate
        id="apply"
        className={`px-4 md:px-8 py-16 md:py-24 bg-gradient-to-b from-[var(--kCardsColor)]/30 to-[var(--kBackgroundColor)] transition-all duration-1000 ${
          isVisible["apply"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-4 md:mb-6">
            Ready to be featured?
          </h2>
          <p className="text-base md:text-lg lg:text-xl text-[var(--kBodyTextColor)] mb-8 md:mb-10 leading-relaxed">
            Apply below and we&apos;ll confirm availability for your category.
          </p>
          
          <a
            href="mailto:hello@qap.qa?subject=Featured Places Application"
            className="inline-flex items-center gap-2 px-8 md:px-10 py-4 md:py-5 bg-[var(--kBlueColor)] hover:bg-[var(--kBlueColor)]/90 text-white font-semibold rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 group text-base md:text-lg"
          >
            Apply to be Featured
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <section className="px-4 md:px-8 py-8 border-t border-white/10">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-[var(--kBodyTextColor)]">
            QAP — Helping people discover where to go in Qatar.
          </p>
        </div>
      </section>

      {isMobile && <BottomBar />}
      <FooterComponent />
    </div>
  );
}
