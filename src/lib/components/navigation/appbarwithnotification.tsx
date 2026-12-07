"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import AppIcons from "@/lib/utils/constants/icons";
import { useState } from "react";
import { UserIcon } from "lucide-react";
import { AuthTokenService } from "@/lib/services/auth_service";

interface AppBarWithNotificationProps {
  className?: string;
  searchField?: React.ReactNode;
}

export default function AppBarWithNotification({
  className = "",
  searchField,
}: AppBarWithNotificationProps) {
  const router = useRouter();
  const [isAdmin] = useState(AuthTokenService.getRole() == "admin");

  const handleNotificationClick = () => {
    router.push("/notifications");
  };

  return (
    <header
      className={`flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3 bg-[var(--kBackgroundColor)] ${className} block md:hidden`}
    >
      {/* Logo */}
      <div className="shrink-0 w-14">
        <Image
          src="/app-icons/qap_icon.png"
          alt="Nyoko Logo"
          width={56}
          height={40}
          className="object-contain"
          priority
        />
      </div>

      {/* Search */}
      {searchField && (
        <div className="flex-1 min-w-0">
          {searchField}
        </div>
      )}

      {/* Notification + Admin */}
      <div className="shrink-0 flex items-center">
        <button
          onClick={handleNotificationClick}
          className="rounded-full hover:bg-[var(--kCardsColor)] transition-colors"
          aria-label="Notifications"
        >
          <Image
            src={AppIcons.notificationsIcon}
            alt="Notifications"
            width={24}
            height={24}
            className="transition-colors duration-200 brightness-0 invert"
          />
        </button>

        {isAdmin && (
          <button
            onClick={() => router.push("https://admin.qap.qa")}
            className="pl-2 rounded-full hover:bg-[var(--kCardsColor)] transition-colors"
            aria-label="Admin Dashboard"
            title="Admin Dashboard"
          >
            <UserIcon
              size={28}
              className="text-[var(--kBodyTextColor)]"
            />
          </button>
        )}
      </div>
    </header>
  );
}