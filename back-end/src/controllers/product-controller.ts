import type { Request, Response } from "express"
import { ModelModule } from "../modules/model-module.js"
import { DataModule } from "../data/data-module.js"
import { logger, toErrorMeta } from "../config/logger.js"


export class ProductController {

    static async getProducts(req: Request, res: Response) {
        logger.info("Fetching products list", {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });

        try {
            let productsList: DataModule.ProductData[] | null = await ModelModule.getProductsFromDB()
            
            if (!productsList){
                logger.error("Products list returned null from database", {
                    method: req.method,
                    url: req.originalUrl
                });
                return res.status(500).json({error: 'Internal server error.'})
            }

            return res.status(200).json(productsList)

        } catch (error) {
            logger.error("Failed to fetch products from DB", {
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });
            return res.status(500).json({error: "Server error"})
        }
        
    }

    static async postCreateProduct(req: Request, res: Response) {
        try {
            let {name, description, price, image} = req.body

            if (!name || !description || price === undefined) {
            return res.status(400).json({ error: "Name, description, and price are required." });
            }

            if (typeof price !== "number" || price < 0) {
            return res.status(400).json({ error: "Price must be a positive number." });
            }

            await ModelModule.createNewProduct(name, description,
                price, image
            )

            logger.info("Product created", {
                name,
                price,
                ip: req.ip,
            });

            return res.status(200).json({message: "Product created"})
        } catch (error) {
            logger.error("Failed to create product in DB", {
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });

            return res.status(500).json({error: "Server error"})
        }
    }

    static async postDeleteProduct(req: Request, res: Response) {
        try {
            let {productID} = req.body
            const deleted = await ModelModule.deleteProductOnDB(productID);

            if (!deleted) {
                logger.warn("Product deletion failed in DB", {
                    productID,
                    method: req.method,
                    url: req.originalUrl
                });

                return res.status(500).json({ error: "Server error" });
            }

            logger.info("Product deleted", {
                productID,
                ip: req.ip,
            });

            return res.status(200).json({ message: "Product deleted" });

        } catch (error) {
            logger.error("Error while deleting product", {
                productID: req.body?.productID,
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error),
            });

            return res.status(500).json({error: "Server error"})
        }
    }

    static async postMakeTransaction(req: Request, res: Response) {
      try {
            let {products} = req.body
            await ModelModule.userOrderToDB(products, req.session.userId!)

            logger.info("Transaction completed", {
                userId: req.session.userId,
                ip: req.ip
            })

            return res.status(200).json({message: "Transaction successful"})

      } catch (error) {
            logger.error("Transaction failed", {
                userId: req.session.userId,
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });

            return res.status(500).json({error: "Server error"})
      }
      
    }

    static async postUpdateProduct(req: Request, res: Response) {
      try {
        const {productID, newName, newDescription, newPrice, newImage} = req.body

        if (!productID || !newName || !newDescription || !newPrice || !newImage) {
          return res
            .status(400)
            .json({error: "Some of the passed parameters are incorrect"})
        }

        if (typeof newPrice !== 'number' || newPrice < 0) {
          return res
            .status(400)
            .json({error: "Price must be positive"})
        }

        if (newName.length <= 0) {
          return res
            .status(400)
            .json({error: "Name of product must not be empty"})
        }

        if (newDescription.length <= 0) {
          return res
            .status(400)
            .json({error: "Description of product must not be empty"})
        }

        const updateForm = new DataModule.ProductUpdateForm(
            productID,
            newName, 
            newDescription, 
            newPrice, 
            newImage
        )

        await ModelModule.updateProduct(updateForm)

        logger.info("Product updated", {
            productID,
            ip: req.ip
        });

        return res.status(200).json({message: "Product updated"})

      } catch (error) {
            logger.error("Failed to update product in DB", {
                productID: req.body?.productID,
                method: req.method,
                url: req.originalUrl,
                ...toErrorMeta(error)
            });
        
            return res.status(500).json({error: "Server error"})
      }
      
    }
}

