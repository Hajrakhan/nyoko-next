"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import BottombarTabItem from "@/lib/components/navigation/mobile/bottombar-tab-icon";
import { useAuth } from "@/lib/services/auth-hook";
import { AuthTokenService } from "@/lib/services/auth_service";
import { useKeyboardScrollFix } from "@/lib/hooks/useKeyboardScrollFix";
import { useIsKeyboardOpen } from "@/lib/hooks/useIsKeyboardOpen";
import { Calendar, HomeIcon, NewspaperIcon, StarIcon, UserPenIcon } from "lucide-react";

const BottomBar = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const { isAuthenticated, } = useAuth();
  const [isVerifiedPhotographer] = useState(
    AuthTokenService.getRole() == "photographer"
  );

  useKeyboardScrollFix();
  const isKeyboardOpen = useIsKeyboardOpen();


  useEffect(() => {


    // Sync selected index based on the current route
    if (pathname === "/login") {
      const tabParam = searchParams.get("tab");
      if (tabParam !== null) {
        setSelectedIndex(parseInt(tabParam, 10));
        return;
      }
    }
    console.log("isVerifiedPhotographeqqqqqqr",isVerifiedPhotographer)
    console.log("pathname",pathname)

    switch (pathname) {
      case "/home":
        setSelectedIndex(searchParams.get("tab") === "explore" ? 1 : 0);
        break;
      case "/blogs":
        setSelectedIndex(1);
        break;
      case "/events":
        setSelectedIndex(2);
        break;
     
      case "/saved-locations":
        setSelectedIndex(3);
        break;
     
      case "/user-profile":
        setSelectedIndex(4);
        break;
      default:
        setSelectedIndex(0);
        break;
    
  }
  }, [isAuthenticated, pathname, searchParams]);
  console.log(isVerifiedPhotographer);

  return (
    <nav
      className={`fixed bottom-0 left-0 w-full shadow-md z-50 bg-[var(--kBackgroundColor)] md:hidden transition-transform duration-200 ${
        isKeyboardOpen ? "translate-y-full" : "translate-y-0 block"
      }`}
    >
   
       <div className="flex justify-around items-center py-3">
       <BottombarTabItem
         Icon={HomeIcon}
         index={0}
         selectedIndex={selectedIndex}
         pageUrl="/home"
         requiresAuth={false}
       />

<BottombarTabItem
         Icon={NewspaperIcon}
         index={1}
         selectedIndex={selectedIndex}
         pageUrl="/blogs"
         requiresAuth={false}
       />
         <BottombarTabItem
           Icon={Calendar}
           index={2}
           selectedIndex={selectedIndex}
           pageUrl="/events"
         requiresAuth={false}

         />
       <BottombarTabItem
         Icon={StarIcon}
         index={3}
         selectedIndex={selectedIndex}
         pageUrl="/saved-locations"
         requiresAuth={true}

       />
       <BottombarTabItem
         Icon={UserPenIcon}
         index={4}
         selectedIndex={selectedIndex}
         requiresAuth={true}
         pageUrl="/user-profile"
       />
     </div>

    </nav>
  );
};

export default BottomBar;
