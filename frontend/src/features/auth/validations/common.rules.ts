export const validateRequired = (value: string, label: string): string => {
  if (!value.trim()) return `${label} is required`;
  return "";
};

export const validateName = (name: string, label = "Name"): string => {
  const cleaned = name.trim();
  if (!cleaned) return `${label} is required`;

  if (cleaned.length < 2) {
    return `${label} must be at least 2 characters`;
  }

  if (!/^(?=.*[A-Za-z])[A-Za-z\s.'-]+$/.test(cleaned)) {
    return `Enter a valid ${label.toLowerCase()}`;
  }

  return "";
};

export const validateEmail = (email: string): string => {
  const cleaned = email.trim();
  if (!cleaned) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return "Enter a valid email address";
  }
  return "";
};

export const validatePhone = (phone: string): string => {
  const cleaned = phone.trim().replace(/[\s-]/g, "");
  if (!cleaned) return "Phone number is required";
  if (!/^(?:\+91|91|0)?[6-9]\d{9}$/.test(cleaned)) {
    return "Enter a valid 10-digit mobile number";
  }
  return "";
};

export const validatePassword = (password: string): string => {
  if (!password) return "Password is required";
  if (!/^(?=.*[A-Za-z])(?=.*\d)\S{8,}$/.test(password)) {
    return "Use 8+ characters with letters and numbers.";
  }
  return "";
};


export const validateConfirmPassword = (password: string, confirmPassword: string): string => {
  if (!confirmPassword) return "Please confirm your password";
  if (password !== confirmPassword) return "Passwords do not match";
  return "";
};

export const validateBusinessName = (name: string): string => {
  const cleaned = name.trim();
  if (!cleaned) return "Business name is required";

  if (cleaned.length < 2) {
    return "Business name must be at least 2 characters";
  }

  if (!/[A-Za-z]/.test(cleaned)) {
    return "Enter a valid business name";
  }

  return "";
};

