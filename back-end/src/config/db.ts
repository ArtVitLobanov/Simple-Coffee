import mongoose from "mongoose";
import { envConfig } from "./env.js";
import { logger, toErrorMeta } from "./logger.js";

export function connectToDB() {
      mongoose
        .connect(envConfig.mongoUri)
        .then(() => {
            logger.info("Database connected", { component: "db"})
        })
        .catch((error) => {
            logger.error("Failed to connect to database", {
                component: "db",
                ...toErrorMeta(error),
            })
        })
    }