import type {Request, Response, NextFunction} from "express"
import { logger } from "../config/logger.js";

export namespace AuthMiddleware{

    export function authRequired(req: Request, res: Response, next: NextFunction) {
        if (req.session.userName && req.session.userId) {
            return next()
        }

        logger.warn("Unauthorized access attempt: authentication required", {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        })

        res.status(400).json({error: 'Please, log in first'});
    }

    export function adminRequired(req: Request, res: Response, next: NextFunction) {
        if (req.session.userRole == "admin") {
            return next()
        }

        logger.warn("Forbidden access attempt: admin privileges required", {
            userId: req.session.userId,
            role: req.session.userRole,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        })

        res.status(400).json({message: 'Admin privilages required'})
    }

    
}

