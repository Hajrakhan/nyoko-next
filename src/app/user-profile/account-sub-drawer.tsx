"use client";

import { useState, useEffect } from "react";
import { Sheet, SheetContent } from "@/lib/components/ui/sheet";
import { ArrowLeft, Mail, Lock, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/buttons";
import ChangeEmail from "@/app/account/change-email";
import ChangePassword from "@/app/account/change-password";
import DeleteAccount from "@/app/account/delete-account";

type AccountView = "menu" | "change-email" | "change-password" | "delete-account";

interface AccountSubDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AccountSubDrawer({ open, onOpenChange }: AccountSubDrawerProps) {
  const [currentView, setCurrentView] = useState<AccountView>("menu");

  // Reset to menu when drawer closes
  useEffect(() => {
    if (!open) {
      setCurrentView("menu");
    }
  }, [open]);

  const handleBack = () => {
    if (currentView !== "menu") {
      setCurrentView("menu");
    } else {
      onOpenChange(false);
    }
  };

  const handleViewChange = (view: AccountView) => {
    setCurrentView(view);
  };

  const renderMenuItems = (
    label: string,
    Icon: React.ElementType,
    view: AccountView
  ) => (
    <button
      key={view}
      className="w-full flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-900 transition-colors"
      onClick={() => handleViewChange(view)}
    >
      <Icon className="h-6 w-6 text-white" />
      <span className="text-white font-medium">{label}</span>
    </button>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full bg-black text-white p-0">
        <div className="h-full flex flex-col">
          {/* Header with back button */}
          <div className="p-3">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 bg-white/10"
              onClick={handleBack}
            >
              <ArrowLeft className="h-4 w-4 text-white" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 px-4 pb-4 overflow-y-auto">
            {currentView === "menu" && (
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white mb-4 px-3" style={{ fontFamily: 'var(--font-lato)' }}>
                  Account Settings
                </h2>
                {renderMenuItems("Change Email", Mail, "change-email")}
                {renderMenuItems("Change Password", Lock, "change-password")}
                {renderMenuItems("Delete Account", Trash2, "delete-account")}
              </div>
            )}

            {currentView === "change-email" && (
              <div className="space-y-4 pb-8">
                <ChangeEmail />
              </div>
            )}

            {currentView === "change-password" && (
              <div className="space-y-4 pb-8">
                <ChangePassword />
              </div>
            )}

            {currentView === "delete-account" && (
              <div className="space-y-4 pb-8">
                <DeleteAccount />
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

