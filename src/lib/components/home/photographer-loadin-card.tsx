"use client";

import React from "react";
import ContentLoader from "react-content-loader";

const GridLoader = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-4 px-[60px] bg-[var(--kBackgroundColor)]">
      {Array.from({ length: 6 }).map((_, index) => (
        <ContentLoader
          key={index}
          speed={2}
          width={400}
          height={290}
          viewBox="0 0 300 200"
          backgroundColor="var(--kBackgroundColor)"
          foregroundColor="var(--kCardsColor)"
          className="rounded-lg"
        >
          <rect x="0" y="0" rx="10" ry="10" width="300" height="290" />
        </ContentLoader>
      ))}
    </div>
  );
};

export default GridLoader;
