"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/lib/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import { UserService } from "@/lib/services/user-apis";
import { ProfileModel } from "@/lib/models/profile-model";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import EditProfile from "../edit-profile";
import ProfileShow from "../profile-show";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState("profile");
  const [isVerifiedPhotographer, setIsVerifiedPhotographer] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const profileData = await UserService.getProfile();
        setProfile(profileData);
        // Check if user is verified photographer (you may need to adjust this based on your auth system)
        setIsVerifiedPhotographer(profileData.dataVerified || false);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleProfileUpdate = async () => {
    try {
      const updatedProfile = await UserService.getProfile();
      setProfile(updatedProfile);
      setCurrentTab("profile");
    } catch (error) {
      console.error("Failed to refresh profile:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-black text-white flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-dvh bg-black text-white flex items-center justify-center">
        <div className="text-lg">Failed to load profile</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-y-contain">
      <NavBar />
      <div className="min-h-screen bg-[var(--kBackgroundColor)] text-white sm:px-[8%] py-6 px-4 mb-16">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg hover:bg-[var(--kCardsColor)] transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-[var(--kHeadingsAndLogosColor)]" />
          </button>
          <h1 className="text-2xl font-bold text-[var(--kHeadingsAndLogosColor)]" style={{ fontFamily: 'var(--font-lato)' }}>
            Profile
          </h1>
        </div>

        {/* Tabs */}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          <TabsList className="grid w-full bg-[var(--kCardsColor)] rounded-lg" style={{ gridTemplateColumns: isVerifiedPhotographer ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)' }}>
            <TabsTrigger value="profile" className="flex-1">
              Profile
            </TabsTrigger>
            <TabsTrigger value="edit" className="flex-1">
              Edit Profile
            </TabsTrigger>
            {isVerifiedPhotographer && (
              <TabsTrigger value="portfolio" className="flex-1">
                Portfolio
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="profile" className="mt-4">
            <ProfileShow profile={profile} />
          </TabsContent>

          <TabsContent value="edit" className="mt-4">
            <EditProfile 
              profile={profile} 
              onProfileUpdate={handleProfileUpdate}
              onBack={() => setCurrentTab("profile")}
            />
          </TabsContent>

          {isVerifiedPhotographer && (
            <TabsContent value="portfolio" className="mt-4">
              <div className="text-center py-12 text-[var(--kBodyTextColor)]">
                Portfolio feature coming soon
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
      <BottomBar />
    </div>
  );
}

