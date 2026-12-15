import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";

import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

const app = express();
// dotenv.config({ path: "./.env" });

// New changes
// 1. Trust proxy so Express/rate-limiter reads the real user IP behind Traefik/Nginx/ALB
app.set("trust proxy", 1);

// 2. Add standard HTTP security headers
app.use(helmet());

// 3. Basic rate limiter (protects API from brute-force/DoS)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // max 100 requests per IP per window
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

// 4. Health check endpoint for Kubernetes probes & AWS ALB
app.get("/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "ok" : "degraded",
    db: dbReady ? "connected" : "disconnected",
  });
});

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));

app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use(express.static("public"));

app.use(cookieParser());
app.use(fileUpload());

// routes import
import authRouter from "./routes/auth.routes.js";
import listingRouter from "./routes/listing.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import vendorRouter from "./routes/vendor.routes.js";
import paymentRouter from "./routes/payment.routes.js";

//router declaratioon

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/listing", listingRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use("/api/v1/vendors", vendorRouter);
app.use("/api/v1/payments", paymentRouter);

export { app };
