# AIRMS Backend (Laravel 11 + MySQL + Python Forecasting)

Backend REST API for **AIRMS (Automated Inventory and Refill Management System)** for **AquaServ, Sta. Mesa, Manila**.

## Local Setup (XAMPP + MySQL/MariaDB)

1. **Add your logo:** Place your `Logo.png` at `public/Design/Logo.png`.
2. **Start MySQL** in XAMPP Control Panel and create the `airms` database (or import `database/schema.sql` via phpMyAdmin).
2. **Install Composer** (if not installed globally yet: <https://getcomposer.org/download/>) and install dependencies:
   ```powershell
   composer install
   copy .env.example .env
   C:\xampp\php\php.exe artisan key:generate
   ```
3. **Configure `.env`** for your local MySQL:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=airms
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. **Run migrations, seeders, and storage link**:
   ```powershell
   C:\xampp\php\php.exe artisan migrate --seed
   C:\xampp\php\php.exe artisan storage:link
   ```
5. **Start the API server**:
   ```powershell
   C:\xampp\php\php.exe artisan serve
   ```
   The API will be available at `http://127.0.0.1:8000/api`.

## Seeded Demo Accounts
- **Owner:** `owner` / `owner123`
- **Employee:** `employee` / `staff123`
- **Delivery Rider:** `rider` / `rider123`

## API Endpoints

### Public (Customer — No Account)
- `GET /api/public/prices` — Price list (`Round gallon` / `Slim gallon`, ₱35)
- `POST /api/public/orders` — Place order (1 active pending order per contact number)
- `GET /api/public/orders/{trackingId}` — Track order + status history + SMS logs
- `POST /api/public/orders/recover` — Resend active Tracking ID via SMS

### Auth & RBAC (`Bearer <token>`)
- `POST /api/auth/login` | `GET /api/auth/me` | `POST /api/auth/logout`
- `GET /api/orders` — Today's active queue (Employee/Owner) or assigned deliveries (Rider)
- `PATCH /api/orders/{orderId}/assign-rider` — Assign rider (Employee/Owner)
- `PATCH /api/orders/{orderId}/status` — Update status + optional `proof_photo` upload (auto-deducts stock & logs transaction on `completed`)
- `POST /api/sms/{smsId}/resend` — Retry failed SMS
- `GET /api/transactions` — Filter by `scope=today|archive|date`, `date`, `search`
- `GET /api/inventory` | `PATCH /api/inventory/{itemId}/adjust` | `PATCH /api/inventory/{itemId}/threshold` (Owner)
- `GET /api/reports/sales` | `GET /api/reports/export` | `GET /api/reports/forecast` | `POST /api/reports/forecast/run` (Owner)
- `GET/POST/PATCH/DELETE /api/staff` — Manage Employee & Rider accounts (Owner)
- `POST /api/webhooks/gcash` — Confirm GCash payment by `tracking_id` & `reference_number`
