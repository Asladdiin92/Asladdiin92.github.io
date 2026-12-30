/* ==========================================================================
   links.js — Single place to edit your social links, projects, and APK repos
   --------------------------------------------------------------------------
   Only verified URLs from GitHub (Asladdiin92/Asladdiin92) and portfolio
   records are active below. Uncomment optional slots once you paste your
   exact verified URLs.
   ========================================================================== */

window.HUB_CONFIG = {
  hubUrl: "https://asladdiin92.github.io/",
  portfolioUrl: "https://www.asladin.me/",

  // Dynamic APK release endpoints (fetched via GitHub REST API + cached in sessionStorage)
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

  // Featured public repositories shown on the hub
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

  // Verified social & contact links
  socials: [
    {
      label: "GitHub",
      handle: "Asladdiin92",
      url: "https://github.com/Asladdiin92",
      icon: "github"
    },
    {
      label: "LinkedIn",
      handle: "in/asladin",
      url: "https://www.linkedin.com/in/asladin",
      icon: "linkedin"
    },
    {
      label: "X (Twitter)",
      handle: "@asladin15",
      url: "https://x.com/asladin15",
      icon: "x"
    },
    {
      label: "TikTok",
      handle: "@asladdiinabduqaadir",
      url: "https://www.tiktok.com/@asladdiinabduqaadir",
      icon: "tiktok"
    },
    {
      // NOTE: From portfolio-main.zip Contact.tsx/SocialLink.ts.
      // Your GitHub social_accounts currently points to a share post URL
      // (https://web.facebook.com/share/p/1D5MaiDJFF/) — verify this profile link.
      label: "Facebook",
      handle: "facebook.com/asladdiin",
      url: "https://facebook.com/asladdiin",
      icon: "facebook"
    },
    {
      label: "Email",
      handle: "asladdiinabduqaadir@gmail.com",
      url: "mailto:asladdiinabduqaadir@gmail.com",
      icon: "mail",
      internal: true
    }

    // ── Optional slots (uncomment after adding your exact verified URL) ──
    // {
    //   label: "YouTube",
    //   handle: "@YOUR_HANDLE",
    //   url: "https://www.youtube.com/@YOUR_HANDLE",
    //   icon: "youtube"
    // },
    // {
    //   label: "Telegram",
    //   handle: "@YOUR_HANDLE",
    //   url: "https://t.me/YOUR_HANDLE",
    //   icon: "telegram"
    // },
    // {
    //   label: "Phone",
    //   handle: "+251 992 947 709",
    //   url: "tel:+251992947709",
    //   icon: "phone",
    //   internal: true
    // }
  ]
};
