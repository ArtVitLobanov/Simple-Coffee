import type {Request, Response, NextFunction} from "express"
import { logger } from "../config/logger.js"

export namespace LoggingMiddleware{

    export function incomingHttpRequest(req: Request, res: Response, next: NextFunction){
        logger.info("Incoming HTTP request", {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        
        return next();
    }
}