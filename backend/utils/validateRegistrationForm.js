
const validateRegistrationForm = (formFields, responses) => {
  const errors = {};

  if (!Array.isArray(formFields)) {
    return {
      isValid: false,
      errors: { form: "Invalid registration form configuration." },
    };
  }

  const submittedResponses = responses || {};

  formFields.forEach((field) => {
    const { label, name, type, required, options } = field;

    if (!name) {
      return;
    }

    const value = submittedResponses[name];

    // Check required fields
    if (required && (
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0)
    )) {
      errors[name] = `${label || name} is required.`;
      return;
    }

    // Optional empty fields do not need further validation
    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return;
    }

    // Validate email
    if (type === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (typeof value !== "string" || !emailRegex.test(value)) {
        errors[name] = `${label || name} must be a valid email address.`;
      }
    }

    // Validate number
    if (type === "number") {
      if (value === "" || !Number.isFinite(Number(value))) {
        errors[name] = `${label || name} must be a valid number.`;
      }
    }

    // Validate dropdown and radio options
    if (type === "select" || type === "radio") {
      if (
        !Array.isArray(options) ||
        !options.includes(value)
      ) {
        errors[name] = `Please select a valid option for ${label || name}.`;
      }
    }

    // Validate checkbox options
    if (type === "checkbox") {
      if (
        !Array.isArray(value) ||
        !Array.isArray(options) ||
        !value.every((item) => options.includes(item))
      ) {
        errors[name] = `Please select valid options for ${label || name}.`;
      }
    }

    // Validate date
    if (type === "date") {
      const date = new Date(value);

      if (Number.isNaN(date.getTime())) {
        errors[name] = `${label || name} must be a valid date.`;
      }
    }

    // Validate text-based fields
    if (type === "text" || type === "textarea") {
      if (typeof value !== "string") {
        errors[name] = `${label || name} must be text.`;
      }
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

module.exports = validateRegistrationForm;
