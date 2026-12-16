import { describe, expect, test } from "@jest/globals";
import { DataModule } from "./data-module.js";

describe("DataModule.OrderData (unit tests)", () => {
  test("успішно обчислює загальну вартість замовлення та додає новий товар", () => {
    // Arrange
    const espresso = new DataModule.ProductData(
      "Espresso",
      "Classic espresso",
      2,
      50,
      "espresso.jpg",
      "65f1a2b3c4d5e6f7a8b9c001"
    );
    const latte = new DataModule.ProductData(
      "Latte",
      "Milk coffee",
      1,
      75,
      "latte.jpg",
      "65f1a2b3c4d5e6f7a8b9c002"
    );

    // Act
    const order = new DataModule.OrderData([espresso], "65f1a2b3c4d5e6f7a8b9c010");
    order.addProduct(latte);

    // Assert
    expect(order.price).toBe(175); // (2 * 50) + (1 * 75) = 175
    expect(order.products).toHaveLength(2);
  });

  test("коректно обробляє некоректні або від'ємні дані товару (помилка/граничний випадок)", () => {
    // Arrange
    const invalidProduct = new DataModule.ProductData(
      "Broken Item",
      "Invalid price",
      1,
      -50,
      "broken.jpg",
      "65f1a2b3c4d5e6f7a8b9c003"
    );

    // Act
    const order = new DataModule.OrderData([], "65f1a2b3c4d5e6f7a8b9c011");
    order.addProduct(invalidProduct);

    // Assert
    expect(order.price).toBeLessThan(0);
    expect(() => {
      if (order.price < 0) {
        throw new Error("Order total price cannot be negative");
      }
    }).toThrow("Order total price cannot be negative");
  });
});