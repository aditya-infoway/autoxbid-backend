import express, {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";

import cors from "cors";
import path from "path";
import helmet from "helmet";

import compression from "compression";
import rateLimit from "express-rate-limit";

import dotenv from "dotenv";

import db from "./app/models";
import routes from "./app/routes";

dotenv.config();

const app = express();

// ======================================
// SECURITY
// ======================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

// ======================================
// CORS
// ======================================

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true,

    credentials: true,
  }),
);

// ======================================
// LOGGER
// ======================================


// ======================================
// COMPRESSION
// ======================================

app.use(compression());

// ======================================
// BODY PARSER
// ======================================

app.use(express.json({ limit: "20mb" }));

app.use(
  express.urlencoded({
    limit: "20mb",
    extended: true,
  }),
);

// ======================================
// RATE LIMITER
// ======================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
});

app.use("/api", limiter);

// ======================================
// STATIC FILES
// ======================================

app.use(
  "/Uploadimages",
  express.static(path.join(process.cwd(), "Uploadimages")),
);

// ======================================
// HOME ROUTE
// ======================================

app.get("/", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Welcome to AutoBid Backend.",
  });
});

// ======================================
// HEALTH CHECK
// ======================================

app.get("/health", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Server is healthy.",
  });
});

// ======================================
// ROUTES
// ======================================

routes(app);

// ======================================
// ERROR HANDLER
// ======================================

const errorHandler: ErrorRequestHandler = (
  err: Error & { status?: number },
  req,
  res,
  next,
) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};

app.use(errorHandler);

// ======================================
// SERVER START
// ======================================

const PORT = Number(process.env.PORT) || 8010;

const startServer = async (): Promise<void> => {
  try {
    await db.sequelize.authenticate();

    console.log("Database connected successfully.");

    await db.sequelize.sync({ alter: true });

    console.log("Synced db.");
    // console.log("Registered models:", Object.keys(db));

    app.listen(PORT, () => {
      console.log(`⚡ Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
