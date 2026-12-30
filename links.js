/* ==========================================================================
   links.js — Single place to edit your social links, projects, APK repos,
   and optional cookieless analytics (Umami Cloud / GoatCounter).
   ========================================================================== */

window.HUB_CONFIG = {
  hubUrl: "https://asladdiin92.github.io/",
  portfolioUrl: "https://www.asladin.me/",
  suuqakooPortalUrl: "https://suuqakoo.asladin.me/",

  // Optional cookieless analytics (inactive by default — zero requests when empty).
  // Fill in either Umami Cloud OR GoatCounter to activate click tracking.
  analytics: {
    umami: {
      websiteId: "", // e.g. "12345678-abcd-efgh-ijkl-1234567890ab"
      scriptUrl: "https://cloud.umami.is/script.js"
    },
    goatcounter: {
      endpoint: "" // e.g. "https://asladin.goatcounter.com/count"
    }
  },

  apks: {
    suuqakoo: {
      apiUrl: "https://api.github.com/repos/Asladdiin92/suuqakoo-releases/releases/latest",
      fallbackReleasesUrl: "https://github.com/Asladdiin92/suuqakoo-releases/releases/latest",
      officialPageUrl: "https://suuqakoo.asladin.me/"
    },
    portfolio: {
      apiUrl: "https://api.github.com/repos/Asladdiin92/portfolio/releases/latest",
      fallbackReleasesUrl: "https://github.com/Asladdiin92/portfolio/releases"
    }
  },

  projects: [
    {
      title: "Ethio IT ExitPrep",
      description: "Offline-first Flutter exit-exam study client for Ethiopian B.Sc. IT students.",
      stack: "Dart · Flutter · Drift",
      url: "https://github.com/Asladdiin92/ethio_it_exitprep",
      icon: "book"
    },
    {
      title: "CipherRelay",
      description: "Zero-dependency multi-device E2E encrypted messenger with SSE live push.",
      stack: "RSA-2048 · AES-256-GCM · Node.js",
      url: "https://github.com/Asladdiin92/cipher-relay",
      icon: "shield"
    },
    {
      title: "Suuqa-Koo Releases",
      description: "Official public Android APK releases, changelogs, and app screenshots.",
      stack: "Android · Offline Ledger · APK",
      url: "https://github.com/Asladdiin92/suuqakoo-releases",
      icon: "download",
      accent: "emerald"
    }
  ],

  socials: [
    { label: "GitHub", handle: "Asladdiin92", url: "https://github.com/Asladdiin92", icon: "github" },
    { label: "LinkedIn", handle: "in/asladin", url: "https://www.linkedin.com/in/asladin", icon: "linkedin" },
    { label: "X (Twitter)", handle: "@asladin15", url: "https://x.com/asladin15", icon: "x" },
    { label: "TikTok", handle: "@asladdiinabduqaadir", url: "https://www.tiktok.com/@asladdiinabduqaadir", icon: "tiktok" },
    { label: "Facebook", handle: "facebook.com/asladdiin", url: "https://facebook.com/asladdiin", icon: "facebook" },
    { label: "Email", handle: "asladdiinabduqaadir@gmail.com", url: "mailto:asladdiinabduqaadir@gmail.com", icon: "mail", internal: true }
    // Optional slots (uncomment after adding your exact verified URL):
    // { label: "YouTube", handle: "@YOUR_HANDLE", url: "https://www.youtube.com/@YOUR_HANDLE", icon: "youtube" },
    // { label: "Telegram", handle: "@YOUR_HANDLE", url: "https://t.me/YOUR_HANDLE", icon: "telegram" }
  ]
};
