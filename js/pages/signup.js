/**
 * Signup page. Redirects if already authenticated. Validates name/email/password, submits via auth.signup, then redirects to login.
 */
(function () {
  if (window.auth && auth.redirectIfAuthenticated()) return;

  const form = document.getElementById("signup-form");
  if (!form) return;

  const fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    password: document.getElementById("password"),
  };
  const errors = {
    firstName: document.getElementById("firstName-error"),
    lastName: document.getElementById("lastName-error"),
    email: document.getElementById("email-error"),
    password: document.getElementById("password-error"),
    form: document.getElementById("form-error"),
  };
  const submitBtn = document.getElementById("submit-btn");
  const emailRe = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
  const hasNumber = /\d/;

  function showError(el, msg) {
    if (el) el.textContent = msg || "";
  }

  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? "Creating account..." : "Sign up";
  }

  function getErrorMessage(err, fallback) {
    if (typeof err?.data === "string") return err.data;
    return err?.data?.message || fallback;
  }

  function clearErrors() {
    Object.keys(errors).forEach(function (key) {
      showError(errors[key], "");
    });
  }

  function validate() {
    clearErrors();

    const firstName = fields.firstName?.value.trim() || "";
    const lastName = fields.lastName?.value.trim() || "";
    const email = fields.email?.value.trim() || "";
    const password = fields.password?.value || "";

    let ok = true;

    if (!firstName) {
      showError(errors.firstName, "Required");
      ok = false;
    } else if (firstName.length > 15) {
      showError(errors.firstName, "Must be 15 characters or less");
      ok = false;
    } else if (hasNumber.test(firstName)) {
      showError(errors.firstName, "Numbers are not allowed");
      ok = false;
    }

    if (!lastName) {
      showError(errors.lastName, "Required");
      ok = false;
    } else if (lastName.length > 20) {
      showError(errors.lastName, "Must be 20 characters or less");
      ok = false;
    } else if (hasNumber.test(lastName)) {
      showError(errors.lastName, "Numbers are not allowed");
      ok = false;
    }

    if (!email) {
      showError(errors.email, "Required");
      ok = false;
    } else if (!emailRe.test(email)) {
      showError(errors.email, "Invalid email");
      ok = false;
    }

    if (!password) {
      showError(errors.password, "Required");
      ok = false;
    } else if (password.length < 8) {
      showError(errors.password, "Must be 8 characters or more");
      ok = false;
    }

    return ok;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    showError(errors.form, "");

    try {
      const result = await auth.signup(
        fields.firstName.value.trim(),
        fields.lastName.value.trim(),
        fields.email.value.trim(),
        fields.password.value
      );

      if (result.ok) {
        window.location.href = "login.html";
        return;
      }

      showError(errors.form, "User already exists or signup failed.");
    } catch (err) {
      showError(errors.form, getErrorMessage(err, "Signup failed"));
    } finally {
      setSubmitting(false);
    }
  });
})();
