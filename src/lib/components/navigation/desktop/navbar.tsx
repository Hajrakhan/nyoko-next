"use client";

import Link from "next/link";
import ProfilePopup from "./profilepopup";
import { useAuth } from "../../../services/auth-hook";
import NavItem from "./navbar-item";
import AppIcons from "@/lib/utils/constants/icons";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, Heart, NewspaperIcon, Star } from "lucide-react";

export default function NavBar() {
  const { isAuthenticated, } = useAuth();
  const pathname = usePathname();
  const router = useRouter();


  return (
    <nav
      className="sticky top-0 left-0 w-full bg-[var(--kBackgroundColor)] shadow-md z-50 py-4 hidden md:block"
      style={{ paddingLeft: "8%", paddingRight: "8%" }}
    >
     <div className="container mx-auto flex items-center justify-between gap-6">
  {/* Left: Logo */}
  <div className="flex items-center">
    <Link href="/">
      <img
        src="/app-icons/qap_icon.png"
        alt="QAP Logo"
        className="h-12 w-auto"
      />
    </Link>
  </div>

  {/* Middle: Navigation */}
  <ul className="flex space-x-6">
    <li>
      <NavItem Icon={NewspaperIcon} href="/blogs" requiresAuth={false}>
        Blogs
      </NavItem>
    </li>
    <li>
      <NavItem Icon={Calendar} href="/events" requiresAuth={false}>
        Events
      </NavItem>
    </li>
    <li>
      <NavItem Icon={Heart} href="/saved-locations" requiresAuth={true}>
        Saved
      </NavItem>
    </li>                         
    <li>  
      <NavItem Icon={Star} href="/add-photo" requiresAuth={false}>
        Photograph
      </NavItem>
    </li>
  </ul>

  {/* Right: Notification + Profile */}
  <div className="flex items-center space-x-6">
    {/* Notification */}
    <div className="relative flex flex-col items-center">
      <img
        src={AppIcons.notificationsSvgIcon}
        alt="notifications"
        onClick={() => router.push('/notifications')}
        className={`w-7 h-7 transition-colors ${pathname=='/profile' ? 'brightness-0 invert' : ''}`} 
      />
    
    </div>

    {/* Profile */}
    {isAuthenticated ? (
      <ProfilePopup newCount={0} />
    ) : (
      
      <img
        src={AppIcons.profileIconSvg}
        alt="profile"
        onClick={() => router.push('/login')}
        className={`w-5 h-5 transition-colors ${pathname=='/login' ? 'brightness-0 invert' : ''}`} 
      />
    )}
  </div>
</div>

    </nav>
  );
}