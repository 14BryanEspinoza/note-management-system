const API_URL = process.env.LIGHTHOUSE_API_URL || "http://127.0.0.1:5055/api";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const TOKEN_KEY = "note-management.auth.token";
const USER_KEY = "note-management.auth.user";
const PUBLIC_PATHS = new Set(["/", "/login", "/contacto"]);

let cachedCredentials = null;

async function getCredentials() {
  if (cachedCredentials) return cachedCredentials;

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      usuario: ADMIN_USER,
      password: ADMIN_PASSWORD,
    }),
  });
  if (!response.ok) {
    throw new Error(
      `Lighthouse authentication failed with HTTP ${response.status}`,
    );
  }
  const data = await response.json();
  if (!data.token || !data.usuario) {
    throw new Error(
      "Lighthouse authentication response is missing session data",
    );
  }
  cachedCredentials = { token: data.token, usuario: data.usuario };
  return cachedCredentials;
}

/**
 * Runs before Lighthouse audits each URL. Protected pages receive a valid
 * session through the same localStorage keys the app uses, and public pages
 * are audited in the unauthenticated state.
 * @param {import("puppeteer").Browser} browser
 * @param {{ url: string }} context
 */
module.exports = async (browser, context) => {
  const targetUrl = new URL(context.url);
  const isPublic = PUBLIC_PATHS.has(targetUrl.pathname);
  const page = await browser.newPage();

  try {
    // Use a lightweight same-origin document so preparing auth does not warm
    // the application asset cache (Lighthouse measures a fresh page load).
    await page.goto(`${targetUrl.origin}/robots.txt`, {
      waitUntil: "domcontentloaded",
    });

    if (isPublic) {
      await page.evaluate(
        ({ tokenKey, userKey }) => {
          window.localStorage.removeItem(tokenKey);
          window.localStorage.removeItem(userKey);
          window.localStorage.setItem("note-management.theme", "light");
        },
        { tokenKey: TOKEN_KEY, userKey: USER_KEY },
      );
    } else {
      const credentials = await getCredentials();
      await page.evaluate(
        ({ tokenKey, userKey, token, usuario }) => {
          window.localStorage.setItem(tokenKey, token);
          window.localStorage.setItem(userKey, JSON.stringify(usuario));
          window.localStorage.setItem("note-management.theme", "light");
        },
        {
          tokenKey: TOKEN_KEY,
          userKey: USER_KEY,
          token: credentials.token,
          usuario: credentials.usuario,
        },
      );
    }

    const client = await page.createCDPSession();
    await client.send("Network.enable");
    await client.send("Network.clearBrowserCache");
  } finally {
    await page.close();
  }
};
