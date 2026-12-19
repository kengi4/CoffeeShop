from locust import FastHttpUser, task, between


class CoffeeShopUser(FastHttpUser):
    """
    Сценарій навантажувального та стрес-тестування вебсистеми Coffee Shop.
    Користувач відкриває головну сторінку та виконує запит до API меню (GET /api/products).

    Запуск (вебінтерфейс http://localhost:8089):
        locust -f locustfile.py --host=http://127.0.0.1:3000
    """

    wait_time = between(0.01, 0.05)
    connection_timeout = 3.0
    network_timeout = 3.0

    @task(1)
    def visit_home_page(self):
        self.client.get("/", name="GET / (Головна сторінка)")

    @task(3)
    def fetch_products_catalog(self):
        self.client.get("/api/products", name="GET /api/products (Каталог меню)")
