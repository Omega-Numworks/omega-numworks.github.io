"use strict";

/*
 * Cookie consent banner + Google Analytics (Firebase Analytics, GA4).
 *
 * Analytics is the same setup as getomega.dev (measurement ID G-P9YFFF08LN),
 * but the scripts are only loaded after the visitor accepts cookies.
 * The choice is stored in localStorage and shared across the site's pages.
 */

const CONSENT_KEY = "omega-cookie-consent";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDVGEyNqgLCCerqbqGmUQ3mMxu8M4sYZvo",
  authDomain: "omega-numworks.firebaseapp.com",
  databaseURL: "https://omega-numworks.firebaseio.com",
  projectId: "omega-numworks",
  storageBucket: "omega-numworks.appspot.com",
  messagingSenderId: "172338146789",
  appId: "1:172338146789:web:3000e6cb87d21249c8530c",
  measurementId: "G-P9YFFF08LN"
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Failed to load " + src));
    document.body.appendChild(script);
  });
}

async function loadAnalytics() {
  // Same behavior as getomega.dev: no analytics on localhost.
  if (window.location.hostname === "localhost") {
    console.log("%c FIREBASE %c GA Disabled with localhost",
      "background-color: #F57C00; color: #ffffff;", "");
    return;
  }
  try {
    await loadScript("https://www.gstatic.com/firebasejs/7.16.1/firebase-app.js");
    await loadScript("https://www.gstatic.com/firebasejs/7.16.1/firebase-analytics.js");
    firebase.initializeApp(FIREBASE_CONFIG);
    firebase.analytics();
  } catch (e) {
    console.warn("Analytics could not be initialized:", e);
  }
}

function getConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch (e) {
    return "refused"; // Storage unavailable: don't track.
  }
}

function setConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch (e) {
    /* Ignore: the choice just won't persist. */
  }
}

function showCookiePopup() {
  const popup = document.createElement("div");
  popup.id = "cookie-popup";
  popup.setAttribute("role", "dialog");
  popup.setAttribute("aria-live", "polite");

  const text = document.createElement("p");
  text.textContent =
    "This website uses cookies to ensure you get the best experience on our website. ";
  const learnMore = document.createElement("a");
  learnMore.href = "/policy/";
  learnMore.textContent = "Learn more";
  text.appendChild(learnMore);
  popup.appendChild(text);

  const refuse = document.createElement("button");
  refuse.id = "cookie-refuse";
  refuse.textContent = "Refuse";
  refuse.addEventListener("click", () => {
    setConsent("refused");
    popup.remove();
  });

  const accept = document.createElement("button");
  accept.id = "cookie-accept";
  accept.textContent = "Accept";
  accept.addEventListener("click", () => {
    setConsent("accepted");
    popup.remove();
    loadAnalytics();
  });

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.appendChild(refuse);
  actions.appendChild(accept);
  popup.appendChild(actions);

  document.body.appendChild(popup);
}

if (getConsent() === "accepted") {
  loadAnalytics();
} else if (getConsent() === null) {
  showCookiePopup();
}
