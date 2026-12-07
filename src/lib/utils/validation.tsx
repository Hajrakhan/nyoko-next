
const validateEmail = (email: string): string => {
    if (!email || email.trim() === '') {
      return "Please enter your email address";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const validatePassword = (password: string): string => {
    if (!password || password.trim() === '') {
      return "Please enter your password";
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    
    return "";
  };
  const validateName = (name: string) => {
    if (!name.trim()) return "Please add your name";
    if (name.length < 3) return "Name must be at least 3 characters long";
    if (name.length > 20) return "Name must be less than 20 characters long";
    if (!/^[a-zA-Z\s]+$/.test(name)) return "Name must contain only letters and spaces";
    return "";
  };
  const validatePhone = (phone: string) => {
    if (!phone.trim()) return "Please enter your Phone Number";
    // Example: Qatar 8-digit phone number
    if (!/^[0-9]{8}$/.test(phone)) return "Please enter a valid 8-digit Qatar phone number";
    return "";
  };

  const validateQuestion = (question: string): string => {
    if (!question || question.trim() === '') {
      return "Please enter your question";
    }
    if (question.length > 150) {
      return "Question must be less than 150 characters";
    }
    return "";
  };

  const validateDetails = (details: string): string => {
    if (!details || details.trim() === '') {
      return "Please enter additional information";
    }
    if (details.length > 1500) {
      return "Additional information must be less than 1500 characters";
    }
    return "";
  };

  export { validateEmail, validatePassword, validateName, validatePhone, validateQuestion, validateDetails };