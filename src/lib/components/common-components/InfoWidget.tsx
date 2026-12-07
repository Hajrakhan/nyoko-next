'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import AppIcons from '@/lib/utils/constants/icons';

interface InfoWidgetProps {
  content: string;
  type: 'error' | 'success';
}

export default function InfoWidget({ content, type }: InfoWidgetProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (type === 'success') {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [type]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="w-full mb-3">
      <div className={`w-full py-2 px-3 rounded-[7px] border ${
        type === 'error' 
          ? 'bg-[rgba(255,69,58,0.22)] border-[#FF453A]' 
          : 'bg-[rgba(52,199,89,0.22)] border-[#34C759]'
      }`}>
        <div className="flex items-center justify-center gap-2">
          {type === 'error' ? (
            <Image 
              src={AppIcons.erroricon}
              alt="Error" 
              width={16} 
              height={16}
            />
          ) : (
            <Image 
              src={AppIcons.settingsIcon}
              alt="Success" 
              width={16} 
              height={16}
            />
          )}
          <span className="text-[12px] font-semibold text-[#EEEEEE] font-lato">
            {content}
          </span>
        </div>
      </div>
    </div>
  );
} 