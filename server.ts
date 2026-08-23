import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { APP_SCRIPT_CODE } from "./src/data/appScriptTemplate.js";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE_PATH = path.join(DATA_DIR, "village-db.json");
const DEFAULT_APPSCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXbtfz6eJbiGyWVv6mX_AuXdypADqX6aXO4Mo4DLiy-mz7-KY656As2gwLRF8mh0iz/exec";

function ensureDataDirExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readServerDb() {
  try {
    ensureDataDirExists();
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      if (!parsed.appScriptUrl) {
        parsed.appScriptUrl = DEFAULT_APPSCRIPT_URL;
      }
      return parsed;
    }
  } catch (err) {
    console.error("Error reading server database file:", err);
  }
  return { appScriptUrl: DEFAULT_APPSCRIPT_URL };
}

function writeServerDb(data: any) {
  try {
    ensureDataDirExists();
    const existing = readServerDb() || {};
    const merged = { ...existing, ...data, lastUpdated: new Date().toISOString() };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(merged, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing server database file:", err);
    return false;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API endpoints for Google Workspace Integration & Server Persistence
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Get shared village data from server
  app.get("/api/data/load", (req, res) => {
    try {
      const data = readServerDb();
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed to load database" });
    }
  });

  // Save shared village data to server
  app.post("/api/data/save", (req, res) => {
    try {
      const payload = req.body;
      const success = writeServerDb(payload);
      if (success) {
        res.json({ success: true, message: "Database server berhasil diperbarui" });
      } else {
        res.status(500).json({ success: false, error: "Gagal menulis file database server" });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Failed to save database" });
    }
  });

  // Save Apps Script URL specifically
  app.post("/api/data/save-appscript-url", (req, res) => {
    try {
      const { appScriptUrl } = req.body;
      if (appScriptUrl !== undefined) {
        writeServerDb({ appScriptUrl: String(appScriptUrl).trim() });
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message });
    }
  });

  app.get("/api/google/appscript-code", (req, res) => {
    res.json({
      success: true,
      code: APP_SCRIPT_CODE,
      instructions: [
        "1. Buka Google Spreadsheet baru di Drive.",
        "2. Masuk ke Ekstensi -> Apps Script.",
        "3. Salin & tempel kode ini lalu Simpan.",
        "4. Deploy sebagai Web App dengan Akses 'Anyone' (Siapa Saja).",
        "5. Salin URL Web App dan tempel di website ini untuk sync otomatis."
      ]
    });
  });

  // Proxy endpoint to upload images or sync data via Apps Script WebApp URL without browser CORS issues
  app.post("/api/google/appscript-proxy", async (req, res) => {
    try {
      const { webAppUrl, payload } = req.body;
      if (!webAppUrl || typeof webAppUrl !== "string") {
        return res.status(400).json({ success: false, error: "URL Apps Script WebApp belum diisi." });
      }

      const cleanUrl = webAppUrl.trim();

      // Check if user accidentally pasted editor or home URL
      if (cleanUrl.includes("/edit") || cleanUrl.includes("/home") || cleanUrl.includes("/projects/")) {
        return res.status(400).json({
          success: false,
          error: "URL yang dimasukkan adalah URL Editor Apps Script. Harap gunakan URL Web App yang berakhiran '/exec' dari menu Deploy -> New Deployment -> Web App."
        });
      }

      // Send POST payload to Google Apps Script endpoint
      // Google Apps Script executes doPost(e) on script.google.com and then issues a 302 redirect to script.googleusercontent.com
      let response = await fetch(cleanUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      });

      // If redirect was manual or status is 302, follow redirect using GET (googleusercontent echo only accepts GET)
      if (response.status === 302 || response.status === 301 || response.status === 307 || response.status === 308) {
        const redirectUrl = response.headers.get("location");
        if (redirectUrl) {
          response = await fetch(redirectUrl, { method: "GET" });
        }
      }

      let text = await response.text();

      if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
        if (text.includes("accounts.google.com") || text.includes("Service Login") || text.includes("Sign in") || text.includes("identifier")) {
          return res.status(400).json({
            success: false,
            error: "Web App membutuhkan Login Google. Harap pastikan saat Deploy di Apps Script, opsi 'Who has access' (Siapa yang memiliki akses) diubah menjadi 'Anyone' (Siapa saja)."
          });
        }

        // Try GET request as fallback for test/getAllData
        const action = payload?.action || "test";
        const getUrl = `${cleanUrl}${cleanUrl.includes("?") ? "&" : "?"}action=${encodeURIComponent(action)}`;
        const getRes = await fetch(getUrl);
        const getText = await getRes.text();

        if (!getText.trim().startsWith("<!DOCTYPE") && !getText.trim().startsWith("<html")) {
          try {
            const data = JSON.parse(getText);
            return res.json(data);
          } catch (e) {
            // ignore
          }
        }

        return res.status(400).json({
          success: false,
          error: "Google Apps Script mengembalikan halaman HTML. Pastikan URL berakhiran '/exec' dan sudah di-Deploy sebagai Aplikasi Web dengan Akses: Siapa Saja (Anyone)."
        });
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = { success: true, responseText: text };
      }

      res.json(data);
    } catch (err: any) {
      console.error("AppScript Proxy Error:", err);
      res.status(500).json({ success: false, error: err?.message || "Gagal menghubungi Google Apps Script" });
    }
  });

  // Vite middleware for dev mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Desa Tlogowatu running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
