import "../utils/nodeCompat";
import express, { ErrorRequestHandler, Request, Response } from "express";
import http from "http";
import "dotenv/config";
import Logger from "../utils/logUtils";
import { connectDB } from "../database/mongoose";
import configureRoutes from "../config/routes";
import { configureMiddleware } from "../api/middleware/middleware";
import { adminSeeder } from "../api/utilities/seeder";
import swaggerRoutes from "../api/routes/swagger.routes";
import {connectRedis} from "../config/redis"
import fileProxy from "../api/utilities/fileProxy";
const app = express();
app.use(express.static("public"));
// Image proxy for the private Wasabi bucket. Mounted before the global
// middleware so it skips rate limits and helmet's same-origin CORP header.
app.use("/api/v1/en/files", fileProxy);
app.use(express.json({ limit: '100mb' }));
const PORT = process.env.PORT || 8080;
const server = http.createServer(app);
configureMiddleware(app);
configureRoutes(app);

const API_PREFIX = "/api/v1/en";
app.use(`${API_PREFIX}`, swaggerRoutes);

// Health check (documented in Swagger)
/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Server is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *                 message:
 *                   type: string
 *                   example: Server is running
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 */
app.get(`${API_PREFIX}/health`, (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Ecommerece Server  is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// ------------------- 404 Handler -----------------
app.use("*", (req: Request, res: Response) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
    path: req.originalUrl,
  });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  Logger.error("Unhandled Error:", err);
  res.status(err.status ?? 500).json({
    status: "error",
    message: err.message ?? "Internal server error",
  });
};
app.use(errorHandler);


connectDB().then(async() => {
  await adminSeeder();
  await connectRedis();
  server.listen(PORT, () => Logger.info(`Server running on port ${PORT} 🚀`));
});
