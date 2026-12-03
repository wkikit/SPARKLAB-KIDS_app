/* ════════════════════════════════════════════════════════════════
   SPARKLAB KIDS — registo e login locais (sem backend)
   ────────────────────────────────────────────────────────────────
   Os dados ficam no localStorage do navegador. Isto é um protótipo
   para a app: não usar como sistema de autenticação real.
   ════════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  const USERS_KEY = "sparklab.kids.users.v1";
  const SESSION_KEY = "sparklab.kids.session.v1";

  /* ── Armazenamento ────────────────────────────────────────── */

  function getUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const users = raw ? JSON.parse(raw) : [];
      return Array.isArray(users) ? users : [];
    } catch (error) {
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (error) {
      notify("Não foi possível guardar a conta neste navegador.");
      return false;
    }
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setSession(user) {
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ name: user.name, contact: user.contact, at: Date.now() })
      );
    } catch (error) {
      /* A navegação continua mesmo que o armazenamento falhe. */
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (error) {
      /* Nada a fazer. */
    }
  }

  function notify(message) {
    if (typeof showToast === "function") showToast(message);
  }

  /* ── Validação ────────────────────────────────────────────── */

  function contactKey(value) {
    const text = value.trim().toLowerCase();
    return text.includes("@") ? text.replace(/\s/g, "") : text.replace(/\D/g, "");
  }

  function validateContact(value) {
    const text = value.trim();

    if (!text) return "Preenche o email ou o contacto.";

    if (text.includes("@")) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) {
        return "Escreve um email válido.";
      }
      return "";
    }

    if (!/^[+]?[\d\s()\-]+$/.test(text) || text.replace(/\D/g, "").length < 9) {
      return "Escreve um email ou um número válido.";
    }

    return "";
  }

  function validatePassword(value) {
    if (!value) return "Escreve a tua palavra-passe.";
    if (value.length < 6) return "A palavra-passe precisa de pelo menos 6 caracteres.";
    return "";
  }

  function validateName(value) {
    if (value.trim().length < 2) return "Escreve o teu nome (mínimo 2 letras).";
    return "";
  }

  function setError(id, message) {
    const field = document.getElementById(id);
    const error = document.getElementById(id + "-error");

    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function showErrors(errors) {
    Object.keys(errors).forEach((id) => setError(id, errors[id]));

    const firstInvalid = Object.keys(errors).find((id) => errors[id] && document.getElementById(id));
    if (firstInvalid) document.getElementById(firstInvalid).focus();
  }

  function watchFields(form, ids) {
    if (!form) return;

    ids.forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;

      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") setError(id, "");
      });

      field.addEventListener("change", () => {
        if (field.getAttribute("aria-invalid") === "true") setError(id, "");
      });
    });
  }

  /* ── Palavra-passe: hash simples quando disponível ───────── */

  async function digestPassword(password) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const bytes = new TextEncoder().encode(password);
      const hash = await window.crypto.subtle.digest("SHA-256", bytes);
      const hex = Array.from(new Uint8Array(hash))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      return "sha256:" + hex;
    }

    return "plain:" + password;
  }

  async function checkPassword(password, stored) {
    if (typeof stored === "string" && stored.startsWith("sha256:")) {
      return (await digestPassword(password)) === stored;
    }
    return stored === "plain:" + password;
  }

  /* ── Registo ──────────────────────────────────────────────── */

  const registerForm = document.getElementById("register-form");

  if (registerForm) {
    watchFields(registerForm, ["reg-name", "reg-contact", "reg-password", "reg-terms"]);

    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("reg-name").value.trim();
      const contact = document.getElementById("reg-contact").value.trim();
      const password = document.getElementById("reg-password").value;
      const terms = document.getElementById("reg-terms").checked;

      const errors = {
        "reg-name": validateName(name),
        "reg-contact": validateContact(contact),
        "reg-password": validatePassword(password),
        "reg-terms": terms ? "" : "Tens de aceitar os Termos e Condições."
      };

      const key = contactKey(contact);
      if (!errors["reg-contact"] && getUsers().some((user) => contactKey(user.contact) === key)) {
        errors["reg-contact"] = "Já existe uma conta com este email ou contacto.";
      }

      if (Object.values(errors).some(Boolean)) {
        showErrors(errors);
        return;
      }

      const users = getUsers();
      users.push({
        name: name,
        contact: contact,
        password: await digestPassword(password),
        createdAt: new Date().toISOString()
      });

      if (!saveUsers(users)) return;

      setSession({ name: name, contact: contact });
      notify("Conta criada! Bem-vindo ao SPARKLAB KIDS 🎉");
      window.location.href = "hub.html";
    });
  }

  /* ── Login ────────────────────────────────────────────────── */

  const loginForm = document.getElementById("login-form");

  if (loginForm) {
    watchFields(loginForm, ["login-email", "login-password"]);

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const contact = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      const errors = {
        "login-email": validateContact(contact),
        "login-password": password ? "" : "Escreve a tua palavra-passe."
      };

      if (Object.values(errors).some(Boolean)) {
        showErrors(errors);
        return;
      }

      const key = contactKey(contact);
      const user = getUsers().find((item) => contactKey(item.contact) === key);

      if (!user) {
        errors["login-email"] = "Não encontrámos uma conta com este contacto.";
        showErrors(errors);
        return;
      }

      if (!(await checkPassword(password, user.password))) {
        errors["login-password"] = "Palavra-passe incorreta.";
        showErrors(errors);
        return;
      }

      setSession(user);
      notify("Sessão iniciada. Vamos criar! ⚡");
      window.location.href = "hub.html";
    });
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("pt-PT", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  }

  /* ── Barra de sessão no menu ──────────────────────────────── */

  const sessionName = document.getElementById("session-name");
  if (sessionName) {
    const session = getSession();
    sessionName.textContent = session && session.name ? session.name : "Convidado";
  }

  /* ── Perfil ───────────────────────────────────────────────── */

  const profileName = document.getElementById("profile-name");

  if (profileName) {
    const session = getSession();
    const name = session && session.name ? session.name : "Convidado";
    const contact = session && session.contact ? session.contact : "Sem sessão iniciada";
    const initials =
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("") || "?";

    profileName.textContent = name;
    setText("profile-contact", contact);
    setText("profile-avatar", session ? initials : "?");
    setText("info-name", session ? name : "—");
    setText("info-contact", session ? contact : "—");
    setText("info-since", session && session.at ? formatDate(session.at) : "—");

    const badge = document.getElementById("profile-badge");
    if (badge) {
      badge.textContent = session ? "Conta ativa" : "Convidado";
      badge.classList.toggle("profile-badge--guest", !session);
    }

    const guestLogin = document.getElementById("profile-login");
    if (guestLogin) guestLogin.hidden = Boolean(session);
  }

  /* ── Definições ───────────────────────────────────────────── */

  const SETTINGS_KEY = "sparklab.kids.settings.v1";
  const DEFAULT_SETTINGS = {
    notifications: true,
    sounds: true,
    reduceMotion: false,
    language: "pt-PT"
  };

  function getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      const stored = raw ? JSON.parse(raw) : {};
      const base = stored && typeof stored === "object" ? stored : {};
      return Object.assign({}, DEFAULT_SETTINGS, base);
    } catch (error) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      /* A interface continua a funcionar mesmo sem armazenamento. */
    }
  }

  function applySettings(settings) {
    document.body.classList.toggle("reduce-motion", Boolean(settings.reduceMotion));
  }

  const settings = getSettings();
  applySettings(settings);

  const settingControls = document.querySelectorAll("[data-setting]");

  if (settingControls.length) {
    settingControls.forEach((control) => {
      const key = control.dataset.setting;
      if (!(key in DEFAULT_SETTINGS)) return;

      if (control.type === "checkbox") {
        control.checked = Boolean(settings[key]);
      } else {
        control.value = settings[key];
      }

      control.addEventListener("change", () => {
        settings[key] = control.type === "checkbox" ? control.checked : control.value;
        saveSettings(settings);
        applySettings(settings);
      });
    });
  }

  /* ── Terminar sessão ──────────────────────────────────────── */

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    const session = getSession();

    if (logoutBtn.hasAttribute("data-requires-session") && !session) {
      logoutBtn.hidden = true;
    }

    logoutBtn.addEventListener("click", () => {
      clearSession();
      notify("Sessão terminada.");
      window.setTimeout(() => {
        window.location.href = "index.html";
      }, 400);
    });
  }
})();
