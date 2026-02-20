/**
 * Auth module. Exposes window.auth: token/profile storage, login, signup, logout, requireAuth, redirectIfAuthenticated.
 */
(function () {
  const AUTH_KEY = "shop_access_token";
  const PROFILE_KEY = "shop_profile";

  window.auth = {
    /** Store or clear access token in localStorage */
    setToken(token) {
      try {
        if (token) localStorage.setItem(AUTH_KEY, token);
        else localStorage.removeItem(AUTH_KEY);
      } catch (_) {}
    },

    /** Get current access token */
    getToken() {
      try {
        return localStorage.getItem(AUTH_KEY) || "";
      } catch (_) {
        return "";
      }
    },

    /** Store or clear user profile in localStorage */
    setProfile(profile) {
      try {
        if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        else localStorage.removeItem(PROFILE_KEY);
      } catch (_) {}
    },

    /** True if a token is present */
    isAuthenticated() {
      return !!this.getToken();
    },

    /** Login with email/password; returns { ok: true } on sccess */
    async login(email, password) {
      const { data, status } = await api.post("/auth/login", { email, password });
      if (status === 201 && data && data.access_token) {
        this.setToken(data.access_token);
        return { ok: true };
      }
      return { ok: false };
    },

    /** Register new user; returns { ok: true } on 201 */
    async signup(firstName, lastName, email, password) {
      const name = (firstName + " " + lastName).trim();
      const { status } = await api.post("/users/", {
        name,
        email,
        password,
        avatar: "https://picsum.photos/200",
      });
      if (status === 201) return { ok: true };
      return { ok: false };
    },

    /** Fetch and store user profile; calls logout on failure */
    async loadProfile() {
      const token = this.getToken();
      if (!token) return null;
      try {
        const { data } = await api.get("/auth/profile", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });
        this.setProfile(data);
        return data;
      } catch (_) {
        this.logout();
        return null;
      }
    },

    /** Clear token and profile (localStorage) */
    logout() {
      this.setToken("");
      this.setProfile(null);
    },

    /** Redirect to signup if not logged in; returns false in that case */
    requireAuth() {
      if (!this.isAuthenticated()) {
        window.location.replace("signup.html");
        return false;
      }
      return true;
    },

    /** Redirect to index if already logged in; returns true in that case */
    redirectIfAuthenticated() {
      if (this.isAuthenticated()) {
        window.location.replace("index.html");
        return true;
      }
      return false;
    },
  };

})();
