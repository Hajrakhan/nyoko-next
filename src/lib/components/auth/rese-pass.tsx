'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import InfoWidget from '@/lib/components/common-components/InfoWidget';
import InputField from '@/lib/components/common-components/InputField';
import { AuthService } from '@/lib/services/auth-apis';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Resend OTP handler
  const handleResendOtp = async () => {
    setError('');
    setIsError(false);
    setIsLoading(true);
    try {
      const result = await AuthService.forgotPassword(email);
      if (result === 200) {
        setError('OTP resent successfully!');
        setIsError(false);
      } else {
        setError('Failed to resend OTP. Please try again.');
        setIsError(true);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to resend OTP. Please try again.';
      setError(errorMessage);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password handler
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsError(false);
    setIsLoading(true);

    if (!otp || !newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      setIsError(true);
      setIsLoading(false);
      return;
    }

    if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      setIsError(true);
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setIsError(true);
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      setIsError(true);
      setIsLoading(false);
      return;
    }

    try {
      const result = await AuthService.resetPassword(newPassword, otp);
      if (result === 200) {
        // After verifying OTP, update the password
        
          router.push('/login?email=' + encodeURIComponent(email)+'&password='+encodeURIComponent(newPassword));
      } else {
        setError('Invalid verification code. Please try again.');
        setIsError(true);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Password reset failed.';
      setError(errorMessage);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)]">
      <div className="w-full max-w-lg rounded-2xl">
        <h2 className="text-3xl font-bold text-white text-start mb-2">Reset Password</h2>
        <p className="text-start text-[var(--kBodyTextColor)]/80 mb-6">
          Enter the verification code sent to your email and set your new password
        </p>
        {error && (
          <InfoWidget
            content={error}
            type={isError ? 'error' : 'success'}
          />
        )}
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <InputField
            type="text"
            label="Verification Code"
            value={otp}
            onChange={value => setOtp(value.replace(/[^0-9]/g, ''))}
            maxLength={6}
            required
            errorText={otp && otp.length !== 6 ? 'OTP must be 6 digits' : ''}
            readOnly={isLoading}
            className="text-xl tracking-widest"
          />
          
          <InputField
            type="password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            required
            showPasswordToggle
            errorText={newPassword && newPassword.length < 8 ? 'Password must be at least 8 characters long' : ''}
            readOnly={isLoading}
          />
          
          <InputField
            type="password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            required
            showPasswordToggle
            errorText={confirmPassword && newPassword !== confirmPassword ? 'Passwords do not match' : ''}
            readOnly={isLoading}
          />
          
          <button
            type="submit"
            className={`w-full py-3 bg-[#e0e0de] text-black text-lg font-bold rounded-lg mt-2 mb-1 transition-colors
              ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#d5d5d2]'}`}
            disabled={isLoading}
          >
            {isLoading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>
        <div className="flex justify-center items-center mt-4 gap-2">
          <span className="text-[var(--kBodyTextColor)]/70">{"Didn't receive the code?"}</span>
          <button
            onClick={handleResendOtp}
            className="text-[var(--kBodyTextColor)] hover:text-white transition-colors"
            disabled={isLoading}
            type="button"
          >
            Resend Code
          </button>
        </div>
      </div>
    </div>
  );
}