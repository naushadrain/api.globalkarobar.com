import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import slowDown from "express-slow-down";

export const configureMiddleware = (app: express.Application): void => {
  const environment = process.env.NODE_ENV || "development";

  // =========================================================
  // CORS
  // =========================================================
  const corsOptions = {
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };

  app.use(cors(corsOptions));

  // =========================================================
  // Security Headers
  // =========================================================
  app.use(
    helmet({
      frameguard: {
        action: "deny",
      },
      noSniff: true,
      hidePoweredBy: true,
      hsts: {
        maxAge: 7776000, // 90 days
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // =========================================================
  // Request Logger
  // =========================================================
  app.use(morgan(environment === "development" ? "dev" : "combined"));

  // =========================================================
  // Body Parser
  // =========================================================
  app.use(
    express.json({
      limit: "10mb",
    })
  );

  app.use(
    express.urlencoded({
      extended: true,
      limit: "100mb",
    })
  );

  // =========================================================
  // Global Rate Limiter (Broad protection)
  // =========================================================
    const globalLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 1500,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: {
        success: false,
        message: "Too many requests from this IP. Please try again later.",
      },
      handler: (_req, res) => {
        res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later.",
        });
      },
    });
    app.use(globalLimiter);


  // =========================================================
  // Speed Limiter (Delays repeated requests instead of blocking)
  // Applies before per-route limiters so attackers feel the slowdown
  // =========================================================
    // const speedLimiter = slowDown({
    //   windowMs: 15 * 60 * 1000,
    //   delayAfter: 20,
    //   delayMs: (hits) => hits * 500,
    //   maxDelayMs: 20 * 1000,
    // });
    // app.use(speedLimiter);


  // =========================================================
  // Per-Route / Per-Endpoint Brute-Force Limiter
  // Keyed by IP + HTTP method + path → prevents hammering a single endpoint
  // =========================================================

const endpointLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    // ✅ Normalize IPv6 to /56 subnet to prevent bypass
    const normalizedIp = ip === "unknown" ? ip : ipKeyGenerator(ip);
    return `${normalizedIp}:${req.method}:${req.baseUrl}${req.path}`;
  },

  message: {
    success: false,
    message: "Too many requests to this endpoint. Please wait before trying again.",
  },
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests to this endpoint. Please wait before trying again.",
    });
  },
});
app.use(endpointLimiter);

  // =========================================================
  // Strict Auth Brute-Force Limiter
  // Only apply to sensitive endpoints (login, register, OTP, password reset)
  // =========================================================

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const normalizedIp = ip === "unknown" ? ip : ipKeyGenerator(ip);
    const identifier = (
      req.body?.email ||
      req.body?.username ||
      req.body?.phone ||
      (req.query?.email as string) ||
      ""
    ).toLowerCase();
    return `${normalizedIp}:${identifier}`;
  },

  message: {
    success: false,
    message: "Too many login attempts. Try again after 15 minutes.",
  },
});

const forgetPasswordEndpointLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const normalizedIp = ip === "unknown" ? ip : ipKeyGenerator(ip);
    const identifier = (
      req.body?.email ||
      req.body?.username ||
      req.body?.contact ||
      (req.query?.email as string) ||
      ""
    ).toLowerCase();
    return `${normalizedIp}:${identifier}`;
  },

  message: {
    success: false,
    message: "Too many attempts. Try again after 15 minutes.",
  },
});


const userEndpointLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const normalizedIp = ip === "unknown" ? ip : ipKeyGenerator(ip);
    return `${normalizedIp}:${req.method}:${req.baseUrl}${req.path}`;
  },

  message: {
    success: false,
    message: "Too many attempts. Try again after 5 minutes.",
  },
});

  // Apply the strict limiter to sensitive auth routes only
app.use("/api/v1/en/login", loginLimiter);
app.use("/api/v1/en/signup", userEndpointLimiter);
app.use("/api/v1/en/forgot-password", forgetPasswordEndpointLimiter);
};