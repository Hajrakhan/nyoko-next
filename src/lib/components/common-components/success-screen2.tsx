import { motion } from "framer-motion";
import { Button } from "@/lib/components/ui/button";
import { useRouter } from "next/navigation";
import {  BadgeCheck } from "lucide-react";

interface SuccessScreenProps {
  type?: 'request' | 'proposal';
  phone: string;
  email: string;
  onClose?: () => void;
}

export default function SuccessScreen2({ type = 'request', onClose }: SuccessScreenProps) {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  const getSuccessMessage = () => {
    if (type === 'proposal') {
      return {
        title: "Proposal Accepted Successfully!",
        description: "Your booking has been confirmed. We look forward to capturing your special moments."
      };
    }
    return {
      title: "Request Sent Successfully!",
      description: "We've received your request and will get back to you shortly."
    };
  };

  const successMessage = getSuccessMessage();

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative bg-[var(--kCardsColor)]  p-8 sm:p-12 shadow-2xl  max-w-3xl mx-auto transition-all duration-500 overflow-hidden"
    >
      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 text-gray-400 hover:text-white text-2xl font-bold focus:outline-none"
          aria-label="Close"
        >
          &times;
        </button>
      )}
      {/* Confetti Animation (simple SVG for now) */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <svg className="absolute top-0 left-0 w-full h-12 opacity-60 animate-bounce" viewBox="0 0 400 80" fill="none">
          <circle cx="40" cy="40" r="6" fill="#60a5fa" />
          <circle cx="120" cy="30" r="4" fill="#f472b6" />
          <circle cx="200" cy="50" r="5" fill="#facc15" />
          <circle cx="300" cy="20" r="7" fill="#34d399" />
          <circle cx="370" cy="60" r="4" fill="#818cf8" />
        </svg>
      </div>
      <motion.div variants={itemVariants} className="text-center mb-8 relative z-10">
        <div className="w-15 h-15 bg-gradient-to-br from-green-400/30 to-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-bounce">
          <BadgeCheck className="w-12 h-12 text-green-400 drop-shadow-lg animate-pulse" />
        </div>
        <h2 className="sm:text-2xl text-xl  font-extrabold text-white mb-2 drop-shadow-lg tracking-tight">{successMessage.title}</h2>
        <p className="sm:text-[14px] text-[12px] text-[var(--kBodyTextColor)]/80 font-medium mb-2">
          {successMessage.description}
        </p>
      </motion.div>

     

      <motion.div variants={itemVariants} className="flex justify-center relative z-10">
        <Button
          onClick={() => router.push(type === 'proposal' ? '/photohoots' : '/')}
          className="px-8 py-3 text-base font-bold bg-gradient-to-r bg-[var(--kHeadingsAndLogosColor)]/90 hover:bg-[var(--kHeadingsAndLogosColor)]  text-black rounded-xl border-none shadow-lg transition-all animate-glow"
        >
          {type === 'proposal' ? 'View My Bookings' : 'Go to Home'}
        </Button>
      </motion.div>
    </motion.div>
  );
} 