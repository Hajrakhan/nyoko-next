import { useState, forwardRef } from 'react';

export interface InputFieldProps {
  type: 'text' | 'email' | 'password' | 'tel' | 'link';
  label?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  showPasswordToggle?: boolean;
  required?: boolean;
  errorText?: string;
  readOnly?: boolean;
  maxLength?: number;
  showCounter?: boolean;
  className?: string;
  prefix?: string;
}

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField({
  type,
  label,
  value,
  onChange,
  autoComplete,
  showPasswordToggle = false,
  required = false,
  errorText,
  readOnly = false,
  maxLength,
  showCounter = false,
  className = '',
  prefix = '',
}, ref) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="relative w-full">
      <div className="relative">
      {prefix && (
  <span className="absolute left-5 top-[50%] -translate-y-1/2 text-[15px] font-semibold text-[var(--kHeadingsAndLogosColor)] pointer-events-none z-10">
    {prefix}
  </span>
)}

        <input
        prefix={prefix}
        
          type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
          className={`
            ${prefix ? 'pl-16' : 'pl-5'}
            w-full px-5 py-[13px]  bg-[var(--kCardsColor)] text-[16px] font-semibold
            border rounded-[7px] 
            ${errorText ? 'border-red-500' : 'border-[var(--kInputFieldColor)]'} text-white focus:outline-none focus:border-[var(--kBodyTextColor)] focus:shadow-lg hover:border-[var(--kHeadingsAndLogosColor)] transition-all'}
            ${readOnly ? 'text-[#5B5A5F]' : 'text-[var(--kHeadingsAndLogosColor)]'}
            placeholder-transparent focus:outline-none  transition-colors   ${errorText ? 'border-red-500 focus:border-[red]' : 'border-[var(--kCardsColor)] focus:border-[var(--kInputFieldColor)]'}
         
            ${className}`}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete}
          readOnly={readOnly}
          maxLength={maxLength}
          style={{fontFamily: 'var(--font-lato)'}}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={label}
          ref={ref}
        />
       
        {/* Floating Label */}
        {label && (
  <label 
    className={`absolute transition-all duration-200 pointer-events-none 
      ${prefix && !isFocused && !value ? 'left-14' : 'left-5'}
      ${isFocused || value ? ' text-[10px] text-[var(--kBodyTextColor)]' : 'top-1/2 -translate-y-1/2 text-[14px] text-[var(--kBodyTextColor)]'}
    `}
    style={{ fontFamily: 'var(--font-lato)' }}
  >
    {label}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
)}

        
        {/* Password Toggle Button */}
        {showPasswordToggle && (
          <button
            type="button"
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bdbdbd] hover:text-[#FF9500]"
            onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            )}
          </button>
        )}
      </div>

      {/* Error Text */}
      {errorText && (
        <p className="pl-3 text-red-500 text-[11px] sm:text-[13px]  mt-1 leading-tight " style={{fontFamily: 'var(--font-lato)'}}>
          {errorText}
        </p>
      )}

      {/* Character Counter */}
      {showCounter && maxLength && (
        <p className="text-[11px] text-[var(--kBodyTextColor)] mt-1" style={{fontFamily: 'var(--font-lato)'}}>
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
});

export default InputField;


