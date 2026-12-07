import { Category } from "@/lib/models/search-data";
import AnalyticsService from "@/lib/services/analytics-service";

interface CategoryListProps {
  categories: Category[];
  onCategorySelect: (category: Category) => void;
  selectedCategory: number | null;
}

export default function CategoryList({ categories, onCategorySelect, selectedCategory }: CategoryListProps) {
  // For demo, use a random count if not present

  return (
    <div className="sm:px-25 px-0 relative w-full mb-4 sm:mb-0">
      {/* Fade effect for scroll hint - mobile only */}
      <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-black via-black/80 to-transparent z-10 block sm:hidden" />
      <div
        className="flex flex-nowrap overflow-x-auto gap-3 py-4 px-2 scrollbar-hide sm:flex-wrap sm:overflow-visible sm:gap-4 sm:py-6 sm:px-0 sm:justify-center"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
            key={category.id}
            onClick={() => {
              AnalyticsService.trackButtonClick("category_tab", "navigation", {
                category_id: category.id,
                category_name: category.name,
              });
              onCategorySelect(category);
            }}
           
            className={`
              flex items-center gap-2
                px-5 py-2 sm:px-12 sm:py-2
                rounded-full font-semibold shadow-sm transition-all duration-200
                 transition-all duration-300 transform 
             hover:scale-105 hover:-translate-y-1 border border-[var(--kBodyTextColor)]/10 backdrop-blur-sm hover:shadow-lg  font-[700]
             hover:shadow-white/10  hover:bg-white/20
                whitespace-nowrap
                text-sm sm:text-base
               
             ${isSelected? "text-black bg-[var(--kHeadingsAndLogosColor)] ":"text-[var(--kHeadingsAndLogosColor)]  bg-white/10"}
                `}
            >
              <div 
              className="relative z-10 flex items-center gap-2">
              <span 
              >{category.name}</span></div>
              
              <div 
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-white/5 to-white/10"></div></button>
             
            // <button
            //   key={category.id}
            //   onClick={() => onCategorySelect(category)}
            //   className={`
            //     flex items-center gap-2
            //     px-5 py-2 sm:px-12 sm:py-2
            //     rounded-full font-semibold shadow-sm transition-all duration-200
            //     border border-gray-200
            //     whitespace-nowrap
            //     text-sm sm:text-base
            //     ${isSelected
            //       ? 'bg-gradient-to-r from-[#5f6cff] to-[#a166f4] text-white border-0 shadow-lg scale-105'
            //       : 'bg-[#f5f6fa] text-gray-800 hover:bg-gray-200'}
            //   `}
            // >
            //   <span>{category.name}</span>
            // </button>
          );
        })}
      </div>
    </div>
  );
} 