
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const app = express();
const port = process.env.PORT || 3000;


const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://rest-api:3001";
const TASK_SERVICE_URL = process.env.TASK_SERVICE_URL || "http://graphql-api:4000";

let PUBLIC_KEY = null;

async function fetchPublicKey() {
  try {
    const res = await axios.get(`${USER_SERVICE_URL}/auth/public-key`);
    PUBLIC_KEY = res.data;
    console.log("[Gateway] ✅ Public key fetched from User Service");
  } catch (err) {
    console.error("[Gateway] ❌ Failed to fetch public key:", err.message);
  }
}


fetchPublicKey();
setInterval(fetchPublicKey, 10 * 1000);

function jwtGuard(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid token" });
  }

  const token = auth.split(" ")[1];
  if (!PUBLIC_KEY) {
    return res.status(503).json({ error: "Public key not loaded yet" });
  }

  try {
    const payload = jwt.verify(token, PUBLIC_KEY, { algorithms: ["RS256"] });
    req.user = payload;

    req.headers["x-user-id"] = payload.sub;
    req.headers["x-user"] = JSON.stringify(payload);
    next();
  } catch (err) {
    console.error("[Gateway] JWT verification failed:", err.message);
    return res.status(401).json({ error: "Invalid token" });
  }
}


const cors = require("cors");

app.use(cors({
  origin: ["http://localhost:3002"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

app.use(
  "/api/auth",
  createProxyMiddleware({
    target: USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/auth": "/auth" },
  })
);


app.use(
  "/api/users",
  createProxyMiddleware({
    target: USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/users": "/users" },
    onProxyReq: (proxyReq, req, res) => {

      const isProtected = !(
        req.method === "POST" && req.originalUrl === "/api/users"
      );

      if (isProtected) {
        const auth = req.headers.authorization;
        if (!auth || !auth.startsWith("Bearer ")) {
          res.writeHead(401, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Missing or invalid token" }));
          return;
        }

        try {
          const token = auth.split(" ")[1];
          const payload = jwt.verify(token, PUBLIC_KEY, { algorithms: ["RS256"] });
          req.user = payload;
          proxyReq.setHeader("x-user-id", payload.sub);
          proxyReq.setHeader("x-user", JSON.stringify(payload));
        } catch (err) {
          res.writeHead(401, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Invalid token" }));
          return;
        }
      }
    },
  })
);

app.use(
  "/graphql",
  jwtGuard,
  createProxyMiddleware({
    target: TASK_SERVICE_URL,
    changeOrigin: true,
  })
);

app.get("/", (req, res) => res.send("API Gateway running"));

app.listen(port, () => {
  console.log(`[Gateway] 🚀 Running on port ${port}`);
});
