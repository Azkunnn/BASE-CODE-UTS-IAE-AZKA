// routes/auth.js
const express = require("express");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

// Load RSA keys
const PRIVATE_KEY = fs.readFileSync(path.join(__dirname, "..", "keys", "private.pem"), "utf8");
const PUBLIC_KEY = fs.readFileSync(path.join(__dirname, "..", "keys", "public.pem"), "utf8");

// Dummy user database
const users = [
  { id: "1", email: "azka@gmail.com", password: "12345", role: "admin", team: "GraphQL Team" },
  { id: "2", email: "azkun@gmail.com", password: "56789", role: "member", team: "Development Team" },
];

// POST /auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    team: user.team,
  };

  const token = jwt.sign(payload, PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: "2h",
  });

  res.json({ token });
});

// GET /auth/public-key
router.get("/public-key", (req, res) => {
  res.type("text/plain").send(PUBLIC_KEY);
});

module.exports = router;
