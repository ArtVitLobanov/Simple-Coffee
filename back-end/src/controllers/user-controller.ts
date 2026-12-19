import type { Request, Response } from "express";
import { ModelModule } from "../modules/model-module.js";
import { DataModule } from "../data/data-module.js";
import { logger, toErrorMeta } from "../config/logger.js";

export class UserController {
    static async getUserProfile(req: Request, res: Response) {
            logger.info("Fetching user profile", {
                userId: req.session.userId,
                method: req.method,
                url: req.originalUrl,
                ip: req.ip
            });
    
          try {
            const userProfile: DataModule.UserProfileData | null = await ModelModule.getUserProfile(req.session.userId!)
            
            if (!userProfile) {
                logger.error("User profile returned null from database", {
                    userId: req.session.userId,
                    method: req.method,
                    url: req.originalUrl
                })
                return res.status(500).json({error: 'Server error'})
            }
            
            res.status(200).json(userProfile)
          } catch (error) {
                logger.error("Failed to fetch user profile", {
                    userId: req.session.userId,
                    method: req.method,
                    url: req.originalUrl,
                    ...toErrorMeta(error)
                })
                return res.status(500).send({error: "Server error"})
          }
              
        }
}


