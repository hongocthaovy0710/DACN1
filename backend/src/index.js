import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import tripRoutes from "./routes/tripRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// App Routes
app.use("/api/trips", tripRoutes);
app.use("/api/admin", adminRoutes);

// Serve Admin UI (Built React Vite app)
const adminDistPath = path.resolve(__dirname, "../admin/dist");
app.use("/admin", express.static(adminDistPath));

app.get(["/admin", "/admin/*"], (req, res) => {
  res.sendFile(path.join(adminDistPath, "index.html"));
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("[Server Error]", err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 500 ? "Internal Server Error" : "Invalid request." });
});

app.listen(PORT, () => {
  console.log(`🚀 TripBuddy Server is running on port ${PORT}`);
  console.log(`👉 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🛡️ Admin Portal: http://localhost:${PORT}/admin`);
});
