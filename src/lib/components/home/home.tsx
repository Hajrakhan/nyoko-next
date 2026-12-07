"use client";

import { useState, useEffect } from "react";
import NavBar from "../navigation/desktop/navbar";
import { Category } from "../../models/search-data";
import BottomBar from "../navigation/mobile/bottombar";
import { PackageService } from "@/lib/services/package-apis";
import CategoryList from "./category-list";
import { useRouter, useSearchParams } from "next/navigation";
import { ImageGrid } from "./image_grid";
import AnalyticsService from "@/lib/services/analytics-service";

const ALL_CATEGORY: Category = {
  id: -1,
  name: "All",
  description: "All photographers"
};


export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category')

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const fetchedCategories = await PackageService.getCategories();
        const allCats = [ALL_CATEGORY, ...fetchedCategories];
        setCategories(allCats);
        
        // Set initial category
        if (initialCategory && initialCategory !== 'all') {
          const categoryObj = allCats.find(cat => cat.name.toLowerCase() === initialCategory.toLowerCase());
          if (categoryObj) {
            setSelectedCategory(categoryObj);
          } else {
            setSelectedCategory(ALL_CATEGORY);
          }
        } else {
          setSelectedCategory(ALL_CATEGORY);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        setSelectedCategory(ALL_CATEGORY);
      }
    };

    fetchCategories();
  }, [initialCategory]);

  // Handle screen size change
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleCategorySelect = (category: Category) => {
    if (category.id === selectedCategory?.id) return;
    
    // Track category selection
    AnalyticsService.trackButtonClick("category_select", "navigation", {
      category_id: category.id,
      category_name: category.name,
    });
    
    setSelectedCategory(category);
    
    // Update URL with selected category
    const params = new URLSearchParams(searchParams.toString());
    if (category.id === -1) {
      params.delete('category');
    } else {
      params.set('category', category.name.toLowerCase());
    }
    router.push(`/explore?${params.toString()}`, { scroll: false });
  };
  if (typeof window !== 'undefined')

  return (
    <div className=""  style={{
      fontFamily: 'var(--font-lato)',
    }}>
      <NavBar />
      {/* Cover Section */}

      <section
      
      className="
      border-t border-white/5 pt-6 md:pt-10 w-full min-h-[70vh] bg-gradient-to-br from-[#0d1013] via-[#121723] to-[#121723] flex flex-col items-center justify-center text-center relative shadow-xl mx-auto mt-1 overflow-hidden
       ">
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-full bg-gradient-to-tr from-white/5 via-transparent to-white/5 animate-pulse opacity-60" />
          <div className="w-full h-full bg-gradient-radial from-transparent via-black/30 to-black/80" />
        </div>
        {/* Pill Badge */}
        <div className="flex justify-center mt-2 md:mt-4 mb-4 md:mb-6 relative z-10">
          <span className="inline-flex items-center gap-2 px-3 md:px-4 rounded-full bg-[#2b2e35] border border-white/20 text-xs md:text-sm font-medium text-white shadow-sm backdrop-blur-md">
            <span className="text-yellow-300 text-base md:text-lg">✨</span> Professional Photography in Qatar
          </span>
        </div>
        {/* Heading */}
        <h1 className="text-3xl md:text-6xl font-bold text-white px-4 md:px-0 relative z-10" style={{fontFamily: 'var(--font-lato)'}}>
        Bring Your Vision to Life<br />
        </h1>
        {/* Subtitle */}
        <div className="max-w-[450px] mx-auto py-4 md:py-8 px-4 md:px-0 relative z-10">
          <p className="text-sm md:text-xl text-[#D1D5DB] font-semibold">
          Capture your vision, story, and memories with QAP&apos;s handpicked creatives.
          </p>
        </div>
        {/* Buttons - subtle, elegant, harmonious with dark bg */}
        <div className="flex flex-col md:flex-row gap-3 md:gap-5 justify-center mb-8 md:mb-12 px-4 md:px-0 relative z-10">
          <button
            onClick={() => {
              AnalyticsService.trackButtonClick("explore_categories", "navigation", {
                location: "home_hero",
              });
              document.getElementById('category')?.scrollIntoView({behavior: 'smooth'});
            }}
            className="flex items-center justify-center gap-2 md:gap-3 px-6 md:px-10 py-3 md:py-4 bg-white/10 text-white font-bold uppercase rounded-full text-base md:text-lg shadow-lg border border-white/20 hover:bg-white/20 hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/30"
            style={{letterSpacing: '1px'}}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            Explore Categories
          </button>
          <button
            onClick={() => {
              AnalyticsService.trackButtonClick("get_a_quote", "navigation", {
                location: "home_hero",
                destination: "/get-a-quote",
              });
              router.push('/get-a-quote');
            }}
            className="flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 bg-[#7c3aed]/90 text-white font-bold uppercase rounded-full text-base md:text-lg shadow-lg border border-[#7c3aed] hover:bg-[#7c3aed] hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40"
            style={{letterSpacing: '1px'}}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Get a Quote
          </button>
        </div>
        {/* Stats Row - new design */}
        <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-0 w-full max-w-5xl mx-auto py-3 mb-6 md:mb-10 px-4 md:px-0">
          {/* Curated */}
          <div className="flex-1 flex flex-col items-center px-2 md:px-4 w-full md:w-auto">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-500/5 border-purple-500/10 border rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:scale-105 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6 text-purple-400/60">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="text-base md:text-[20px] font-bold text-white/80 mb-1 md:mb-2 text-center">Curated Photographer Network</div>
            <div className="text-sm md:text-base text-gray-400 text-center">Handpicked creatives. Quality-first approach.</div>
          </div>
          {/* On-Demand */}
          <div className="flex-1 flex flex-col items-center px-2 md:px-4 w-full md:w-auto">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-500/5 border-orange-500/10 border rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:scale-105 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6 text-orange-400/60">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <div className="text-base md:text-[20px] font-bold text-white/80 mb-1 md:mb-2 text-center">On-Demand Booking</div>
            <div className="text-sm md:text-base text-gray-400 text-center">Get matched for a shoot in as little as an hour.</div>
          </div>
          {/* Personalised */}
          <div className="flex-1 flex flex-col items-center px-2 md:px-4 w-full md:w-auto">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-pink-500/5 border-pink-500/10 border rounded-xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-105 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6 text-pink-400/60">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
              </svg>
            </div>
            <div className="text-base md:text-[20px] font-bold text-white/80 mb-1 md:mb-2 text-center">Personalised Support</div>
            <div className="text-sm md:text-base text-gray-400 text-center">Human help. No chatbots.</div>
          </div>
        </div>
      </section>
      {/* End Cover Section */}
     
      {/* Beta Launch Guarantee Section - gradient background, above categories */}
      <section className="w-full py-8 md:py-16 px-4 md:px-0" style={{
        background: 'linear-gradient(180deg, #0d1013 0%, #2d2115 50%, #0d1013 100%)'
      }}>
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 max-w-4xl mx-auto">
          <div className="flex-shrink-0 inline-flex items-center justify-center w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full shadow-lg mb-4 md:mb-0">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 md:w-14 md:h-14 text-white">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <div className="flex flex-col items-center md:items-start justify-center max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#facc15] mb-2 text-center md:text-left" style={{letterSpacing: '-1px'}}>Beta Launch Guarantee</h2>
            <p className="text-sm md:text-[16px] text-white text-center md:text-left">
              As an early client, you&apos;ll get priority support, flexible rescheduling, and access to our top creative talent before anyone else.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section (white background, heading, underline, and tabs) */}
      <section
      id="category"
      
       className="w-full bg-[#0A0A0A]">
       
        <div className="w-full mx-auto px- py-10">
         
          <h2 className=" text-xl md:text-[32px] font-extrabold text-center text-[white] mb-2" style={{fontFamily: 'var(--font-lato)'}}>
            Explore how others are capturing their moments — then make your own.
          </h2>
          <div className="flex justify-center mb-2 md:mb-8">
            <span className="block w-16 md:w-24 h-1 rounded-full bg-gradient-to-r from-[#5f6cff] to-[#a166f4] mt-2"></span>
          </div>
          <CategoryList 
            categories={categories} 
            onCategorySelect={handleCategorySelect}
            selectedCategory={selectedCategory?.id ?? null}
          />
        </div>
      </section>

      <ImageGrid 
        selectedCategory={selectedCategory}
        isMobile={isMobile}
      />
      <div className="pb-20"></div>
      
      <BottomBar/>
    </div>
  );
} 