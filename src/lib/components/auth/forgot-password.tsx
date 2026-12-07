'use client';

import { useState } from 'react';
import InfoWidget from '@/lib/components/common-components/InfoWidget';
import { AuthService } from '@/lib/services/auth-apis';
import { validateEmail } from '@/lib/utils/validation';
import InputField from '../common-components/InputField';
import { useRouter } from 'next/navigation';

export default function ForgotPassword() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");


  // OTP verification handler
  const handleForgotPasword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsError(false);
    setIsLoading(true);
    const emailValidationError = validateEmail(email);

    if (emailValidationError ) {
      setEmailError(emailValidationError);
      setIsLoading(false);
      return;
    }

    try {
      const result = await AuthService.forgotPassword(email);
      if (result === 200) {
        router.push('/reset-password?email=' + encodeURIComponent(email));
      } else {
        setError('Email address not found');
        setIsError(true);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Email address not found');
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)] ">
      <div className="w-full max-w-md  rounded-2xl">
        <h2 className="text-3xl font-bold text-white text-start mb-2">Forgot Password</h2>
        <p className="text-start text-[var(--kBodyTextColor)]/80 mb-6">
        Enter your email address below, and we will send you a code to reset your password.
        </p>
        {error && (
          <InfoWidget
            content={error}
            type={isError ? 'error' : 'success'}
          />
        )}
       
        <form onSubmit={handleForgotPasword} className="flex flex-col gap-4">
        <InputField
            type="email"
            label="Email Address"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            required
            errorText={emailError}
          />
          <button
            type="submit"
            className={`w-full py-3 bg-[#e0e0de] text-black text-lg font-bold rounded-lg mt-2 mb-1 transition-colors
              ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#d5d5d2]'}`}
            disabled={isLoading}
          >
         {isLoading ? 'Sending...' : 'Send Reset Link'}

          </button>
        
        </form>
       
      </div>
    </div>
  );
}