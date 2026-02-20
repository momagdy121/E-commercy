/**
 * Login page. Redirects if already authenticated. Validates email/password, submits via auth.login, then redirects to index.
 */
(function () {
  if (window.auth && auth.redirectIfAuthenticated()) return;

  const form = document.getElementById("login-form");
  if (!form) return;

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const submitBtn = document.getElementById("submit-btn");
  const errors = {
    email: document.getElementById("email-error"),
    password: document.getElementById("password-error"),
    form: document.getElementById("form-error"),
  };
  const emailRe = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;

  function showError(el, msg) {
    if (el) el.textContent = msg || "";
  }

  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? "Logging in..." : "Login";
  }

  function getErrorMessage(err, fallback) {
    if (typeof err?.data === "string") return err.data;
    return err?.data?.message || fallback;
  }

  function validate() {
    let ok = true;
    showError(errors.email, "");
    showError(errors.password, "");
    showError(errors.form, "");

    const email = emailInput?.value.trim() || "";
    const password = passwordInput?.value || "";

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
      const result = await auth.login(emailInput.value.trim(), passwordInput.value);
      if (result.ok) {
        window.location.href = "index.html";
        return;
      }
      showError(errors.form, "Invalid email or password.");
    } catch (err) {
      showError(errors.form, getErrorMessage(err, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  });
})();
