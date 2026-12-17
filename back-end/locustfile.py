from locust import HttpUser, task, between

class SimpleCoffeeUser(HttpUser):
    wait_time = between(0.5, 1.5)

    @task(1)
    def open_home(self):
        self.client.get("/", name="GET /")

    @task(3)
    def get_products(self):
        self.client.get("/api/products/get-products", name="GET /api/products")