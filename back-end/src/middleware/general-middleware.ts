import type { Request, Response, NextFunction} from "express"
import { logger } from "../config/logger.js"


export namespace GeneralMiddleware {
    export function notFound(req: Request, res: Response) {
      logger.warn("Route not found", {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
      });

      res.status(404).json({error: `Not found : ${req.originalUrl}`})
    }

    export function errorHandler(error: Error, req: Request, res: Response, _next: NextFunction) {
        const statusCode = req.statusCode !== 200 ? res.statusCode : 500;

        logger.error("Unhandled Express error", {
            statusCode,
            message: error.message,
            stacl: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });

        res.status(statusCode).json({error: error.message})
    }
}