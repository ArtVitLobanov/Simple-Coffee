import type { Request, Response } from "express"
import { ModelModule } from "../modules/model-module.js"
import { DataModule } from "../data/data-module.js"
import { logger, toErrorMeta } from "../config/logger.js"

export class AuthController {

    // GET
    static async getIsAdmin(req: Request, res: Response) {
          logger.info("Checking admin status", {
            userId: req.session.userId,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip
          });

          try{
            if (req.session.userRole == "admin") {
              return res.status(200).json({isAdmin: true})
            } else {
              return res.status(400).json({isAdmin: false})
            }
          }

          catch (error) {
            logger.error("Failed to check admin status", {
                userID: req.session.userId,
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });

            return res.status(500).send({error: "Server error"})
          }  
        }

    // POST
    static async postAuthClient(req: Request, res: Response) {
        logger.info("Client authorization attempt", {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip
        });

        try {
          const {name, password} = req.body;
          const user: DataModule.UserData | null = await ModelModule.getUserFromDB(name, password)
          
          if (!user || user.password !== password) {
              logger.warn("Invalid authorization attempt", {
                username: name,
                method: req.method,
                url: req.originalUrl,
                ip: req.ip
              })

              return res.status(400).json({error: 'Invalid username/password.'})
          }

          req.session.userId = user._id;
          req.session.userName = user.name;
          req.session.userRole = user.role;

          logger.info("Saving user session", {
            userId: user._id,
            role: user.role,
            ip: req.ip,
          });

          req.session.save((err) => {
            if (err) {
                logger.error("Failed to save user session", {
                    userId: user._id,
                    method: req.method,
                    url: req.originalUrl,
                    ...toErrorMeta(err)
                });

                return res.status(500).send({error: "Server error"})  
            }

            logger.info("Client authorized and session saved", {
                userId: user._id,
                ip: req.ip
            })
            return res.status(200).json({message: 'Login successful.'})
        })
        } catch (error) {
            logger.error("Error during client authorization", {
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });

            return res.status(500).send({error: "Server error"})
        }
        
    }

}