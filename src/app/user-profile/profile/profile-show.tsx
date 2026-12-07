"use client";

import Image from "next/image";
import { Phone, MapPin, User, Mail } from "lucide-react";
import { ProfileModel } from "@/lib/models/profile-model";

interface ProfileShowProps {
  profile: ProfileModel;
}

export default function ProfileShow({ profile }: ProfileShowProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="space-y-6">
        {/* Cover Image Section with Overlapping Profile */}
        <div className="relative w-full">
          <div className="relative h-[200px] md:h-[300px] lg:h-[350px] rounded-2xl overflow-hidden shadow-2xl">
            {profile.cover_photo ? (
              <Image
                src={profile.cover_photo}
                alt="Cover"
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[var(--kCardsColor)] via-[var(--kCardHoverColor)] to-[var(--kBackgroundColor)] flex items-center justify-center">
                <div className="text-[var(--kBodyTextColor)] text-sm md:text-base">No cover image</div>
              </div>
            )}
          </div>
          
          {/* Profile Image - Overlapping on web */}
          <div className="absolute -bottom-12 md:-bottom-16 left-4 md:left-8">
            <div className="w-24 h-24 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full border-4 border-[var(--kCardsColor)] shadow-2xl overflow-hidden bg-[var(--kCardsColor)]">
              {profile.profile_photo ? (
                <Image
                  src={profile.profile_photo}
                  alt="Profile"
                  width={144}
                  height={144}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full bg-[var(--kCardsColor)] flex items-center justify-center">
                  <User className="h-12 w-12 md:h-16 md:w-16 text-[var(--kBodyTextColor)]" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Info Section */}
        <div className="mt-16 md:mt-20 lg:mt-24">
          <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 md:p-8 shadow-lg border border-white/5">
            {/* Name and Basic Info */}
            <div className="mb-6">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-4 capitalize" style={{ fontFamily: 'var(--font-lato)' }}>
                {profile.first_name} {profile.last_name}
              </h1>
              
              {/* Contact Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {/* Phone */}
                {profile.phone && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <Phone className="h-5 w-5 text-[var(--kHeadingsAndLogosColor)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--kBodyTextColor)] mb-0.5" style={{ fontFamily: 'var(--font-lato)' }}>
                        Phone
                      </p>
                      <p className="text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] font-medium truncate" style={{ fontFamily: 'var(--font-lato)' }}>
                        {profile.phone}
                      </p>
                    </div>
                  </div>
                )}

                {/* Email */}
                {profile.email && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-[var(--kHeadingsAndLogosColor)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--kBodyTextColor)] mb-0.5" style={{ fontFamily: 'var(--font-lato)' }}>
                        Email
                      </p>
                      <p className="text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] font-medium truncate" style={{ fontFamily: 'var(--font-lato)' }}>
                        {profile.email}
                      </p>
                    </div>
                  </div>
                )}

                {/* Location */}
                {profile.home_location && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors md:col-span-2">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mt-0.5">
                      <MapPin className="h-5 w-5 text-[var(--kHeadingsAndLogosColor)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--kBodyTextColor)] mb-0.5" style={{ fontFamily: 'var(--font-lato)' }}>
                        Location
                      </p>
                      <p className="text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] font-medium leading-relaxed" style={{ fontFamily: 'var(--font-lato)' }}>
                        {profile.home_location}
                      </p>
                    </div>
                  </div>
                )}

                {/* Gender */}
                {profile.gender && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-[var(--kHeadingsAndLogosColor)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--kBodyTextColor)] mb-0.5" style={{ fontFamily: 'var(--font-lato)' }}>
                        Gender
                      </p>
                      <p className="text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] font-medium" style={{ fontFamily: 'var(--font-lato)' }}>
                        {profile.gender}
                      </p>
                    </div>
                  </div>
                )}

                {/* Languages */}
                {profile.languages && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <span className="text-lg">🌐</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--kBodyTextColor)] mb-0.5" style={{ fontFamily: 'var(--font-lato)' }}>
                        Languages
                      </p>
                      <p className="text-sm md:text-base text-[var(--kHeadingsAndLogosColor)] font-medium" style={{ fontFamily: 'var(--font-lato)' }}>
                        {profile.languages}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* About Section */}
            {profile.about && (
              <div className="pt-6 border-t border-white/10">
                <h3 className="text-lg md:text-xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-3" style={{ fontFamily: 'var(--font-lato)' }}>
                  About
                </h3>
                <p className="text-sm md:text-base text-[var(--kBodyTextColor)] leading-relaxed whitespace-pre-wrap" style={{ fontFamily: 'var(--font-lato)' }}>
                  {profile.about}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

