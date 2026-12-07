"use client";
import React, { useState, useEffect } from "react";
import { MapLocationCategory } from "@/types/map-location-category";
import {  Close } from "@mui/icons-material";
import Image from 'next/image';
import ItineraryConsts, { getMoodIcon } from "@/lib/utils/constants/itinerary-consts";

interface FilterPopupProps {
  isOpen: boolean;
  onClose: () => void;
  categories: MapLocationCategory[];
  selectedCategoryId: string;
  selectedMood: string;
  onFilterApply: (filters: {
    categoryId: string;
    mood: string;
    demographic: string;
    type: string;
    budget: string;
    timeCommitment: string;
    timeOfDay: string;
  }) => void;
  isLoading: boolean;
}

export default function FilterPopup({
  isOpen,
  onClose,
  categories,
  selectedCategoryId,
  selectedMood,
  onFilterApply,
  isLoading
}: FilterPopupProps) {
  // Local state for pending filter changes
  const [pendingCategoryId, setPendingCategoryId] = useState<string>(selectedCategoryId);
  const [pendingMood, setPendingMood] = useState<string>(selectedMood);
  const [pendingDemographic, setPendingDemographic] = useState<string>("");
  const [pendingType, setPendingType] = useState<string>("");
  const [pendingBudget, setPendingBudget] = useState<string>("");
  const [pendingTimeCommitment, setPendingTimeCommitment] = useState<string>("");
  const [pendingTimeOfDay, setPendingTimeOfDay] = useState<string>("");

  // Update local state when props change
  useEffect(() => {
    setPendingCategoryId(selectedCategoryId);
    setPendingMood(selectedMood);
  }, [selectedCategoryId, selectedMood]);

  if (!isOpen) return null;

  const handleCategoryClick = (categoryId: string) => {
   if(categoryId===pendingCategoryId) {
    setPendingCategoryId("");
   }
   
   else{
    setPendingCategoryId(categoryId);
   } };

  const handleMoodClick = (mood: string) => {
    if(mood===pendingMood) {
      setPendingMood("");
    }
    else{
      setPendingMood(mood);
    }
  };

  const handleReset = () => {
    setPendingCategoryId("");
    setPendingMood("");
    setPendingDemographic("");
    setPendingType("");
    setPendingBudget("");
    setPendingTimeCommitment("");
    setPendingTimeOfDay("");
  };

  const handleApply = () => {
    onFilterApply({
      categoryId: pendingCategoryId,
      mood: pendingMood,
      demographic: pendingDemographic,
      type: pendingType,
      budget: pendingBudget,
      timeCommitment: pendingTimeCommitment,
      timeOfDay: pendingTimeOfDay,
    });
    onClose();
  };

  return (
    <div
    style={{ fontFamily: 'var(--font-lato)' }}
    className="fixed inset-0 z-50 bg-[var(--kBackgroundColor)]/80">

      {/* Full Screen Content */}
      <div className=" h-full w-full flex flex-col
      sm:h-auto sm:w-auto sm:max-w-2xl sm:max-h-[85vh] sm:mx-auto sm:my-auto sm:rounded-2xl sm:overflow-hidden bg-[var(--kBackgroundColor)] sm:mt-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">

        <button
            onClick={handleReset}
            className="text-white/70 hover:text-white text-sm underline"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-white hover:text-white/70 transition-colors  "
          >
            
<Close className="w-5 h-5 " />
         </button>

          
        </div>
        <div className="flex flex-col gap-2 px-4 pt-2">
            <h2 className="text-xl font-bold text-white">Filter Your Experience</h2>
            <p className="text-gray-400 text-sm ">
            Choose what suits your mood, budget, and time.
          </p>
          </div>
        {/* Content */}
        <div className="flex-1 p-4 overflow-y-auto">
        {/* Category Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Category</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {isLoading ? (
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-8 w-20 bg-gray-700 rounded-full animate-pulse" />
                ))}
              </div>
            ) : (
              categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    pendingCategoryId === category.id
                      ? "bg-white text-black"
                      : "border border-white/30 text-white hover:border-white/50"
                  }`}
                >
                <div className="flex items-center gap-2">
                <div className="w-4 h-4 flex items-center justify-center">
                <Image
  src={`/app-icons/${category.icon}.png`}
  alt="Icon"
  width={12}
  height={12}
                className={`${pendingCategoryId === category.id ?  'invert-0 brightness-0': 'invert brightness-0'}`}
/>

                  </div>
                  <span className="whitespace-nowrap text-[13px]">{category.name}</span>
                </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Mood Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Mood</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
              {ItineraryConsts.moods.map((mood) => (
              <button
                key={mood}
                onClick={() => handleMoodClick(mood)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    pendingMood === mood
                      ? "bg-white text-black"
                      : "border border-white/30 text-white hover:border-white/50"
                  }`}
              >
                <div className="flex items-center gap-2">
                <div className={  pendingMood === mood ? "text-black" : "text-[var(--kBodyTextColor)]"}>
                  {getMoodIcon(mood)}
                </div>
                <span className="whitespace-nowrap text-[13px]">{mood}</span></div>
              </button>
            ))}
          </div>
        </div>

        {/* Demographic Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Demographic</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {["Little Children", "Older Kids", "Teens", "Adults"].map((demographic) => (
              <button
                key={demographic}
                onClick={() =>{
                  if(demographic===pendingDemographic) {
                    setPendingDemographic("");
                  }
                  else{
                    setPendingDemographic(demographic);
                  }
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  pendingDemographic === demographic
                    ? "bg-white text-black"
                    : "border border-white/30 text-white hover:border-white/50"
                }`}
              >
                <span className="whitespace-nowrap text-[13px]">{demographic}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Type Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Type</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {["Arcade", "Beach", "Restaurant", "Mall"].map((type) => (
              <button
                key={type}
                onClick={() => {
                  if(type===pendingType) {
                    setPendingType("");
                  }
                  else{
                    setPendingType(type);
                  }
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  pendingType === type
                    ? "bg-white text-black"
                    : "border border-white/30 text-white hover:border-white/50"
                }`}
              >
                <span className="whitespace-nowrap text-[13px]">{type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Budget Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Budget</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {["Low", "Medium", "High"].map((budget) => (
              <button
                key={budget}
                onClick={() => {
                  if(budget===pendingBudget) {
                    setPendingBudget("");
                  }
                  else{
                    setPendingBudget(budget);
                  }
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  pendingBudget === budget
                    ? "bg-white text-black"
                    : "border border-white/30 text-white hover:border-white/50"
                }`}
              >
                <span className="whitespace-nowrap text-[13px]">{budget}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time Commitment Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Time Commitment</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {["Quick", "Half Day", "Full Day"].map((timeCommitment) => (
              <button
                key={timeCommitment}
                onClick={() => {
                  if(timeCommitment===pendingTimeCommitment) {
                    setPendingTimeCommitment("");
                  }
                  else{
                    setPendingTimeCommitment(timeCommitment);
                  }
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  pendingTimeCommitment === timeCommitment
                    ? "bg-white text-black"
                    : "border border-white/30 text-white hover:border-white/50"
                }`}
              >
                <span className="whitespace-nowrap text-[13px]">{timeCommitment}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time of Day Filter */}
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">Time of the Day</h3>
          <div className="h-px bg-white/10 mb-4" />
          <div className="flex flex-wrap gap-2">
            {["Morning", "Afternoon", "Evening", "Night"].map((timeOfDay) => (
              <button
                key={timeOfDay}
                onClick={() => {
                  if(timeOfDay===pendingTimeOfDay) {
                    setPendingTimeOfDay("");
                  }
                  else{
                    setPendingTimeOfDay(timeOfDay);
                  }
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  pendingTimeOfDay === timeOfDay
                    ? "bg-white text-black"
                    : "border border-white/30 text-white hover:border-white/50"
                }`}
              >
                <span className="whitespace-nowrap text-[13px]">{timeOfDay}</span>
              </button>
            ))}
          </div>
        </div>

        </div>
        
        {/* Bottom Action Bar */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-white/30 text-white rounded-xl font-medium hover:border-white/50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="flex-1 px-4 py-2 bg-white text-black rounded-xl font-medium hover:bg-white/90 transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

