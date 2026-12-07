import { toast } from 'sonner';

const toastStyles = {
  success: {
    background: 'rgba(34, 197, 94, 0.2)',
    border: '1px solid rgba(34, 197, 94, 0.8)',
    color: '#86efac',
    fontWeight: 500,
    textShadow: '0 0 12px rgba(34, 197, 94, 0.5)',
    fontSize: '0.75rem',
    padding: '0.75rem',
    backdropFilter: 'blur(30px)',
  },
  error: {
    background: 'rgba(239, 68, 68, 0.2)',
    backdropFilter: 'blur(30px)',
    border: '1px solid rgba(239, 68, 68, 0.8)',
    color: '#fca5a5',
    fontWeight: 500,
    textShadow: '0 0 12px rgba(239, 68, 68, 0.5)',
    fontSize: '0.75rem',
    padding: '0.75rem',
  },
  warning: {
    backdropFilter: 'blur(30px)',

    background: 'rgba(234, 179, 8, 0.2)',
    border: '1px solid rgba(234, 179, 8, 0.8)',
    color: '#fde047',
    fontWeight: 500,
    textShadow: '0 0 12px rgba(234, 179, 8, 0.5)',
    fontSize: '0.75rem',
    padding: '0.75rem',
  },
  info: {
    backdropFilter: 'blur(30px)',

    background: 'rgba(59, 130, 246, 0.2)',
    border: '1px solid rgba(59, 130, 246, 0.8)',
    color: '#93c5fd',
    fontWeight: 500,
    textShadow: '0 0 12px rgba(59, 130, 246, 0.5)',
    fontSize: '0.75rem',
    padding: '0.75rem',
  }
};

type ToastOptions = {
  duration?: number;
  style?: React.CSSProperties;
  onAutoClose?: () => void;
  [key: string]: unknown;
};

export const showToast = {
  success: (message: string, options?: ToastOptions) => {
    toast.success(message, {
      duration: 3000,
      ...options,
      style: {
        ...toastStyles.success,
        ...options?.style,
      },
    });
  },
  error: (message: string, options?: ToastOptions) => {
    toast.error(message, {
      duration: 3000,
      ...options,
      style: {
        ...toastStyles.error,
        ...options?.style,
      },
    });
  },
  warning: (message: string, options?: ToastOptions) => {
    toast(message, {
      duration: 3000,
      ...options,
      style: {
        ...toastStyles.warning,
        ...options?.style,
      },
    });
  },
  info: (message: string, options?: ToastOptions) => {
    toast(message, {
      duration: 3000,
      ...options,
      style: {
        ...toastStyles.info,
        ...options?.style,
      },
    });
  },
}; 