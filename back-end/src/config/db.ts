import mongoose from "mongoose";
import { ViewModule } from "../modules/view-module.js";
import { envConfig } from "./env.js";

export function connectToDB() {
      mongoose
        .connect(envConfig.mongoUri)
        .then(() => ViewModule.logEvent("UTILITY database connected"))
        .catch((error) => ViewModule.logError("UTILITY failed to connect to database"))
    }