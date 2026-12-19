import { DataModule } from "../data/data-module.js"
import { DatabaseSchemas } from "../data/database-schemas.js";
import { DTO } from "../data/dto-module.js";
import { logger, toErrorMeta } from "../config/logger.js";

// This "Model Module" holds logic
export class ModelModule {
    private static dto: DTO = new DTO

    static async getUserFromDB(username: string, password: string) : Promise<DataModule.UserData | null> {
        const userDocument = await DatabaseSchemas.User.findOne({
            name: username,
            password: password
        })

        const user = this.dto.userDTO(userDocument)

        if (!user) {
            return null
        } else { 
            return user
        }
    }

    static async createNewProduct(name: string, description: string,
        price: number, image: string
    ) {
        const productDoc = new DatabaseSchemas.Product({
            name: name,
            description: description,
            amount: 1,
            price: price,
            image: image 
        })
        
        await productDoc.save()
        logger.info("Saved new product to DB", { name, price});
    }

    static async deleteProductOnDB(productID: string): Promise<boolean> {
        const deletedDoc = await DatabaseSchemas.Product.findByIdAndDelete(productID)
        return !!deletedDoc
    }

    static async updateProduct(form: DataModule.ProductUpdateForm) {
        await DatabaseSchemas.Product.findByIdAndUpdate( form.productID,
            { 
                name: form.newName,
                description: form.newDescription,
                price: form.newPrice,
                image: form.newImage
            },
            { runValidators: true }
        );
        logger.info("Updated product in DB", { productID: form.productID})
    }

    static async userOrderToDB(products: DataModule.ProductData[], userId: string) : Promise<void> {
        const order: DataModule.OrderData = new DataModule.OrderData(products)
        await DatabaseSchemas.User.findByIdAndUpdate(
            userId,
            { $push: {
                orders: order
                }
            },
            { runValidators: true }
        );
        logger.info("Appended order to user in DB", { userId })
    }

    static async getUserProfile(userId: string): Promise<DataModule.UserProfileData | null> {
        try {
            const doc = await DatabaseSchemas.UserProfile.findById(userId);

            if (!doc) {
                return null;
            }

            const userProfile = new DataModule.UserProfileData(
                doc._id.toString(), 
                doc.name, 
                doc.role!
            );

            if (Array.isArray(doc.orders)) {
                for (let order of doc.orders) {
                    const mappedOrder = this.dto.orderDTO(order);
                    if (mappedOrder) {
                        userProfile.addOrder(mappedOrder);
                    }
                }
            }

            return userProfile;

        } catch (err) {
            logger.error("Error in getUserProfile", { userId, ...toErrorMeta(err)})
            return null;
        }
    }

    static async getProductsFromDB() : Promise<DataModule.ProductData[] | null> {
        const productsList = await DatabaseSchemas.Product.find()
        const products: DataModule.ProductData[] = []

        for (const productData of productsList){
            products.push(this.dto.productDTO(productData)!)
        }

        return products
    }

}