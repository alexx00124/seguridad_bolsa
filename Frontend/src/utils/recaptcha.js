export const executeRecaptcha = async (action) => {
  if (!window.grecaptcha) {
    throw new Error("reCAPTCHA no cargado");
  }

  return await window.grecaptcha.execute(
    import.meta.env.VITE_RECAPTCHA_SITE_KEY,
    { action }
  );
};
