
import "./config/env.js";
import express, { type Express} from 'express';
import cors from "cors"
import session from "express-session"

import productsRoutes from "./routes/product-routes.js"
import authRoutes from "./routes/auth-routes.js"
import userRoutes from "./routes/user-routes.js"

import { connectToDB } from './config/db.js';
import { GeneralMiddleware } from './middleware/general-middleware.js';
import { LoggingMiddleware } from "./middleware/logging-middleware.js";
import { envConfig } from "./config/env.js";

import { logger } from "./config/logger.js";
import mongoose from "mongoose";

// Expanding session
declare module 'express-session'{
    interface SessionData {
        userId? : string;
        userName? : string;
        userRole? : string;
    }
}

const app: Express = express();

connectToDB()

if (envConfig.cookieSecure) {
    app.set("trust proxy", 1);
}

app.use(cors({
    origin: envConfig.corsOrigin,
    credentials: true
}));

app.use(express.json({limit: '16mb'}));
app.use(express.urlencoded({extended: true}));
app.use(session({
    secret: envConfig.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: envConfig.cookieSecure,
        sameSite: envConfig.cookieSecure ? "none" : "lax",
        maxAge: envConfig.sessionMaxAge,
    }
}))

app.use(LoggingMiddleware.incomingHttpRequest)

app.get("/", (req, res) => {
  res.status(200).json({ status: "ok", service: "Simple-Coffee API" });
});

app.get("/health", (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    if (!dbConnected) {
        return res.status(503).json({ status: "degraded", db: "disconnected"});
    }
    return res.status(200).json({ status: "ok", db: "connected"});
});

// routes for products
app.use("/api/products", productsRoutes)

// routes for authorization
app.use("/api/auth", authRoutes)

// routes for user information
app.use("/api/users", userRoutes)

app.use(GeneralMiddleware.notFound)
app.use(GeneralMiddleware.errorHandler)

app.listen(envConfig.port, () => {
    logger.info("Server started", {
        port: envConfig.port,
        url: `http://localhost:${envConfig.port}`
    })
});



