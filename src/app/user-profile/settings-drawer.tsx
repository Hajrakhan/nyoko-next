"use client";

import { useState, useEffect } from "react";
import { Button } from "@/lib/components/ui/buttons";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/lib/components/ui/sheet";
import {  ArrowLeft, User, Settings, MessageSquare, Share2, Shield, FileText, LogOut } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/lib/services/auth-hook";
import { useRouter } from "next/navigation";
import { ProfileModel } from "@/lib/models/profile-model";
import { signOut } from "next-auth/react";
import { BusinessCenterOutlined } from "@mui/icons-material";
import { encodeIds } from "@/lib/utils/functions/encryption";
import AccountSubDrawer from "./account-sub-drawer";

export default function SettingsDrawer({profile}:{profile:ProfileModel}) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);
  const [mainDrawerOpen, setMainDrawerOpen] = useState(false);

  const { logout} = useAuth();

  // Detect mobile vs web
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close main drawer when account drawer opens on mobile
  useEffect(() => {
    if (accountDrawerOpen && isMobile) {
      setMainDrawerOpen(false);
    }
  }, [accountDrawerOpen, isMobile]);

  const renderMenuItems = (
    label: string,
    Icon: React.ElementType,
    index: number,
    onClick: () => void
  ) => (
  <button
  key={index}
  className="w-full flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-900 transition-colors"
    onClick={onClick}
>
  <Icon className="h-6 w-6 text-white" />
  <span className="text-white font-medium">{label}</span>
</button>)
  


  return (
    <div className="flex items-center justify-center">
      
      <Sheet open={mainDrawerOpen} onOpenChange={setMainDrawerOpen}>
        {/* Trigger */}
      <SheetTrigger asChild>
  <button
    type="button"
    className="
     w-9 h-9 rounded-full bg-[var(--kCardsColor)] border border-white/80 border-[0.1] flex items-center justify-center overflow-hidden
    "
    aria-label="Open settings"
  >
    <Settings
      className="w-[21px] h-[21px] text-[white]"
      strokeWidth={2}
    />
  </button>
</SheetTrigger>
        {/* Drawer Content */}
        <SheetContent
  side="right"
  className="z-[200] w-full bg-black text-white p-0 border-0"
>
          <div className="h-full flex flex-col">
            {/* Header with back button */}
            <div className="p-3">
              <SheetClose asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 -full bg-white/10 "
                >
                  <ArrowLeft className="h-4 w-4 text-white" />
                </Button>
              </SheetClose>
            </div>

            {/* Profile Header */}
            <div className="px-4 pb-4">
              <div className="bg-[var(--kCardsColor)] rounded-[16px] p-4">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-full bg-[grey] flex items-center justify-center overflow-hidden">
                    {profile?.profile_photo ? (
                      <Image
                        src={profile.profile_photo}
                        alt="Profile"
                        width={56}
                        height={56}
                        className="object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-base">
                      {profile.first_name} {profile.last_name}
                    </h3>
                    <div className="mt-1">
                      <button 
                       onClick={() => router.push(`/user-profile/profile/${encodeIds("1")}`)}
                      className="px-3 py-1 text-xs border border-gray-600 rounded-lg text-white ">
                        Edit Profile
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 px-4">
              <div className="space-y-1">

               {/* {renderMenuItems ("Saved",Heart,1,() => {
                router.push("/liked-photos");
               })} */}
               {renderMenuItems ("Account",Settings,2,() => {
                if (isMobile) {
                  setAccountDrawerOpen(true);
                  setMainDrawerOpen(false);
                } else {
                  router.push("/account");
                }
               })}
                {renderMenuItems ("Get in Touch",BusinessCenterOutlined,3,() => {
                router.push("/get-in-touch");
               })}
               {renderMenuItems ("Feedback",MessageSquare,3,() => {
                router.push("/feedback");
               })}
               {renderMenuItems ("Invite Others",Share2,4,() => {
                router.push("/send-invite");
               })}
               {renderMenuItems ("Privacy Policy",Shield,5,() => {
                router.push("/privacy-policy");
               })}
               {renderMenuItems ("Terms and Conditions",FileText,6,() => {
                router.push("/terms-and-conditions");
               })}
                
                {/* Logout Button */}
                <button
                  className="w-full flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-900 transition-colors mt-4"
                  onClick={() => {
                    // Handle logout here
                  
                      console.log("login out")
                      logout();
                      signOut({ callbackUrl: '/home' });
                      console.log("login out")
                      router.push('/')
                  
                  }}
                >
                  <LogOut className="h-6 w-6 text-red-500" />
                  <span className="text-red-500 font-medium">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Account Sub Drawer for Mobile */}
      <AccountSubDrawer open={accountDrawerOpen} onOpenChange={setAccountDrawerOpen} />
    </div>
  );

 
}
