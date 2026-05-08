// Shared constants for localStorage and validation patterns.
const STORAGE_KEY = "authRegisteredUser";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d+$/;

document.addEventListener("DOMContentLoaded", () => {
  setupPasswordToggles();

  if (document.getElementById("registerForm")) {
    setupRegisterPage();
  }

  if (document.getElementById("loginForm")) {
    setupLoginPage();
  }
});

function setupPasswordToggles() {
  const toggleButtons = document.querySelectorAll(".toggle-password");

  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.getAttribute("data-target");
      const targetInput = document.getElementById(targetId);

      if (!targetInput) return;

      const isPassword = targetInput.type === "password";
      targetInput.type = isPassword ? "text" : "password";
      button.textContent = isPassword ? "Hide" : "Show";
    });
  });
}

function setupRegisterPage() {
  const registerForm = document.getElementById("registerForm");
  const fullNameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("registerEmail");
  const phoneInput = document.getElementById("phone");
  const passwordInput = document.getElementById("registerPassword");
  const confirmPasswordInput = document.getElementById("confirmPassword");
  const feedback = document.getElementById("registerFeedback");
  const registerBtn = document.getElementById("registerBtn");
  const successModal = document.getElementById("successModal");
  const goToLoginBtn = document.getElementById("goToLoginBtn");

  const inputs = [fullNameInput, emailInput, phoneInput, passwordInput, confirmPasswordInput];

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      validateRegisterField(input);
      if (input.id === "registerPassword") {
        updatePasswordStrength(passwordInput.value);
        validateRegisterField(confirmPasswordInput);
      }
    });
  });

  phoneInput.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/[^\d]/g, "");
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFeedback(feedback);

    let isFormValid = true;
    inputs.forEach((input) => {
      const valid = validateRegisterField(input);
      if (!valid) isFormValid = false;
    });

    if (!isFormValid) {
      showFeedback(feedback, "Please fix all errors before submitting.", "error");
      return;
    }

    setButtonLoading(registerBtn, true);

    const user = {
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim().toLowerCase(),
      phone: phoneInput.value.trim(),
      password: passwordInput.value
    };

    // Simulate API delay for a smoother user experience.
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      setButtonLoading(registerBtn, false);
      showFeedback(feedback, "Registration successful.", "success");
      showSuccessModal(successModal);
    }, 1000);
  });

  if (goToLoginBtn) {
    goToLoginBtn.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }
}

function setupLoginPage() {
  const loginForm = document.getElementById("loginForm");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const feedback = document.getElementById("loginFeedback");
  const loginBtn = document.getElementById("loginBtn");

  emailInput.addEventListener("input", () => validateLoginField(emailInput));
  passwordInput.addEventListener("input", () => validateLoginField(passwordInput));

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFeedback(feedback);

    const emailValid = validateLoginField(emailInput);
    const passwordValid = validateLoginField(passwordInput);

    if (!emailValid || !passwordValid) {
      showFeedback(feedback, "Please provide valid credentials.", "error");
      return;
    }

    const storedUser = getStoredUser();

    if (!storedUser) {
      showFeedback(feedback, "No account found. Please register first.", "error");
      return;
    }

    setButtonLoading(loginBtn, true);

    setTimeout(() => {
      setButtonLoading(loginBtn, false);

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      if (email === storedUser.email && password === storedUser.password) {
        showFeedback(feedback, `Welcome back, ${storedUser.fullName}!`, "success");
      } else {
        showFeedback(feedback, "Invalid email or password.", "error");
      }
    }, 850);
  });
}

function validateRegisterField(input) {
  const value = input.value.trim();

  if (input.id === "fullName") {
    return setFieldState(input, value.length > 0, "Full name is required.");
  }

  if (input.id === "registerEmail") {
    if (!value) return setFieldState(input, false, "Email is required.");
    return setFieldState(input, EMAIL_REGEX.test(value), "Please enter a valid email.");
  }

  if (input.id === "phone") {
    if (!value) return setFieldState(input, false, "Phone number is required.");
    if (!PHONE_REGEX.test(value)) return setFieldState(input, false, "Phone must contain digits only.");
    return setFieldState(input, value.length >= 7, "Phone number is too short.");
  }

  if (input.id === "registerPassword") {
    if (!value) {
      updatePasswordRules("");
      updatePasswordStrength("");
      return setFieldState(input, false, "Password is required.");
    }

    const passwordChecks = getPasswordChecks(value);
    updatePasswordRules(value);
    return setFieldState(
      input,
      Object.values(passwordChecks).every(Boolean),
      "Use 8+ chars, upper, lower, number and special symbol."
    );
  }

  if (input.id === "confirmPassword") {
    const passwordValue = document.getElementById("registerPassword").value;
    if (!value) return setFieldState(input, false, "Please confirm your password.");
    return setFieldState(input, value === passwordValue, "Passwords do not match.");
  }

  return true;
}

function validateLoginField(input) {
  const value = input.value.trim();

  if (input.id === "loginEmail") {
    if (!value) return setFieldState(input, false, "Email is required.");
    return setFieldState(input, EMAIL_REGEX.test(value), "Enter a valid email.");
  }

  if (input.id === "loginPassword") {
    return setFieldState(input, value.length > 0, "Password is required.");
  }

  return true;
}

function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };
}

function updatePasswordRules(password) {
  const checks = getPasswordChecks(password);

  const map = {
    ruleLength: checks.length,
    ruleUpper: checks.upper,
    ruleLower: checks.lower,
    ruleNumber: checks.number,
    ruleSpecial: checks.special
  };

  Object.entries(map).forEach(([id, valid]) => {
    const rule = document.getElementById(id);
    if (!rule) return;
    rule.classList.toggle("valid", valid);
  });
}

function updatePasswordStrength(password) {
  const strengthFill = document.getElementById("strengthFill");
  const strengthText = document.getElementById("strengthText");
  if (!strengthFill || !strengthText) return;

  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;

  let percentage = 0;
  let label = "Strength: Too weak";
  let color = "#e53935";

  if (score === 1) {
    percentage = 20;
    label = "Strength: Very weak";
  } else if (score === 2) {
    percentage = 40;
    label = "Strength: Weak";
    color = "#f57c00";
  } else if (score === 3) {
    percentage = 60;
    label = "Strength: Moderate";
    color = "#fb8c00";
  } else if (score === 4) {
    percentage = 80;
    label = "Strength: Strong";
    color = "#43a047";
  } else if (score === 5) {
    percentage = 100;
    label = "Strength: Very strong";
    color = "#0f9d58";
  }

  strengthFill.style.width = `${percentage}%`;
  strengthFill.style.backgroundColor = color;
  strengthText.textContent = label;
}

function setFieldState(input, isValid, message) {
  const errorElement = document.getElementById(`${input.id}Error`);

  if (isValid) {
    input.classList.add("valid");
    input.classList.remove("invalid");
    if (errorElement) errorElement.textContent = "";
    return true;
  }

  input.classList.add("invalid");
  input.classList.remove("valid");
  if (errorElement) errorElement.textContent = message;
  return false;
}

function showFeedback(element, message, type) {
  if (!element) return;
  element.textContent = message;
  element.classList.remove("success", "error");
  element.classList.add(type);
}

function clearFeedback(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.remove("success", "error");
}

function setButtonLoading(button, isLoading) {
  button.disabled = isLoading;
  button.classList.toggle("loading", isLoading);
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function showSuccessModal(modal) {
  if (!modal) return;
  modal.classList.remove("hidden");

  setTimeout(() => {
    window.location.href = "index.html";
  }, 2000);
}
