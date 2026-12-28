(function () {
  "use strict";

  const STORAGE_KEY = "transcheck_user_profile_v1";

  const DEFAULT_DATA = {
    name: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "+1 (555) 234-5678",
    memberSince: "January 2026",
    country: "United States",
    language: "English",
    delivery: "Digitally Signed PDF",
    settings: {
      emailNotif: true,
      reminders: true,
      twoFactor: false,
      history: true
    },
    loggedOut: false
  };

  let state = loadState();

  const els = {
    headerActions: document.getElementById("headerActions"),
    headerEditBtn: document.getElementById("headerEditBtn"),
    headerLogoutBtn: document.getElementById("headerLogoutBtn"),
    profileShell: document.getElementById("profileShell"),
    loggedOutCard: document.getElementById("loggedOutCard"),
    avatarInitials: document.getElementById("avatarInitials"),
    displayName: document.getElementById("displayName"),
    displayEmail: document.getElementById("displayEmail"),
    editToggleBtn: document.getElementById("editToggleBtn"),
    infoHeading: document.getElementById("infoHeading"),
    infoSub: document.getElementById("infoSub"),
    viewMode: document.getElementById("viewMode"),
    editForm: document.getElementById("editForm"),
    viewName: document.getElementById("viewName"),
    viewEmail: document.getElementById("viewEmail"),
    viewPhone: document.getElementById("viewPhone"),
    viewSince: document.getElementById("viewSince"),
    viewCountry: document.getElementById("viewCountry"),
    viewLanguage: document.getElementById("viewLanguage"),
    viewDelivery: document.getElementById("viewDelivery"),
    inputName: document.getElementById("inputName"),
    inputEmail: document.getElementById("inputEmail"),
    inputPhone: document.getElementById("inputPhone"),
    inputCountry: document.getElementById("inputCountry"),
    inputLanguage: document.getElementById("inputLanguage"),
    inputDelivery: document.getElementById("inputDelivery"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),
    setEmailNotif: document.getElementById("setEmailNotif"),
    setReminders: document.getElementById("setReminders"),
    setTwoFactor: document.getElementById("setTwoFactor"),
    setHistory: document.getElementById("setHistory"),
    changePwdBtn: document.getElementById("changePwdBtn"),
    settingsLogoutBtn: document.getElementById("settingsLogoutBtn"),
    signInBackBtn: document.getElementById("signInBackBtn"),
    pwdModal: document.getElementById("pwdModal"),
    pwdForm: document.getElementById("pwdForm"),
    curPwd: document.getElementById("curPwd"),
    newPwd: document.getElementById("newPwd"),
    confirmPwd: document.getElementById("confirmPwd"),
    closePwdBtn: document.getElementById("closePwdBtn"),
    cancelPwdBtn: document.getElementById("cancelPwdBtn"),
    logoutModal: document.getElementById("logoutModal"),
    closeLogoutBtn: document.getElementById("closeLogoutBtn"),
    cancelLogoutBtn: document.getElementById("cancelLogoutBtn"),
    confirmLogoutBtn: document.getElementById("confirmLogoutBtn"),
    toast: document.getElementById("toast")
  };

  let editing = false;
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_DATA,
        ...parsed,
        settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) }
      };
    } catch {
      return { ...DEFAULT_DATA, settings: { ...DEFAULT_DATA.settings } };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  function getInitials(name) {
    const parts = String(name || "U").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderProfile() {
    els.profileShell.hidden = state.loggedOut;
    els.loggedOutCard.hidden = !state.loggedOut;
    els.headerActions.hidden = state.loggedOut;

    els.avatarInitials.textContent = getInitials(state.name);
    els.displayName.textContent = state.name;
    els.displayEmail.textContent = state.email;

    els.viewName.textContent = state.name;
    els.viewEmail.textContent = state.email;
    els.viewPhone.textContent = state.phone || "Not provided";
    els.viewSince.textContent = state.memberSince;
    els.viewCountry.textContent = state.country;
    els.viewLanguage.textContent = state.language;
    els.viewDelivery.textContent = state.delivery;

    els.setEmailNotif.checked = state.settings.emailNotif;
    els.setReminders.checked = state.settings.reminders;
    els.setTwoFactor.checked = state.settings.twoFactor;
    els.setHistory.checked = state.settings.history;

    els.viewMode.hidden = editing;
    els.editForm.hidden = !editing;
    els.editToggleBtn.textContent = editing ? "View Profile" : "Edit Profile";
    els.infoHeading.textContent = editing ? "Edit Profile Details" : "Account Information & Preferences";
    els.infoSub.textContent = editing
      ? "Update your details below and click Save Changes."
      : "Your saved contact details and default translation preferences.";
  }

  function openEditMode() {
    editing = true;
    els.inputName.value = state.name;
    els.inputEmail.value = state.email;
    els.inputPhone.value = state.phone;
    els.inputCountry.value = state.country;
    els.inputLanguage.value = state.language;
    els.inputDelivery.value = state.delivery;
    renderProfile();
    els.inputName.focus();
  }

  function closeEditMode() {
    editing = false;
    renderProfile();
  }

  function bindEvents() {
    els.editToggleBtn.addEventListener("click", () => {
      if (editing) closeEditMode();
      else openEditMode();
    });

    els.headerEditBtn.addEventListener("click", () => {
      openEditMode();
      els.editForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    els.cancelEditBtn.addEventListener("click", closeEditMode);

    els.editForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.name = els.inputName.value.trim() || state.name;
      state.email = els.inputEmail.value.trim() || state.email;
      state.phone = els.inputPhone.value.trim();
      state.country = els.inputCountry.value;
      state.language = els.inputLanguage.value;
      state.delivery = els.inputDelivery.value;
      saveState();
      editing = false;
      renderProfile();
      showToast("Profile details saved.");
    });

    const settingsMap = [
      [els.setEmailNotif, "emailNotif", "Email notifications"],
      [els.setReminders, "reminders", "Checklist reminders"],
      [els.setTwoFactor, "twoFactor", "Two-factor security"],
      [els.setHistory, "history", "Application history"]
    ];

    settingsMap.forEach(([el, key, label]) => {
      el.addEventListener("change", () => {
        state.settings[key] = el.checked;
        saveState();
        showToast(`${label} ${el.checked ? "enabled" : "disabled"}.`);
      });
    });

    // Change Password modal
    els.changePwdBtn.addEventListener("click", () => {
      els.pwdForm.reset();
      els.pwdModal.hidden = false;
    });
    const closePwd = () => { els.pwdModal.hidden = true; };
    els.closePwdBtn.addEventListener("click", closePwd);
    els.cancelPwdBtn.addEventListener("click", closePwd);
    els.pwdModal.addEventListener("click", (e) => { if (e.target === els.pwdModal) closePwd(); });
    els.pwdForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (els.newPwd.value !== els.confirmPwd.value) {
        showToast("New passwords do not match.");
        return;
      }
      closePwd();
      showToast("Password updated successfully (demo).");
    });

    // Logout modal
    const openLogout = () => { els.logoutModal.hidden = false; };
    const closeLogout = () => { els.logoutModal.hidden = true; };
    els.headerLogoutBtn.addEventListener("click", openLogout);
    els.settingsLogoutBtn.addEventListener("click", openLogout);
    els.closeLogoutBtn.addEventListener("click", closeLogout);
    els.cancelLogoutBtn.addEventListener("click", closeLogout);
    els.logoutModal.addEventListener("click", (e) => { if (e.target === els.logoutModal) closeLogout(); });

    els.confirmLogoutBtn.addEventListener("click", () => {
      closeLogout();
      state.loggedOut = true;
      editing = false;
      saveState();
      renderProfile();
      showToast("You have been logged out.");
    });

    els.signInBackBtn.addEventListener("click", () => {
      state.loggedOut = false;
      saveState();
      renderProfile();
      showToast("Signed back in!");
    });
  }

  renderProfile();
  bindEvents();
})();
