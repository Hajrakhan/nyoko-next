import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import AppIcons from '../../../utils/constants/icons';
import { useAuth } from '@/lib/services/auth-hook';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

 const ProfilePopup: React.FC<{ newCount: number; }> = ({
  newCount,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();
  const router = useRouter();
  // Close popup when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    console.log("login out")
    setIsOpen(false);
    logout();
    signOut({ callbackUrl: '/home' });
    console.log("login out")
    router.push('/')
  };


  return (
    <div className="relative" ref={popupRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-[var(--kBodyTextColor)] hover:text-white transition   " 
        style={{ fontFamily: 'var(--font-lato)',  fontWeight:"400", marginRight:9}} 
      >
        Profile
      </button>
      {newCount > 0 && (
      <span className="absolute top-0  right-0 bg-red-500 text-white rounded-full h-[9px] w-[9px]  text-xs flex items-center justify-center" >
      </span>
       )}

      {isOpen && (
        <div className="absolute right-0 mt-5 w-60 bg-[var(--kCardsColor)] shadow-lg rounded-md overflow-hidden z-50">
  
          <PopupItems href="/user-profile" iconString={AppIcons.profileIconSvg}>
            Profile
          </PopupItems>
          <PopupItems href="/account" iconString={AppIcons.settingsIcon}>
            Account
          </PopupItems>
          <PopupItems href="/get-in-touch" iconString={AppIcons.businessIcon}>
            Get In Touch
          </PopupItems>
         
          <PopupItems href="/feedback" iconString={AppIcons.feedbackIcon}>
            Feedback
          </PopupItems>
          <PopupItems href="/send-invite" iconString={AppIcons.inviteIcon}>
            Invite Others
          </PopupItems>
          <PopupItems href="/privacy-policy" iconString={AppIcons.privacyPolicyIcon}>
            Privacy Policy
          </PopupItems>
          <PopupItems href="/terms-and-conditions" iconString={AppIcons.termsAndConditionsIcon}>
            Terms and Conditions
          </PopupItems>
          <div onClick={() => handleLogout()}> 
                     <PopupItems href="/" iconString={AppIcons.logoutIcon} >
            Logout
          </PopupItems>
          </div>
        </div>
      )}
    </div>
  );
}

const PopupItems: React.FC<{ href: string; children: React.ReactNode; iconString: string }> = ({
  href,
  children,
  iconString,
}) => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      const currentUrl = window.location.href;
      const redirectUrl = encodeURIComponent(currentUrl);
      router.push(`/login?redirect=${redirectUrl}`);
    }
  };

  return (
    <div className="flex items-center py-2 border-b border-[var(--kBackgroundColor)]">
      <div className="mr-2 ps-6 px-3">
        <Image src={iconString} alt="Icon" width={18} height={18} />
      </div>
      <Link
        href={href}
        onClick={handleClick}
        className="text-[var(--kHeadingsAndLogosColor)] hover:text-white transition" 
        style={{ 
          fontSize: '14px', 
          fontWeight: '400',
          fontFamily: 'var(--font-lato)'
        }}
      >
        {children}
      </Link>
    </div>
  );
};
export default ProfilePopup;