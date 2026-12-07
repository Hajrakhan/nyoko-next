"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { useAuth } from "@/lib/services/auth-hook";
import { useRouter, usePathname } from "next/navigation";
import { FileText } from "lucide-react";

interface NavItemProps {
  href: string;
  children: ReactNode;
  Icon: typeof FileText;
  requiresAuth?: boolean;
}

export const NavItem = ({ href, children,Icon, requiresAuth = false }: NavItemProps) => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isActive = pathname === href;

  const handleClick = (e: React.MouseEvent) => {
    if (requiresAuth && !isAuthenticated) {
      e.preventDefault();
      // Store the intended destination
      const currentUrl = href;
      const redirectUrl = encodeURIComponent(currentUrl);
      router.push(`/login?redirect=${redirectUrl}`);
    }
  };

  return (
    <Link href={href} onClick={handleClick}>
      <button className={`relative flex flex-row items-center`}>
        <Icon 
        
          className={`w-5 h-4 mr-2 transition-colors ${isActive  ? 'brightness-0 invert' : 'text-[var(--kBodyTextColor)]'}`} 
        />
        {/* <img 
          src={icon} 
          alt="icon" 
          className={`w-5 h-4 mr-2 transition-colors ${isActive && icon !=AppIcons.plusIcon ? 'brightness-0 invert' : 'text-[var(--kBodyTextColor)]'}`} 
        /> */}
        <span 
          className={`transition font-semibold text-[16px] ${isActive ? 'text-white' : 'text-[var(--kBodyTextColor)] hover:text-white'}`}
          style={{ fontFamily: 'var(--font-lato)', marginRight:9 }}
        >
          {children}
        </span>
       
      </button>
    </Link>
  );
};

export default NavItem;