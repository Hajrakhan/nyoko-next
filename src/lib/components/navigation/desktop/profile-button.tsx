"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/services/auth-hook";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { UserService } from "@/lib/services/user-apis";
import { AuthTokenService } from "@/lib/services/auth_service";

export default function ProfileButton() {
  const router = useRouter();
  const { dataVerified,role,toggleRole} = useAuth();

  const [isVerifiedPhotographer, setIsVerifiedPhotographer] = useState(AuthTokenService.getRole()=="photographer")

  const handleToggleMode = () => {
    console.log(role)
   UserService.switchAccount(role, toggleRole) 
   setIsVerifiedPhotographer((prev) => !prev);

  };

  // const handleRequestApproval = async () => {
  //   console.log(isAuthenticated)
  //   if (!isAuthenticated) {
  //     // Store the intended destination
  //     const currentUrl = "/settings/onboard-as-photographer";
  //     const redirectUrl = encodeURIComponent(currentUrl);
  //     router.push(`/login?redirect=${redirectUrl}`);
  //   }
  //   else{
  //   const isApproved = await UserService.checkApproval();
  //   if (isApproved) {
  //     router.push("/settings/onboard-as-photographer");
  //   } else {
  //     alert("Your profile is under review.");
  //   }
  // }
  // };

  return (
    
    <div>
      {dataVerified ? (
        <DropdownButton
          isVerifiedPhotographer={isVerifiedPhotographer}
          onToggleMode={handleToggleMode}
        />
      ) : (
        <button
          onClick={()=>router.push("/book")}
          className="text-white py-3 px-6  transition  rounded-2xl"
          style={{
            backgroundColor: "var(--kCardsColor)", // Pink color
            fontSize: 12,
            fontFamily: "var(--font-lato)",
            letterSpacing: 0.8,
            fontWeight: 700,
            
          }}
        >
          Book a Photographer
        </button>
      )}
    </div>
  );
}

function DropdownButton({
  isVerifiedPhotographer,
  onToggleMode,
}: {
  isVerifiedPhotographer: boolean;
  onToggleMode: () => void;
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectOption = () => {
    onToggleMode();
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Toggle Button */}
      <button
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        className="bg-[var(--kCardsColor)]  py-3 px-11 flex items-center justify-center  rounded-2xl"
        style={{
          fontSize: 12,
          fontFamily: "var(--font-lato)",
          letterSpacing: 0.8,
          fontWeight: 700,
          color: "var(--kTextColor)",
        
          minHeight: "40px", // Ensures vertical centering
        }}
      >
        {isVerifiedPhotographer ? "Photographer Mode" : "Client Mode"}
        <span className="ml-2">
          {isDropdownOpen ? (
            <KeyboardArrowUp fontSize="small" />
          ) : (
            <KeyboardArrowDown fontSize="small" />
          )}
        </span>
      </button>

      {/* Dropdown */}
      {isDropdownOpen && (
        <div
          className="absolute bg-[var(--kCardsColor)] shadow-md mt-2 w-full z-10 rounded-md"
          style={{
            borderRadius: 7,
          }}
        >
          <div
            onClick={handleSelectOption}
            className="py-4 px-4 hover:bg-[var(--kInputFieldColor)] cursor-pointer flex items-center justify-center"
            style={{
              fontSize: 12,
              fontFamily: "var(--font-lato)",
              color: "var(--kTextColor)",
              letterSpacing: 0.8,
              fontWeight: 700,
              borderRadius: 7,
            }}
          >
            {isVerifiedPhotographer ? "Client Mode" : "Photographer Mode"}
          </div>
        </div>
      )}
    </div>
  );
}
