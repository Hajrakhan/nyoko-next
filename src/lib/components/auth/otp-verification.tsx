'use client';

import {  useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import InfoWidget from '@/lib/components/common-components/InfoWidget';
import { AuthService } from '@/lib/services/auth-apis';
import { AuthTokenService } from '@/lib/services/auth_service';

export default function OtpVerificationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fromSignup = searchParams.get('fromSignup') === 'true';
  const password = searchParams.get('password') || '';


  // Resend OTP handler
  const handleResendOtp = async () => {
    setError('');
    setIsError(false);
    setIsLoading(true);
    try {
      // Call your resend OTP API here
      const result = await AuthService.resendOtp(email);
      if (result === 200) {
        setError('OTP resent successfully!');
        setIsError(false);
      } else {
        setError('Failed to resend OTP. Please try again.');
        setIsError(true);
      }
    } catch (e) {
      console.log(e)
      setError('Failed to resend OTP. Please try again.');
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // OTP verification handler
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsError(false);
    setIsLoading(true);

    if (!otp) {
      setError('Please enter OTP sent to your email address');
      setIsError(true);
      setIsLoading(false);
      return;
    }
    else if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      setIsError(true);
      setIsLoading(false);
      return;
    }
    console.log("!2121")
    try {
      const result = await AuthService.verifyEmail(email,otp);
      console.log(result)
      if (result.status === 200) {
        // Try auto-login
        try {
          const loginResponse = await AuthService.login(email, password);
          if (loginResponse.status === 200) {
            // Default redirect based on user type
            if (AuthTokenService.getRole() === 'photographer') {
              router.push('/dashboard');
            } else {
              router.push('/home');
            }
            return;
          } else {
            // Login failed, redirect to login
            router.push('/login?email=' + encodeURIComponent(email));
          }
        } catch {
          // Login failed, redirect to login
          router.push('/login?email=' + encodeURIComponent(email));
        }
      } else {
        setError('Invalid OTP. Please try again.');
        setIsError(true);
      }
    } catch (e) {
      console.log(e)
      setError( 'OTP verification failed.');
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
      
    <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)] px-[20px]">
      <div className="w-full max-w-lg  rounded-2xl">
        <h2 className="text-3xl font-bold text-white text-start mb-2">OTP Verification</h2>
        <p className="text-start text-[var(--kBodyTextColor)]/80 mb-6">
          Enter the 6-digit code sent to <span className="font-bold">{email}</span>
        </p>
        {error && (
          <InfoWidget
            content={error}
            type={isError ? 'error' : 'success'}
          />
        )}
        {fromSignup && (
          <div className="mb-4 text-center text-yellow-400 bg-yellow-900/30 rounded-lg px-4 py-2 text-sm">
            You are already signed up. OTP verification is pending. Please enter the code sent to your email to activate your account.
          </div>
        )}
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
            className="text-[var(--kHeadingsAndLogosColor)] w-full text-center text-2xl tracking-widest p-4 rounded-lg bg-[var(--kCardsColor)] border border-white/10 focus:outline-none focus:ring-1 focus:ring-[var(--kInputFieldColor)] transition"
            placeholder="000000"
            disabled={isLoading}
          />
          <button
            type="submit"
            className={`w-full py-3 bg-[#e0e0de] text-black text-lg font-bold rounded-lg mt-2 mb-1 transition-colors
              ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#d5d5d2]'}`}
            disabled={isLoading}
          >
         {isLoading ? 'Verifying...' : 'Verify OTP'}

          </button>
        
        </form>
        <div className="flex justify-center items-center mt-4 gap-2">
          <span className="text-[var(--kBodyTextColor)]/70">{"Didn't receive the code?"}</span>
          <button
            onClick={handleResendOtp}
            className="text-[white] text-14 font-bold"
            disabled={isLoading}
            type="button"
          >
            Resend OTP
          </button>
        </div>
      </div>
    </div>
  );
}