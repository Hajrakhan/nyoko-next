"use client";

import { useAuth } from '@/lib/services/auth-hook';
import { FileText } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from "next/navigation";


interface TabItemProps {
  index: number;
  selectedIndex: number;
    Icon: typeof FileText;
  pageUrl: string;
  badgeCount?: number;
  requiresAuth?:boolean;
}

const BottombarTabItem = ({
  index,
  selectedIndex,
  Icon,
  pageUrl,
  badgeCount = 0,
  requiresAuth
}: TabItemProps) => {
  const isActive = index === selectedIndex;
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    console.log("is authenticated",isAuthenticated)
    if (requiresAuth && !isAuthenticated) {
      e.preventDefault();
      // Store the intended destination
      const currentUrl = pageUrl;
      const redirectUrl = encodeURIComponent(currentUrl);
      const tabIndex = index;
      router.push(`/login?redirect=${redirectUrl}&tab=${tabIndex}`);
    }
  };
  

  return ( <Link href={pageUrl} onClick={handleClick}>
      <button
        className={`relative flex flex-col items-center 
          
          ${
          isActive ? "text-[var(--kHeadingsAndLogosColor)]" : "text-[var(--otherGrey)]"
        }`}
      >
        <div className="relative">
          <Icon 
         className={`transition-colors duration-200 ${
                   isActive 
                ? "brightness-0 invert" // This will make the icon white
                : "opacity-60" // This will make the icon gray
            }`}
            />
          {/* <Image 
            src={iconUrl} 
            alt={label} 
            width={26} 
            height={26} 
            className={`transition-colors duration-200 ${
              iconUrl!=AppIcons.plusIcon &&    isActive 
                ? "brightness-0 invert" // This will make the icon white
                : "opacity-60" // This will make the icon gray
            }`}
          /> */}
          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full h-[8px] w-[8px] flex items-center justify-center"></span>
          )}
        </div>
        {/* <span 
          className="px-1 py-1 text-xs font-bold transition-colors duration-200"
          style={{ 
            fontFamily: 'var(--font-lato)',
            color: isActive ? "var(--kHeadingsAndLogosColor)" : "var(--otherGrey)"
          }}
        >
          {label}
        </span> */}
      </button>
    </Link>
  );
};

export default BottombarTabItem;
