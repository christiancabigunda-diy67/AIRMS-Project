-- AIRMS MySQL / MariaDB Schema (8-Entity Crow's Foot ERD)
CREATE DATABASE IF NOT EXISTS airms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE airms;

CREATE TABLE user_accounts (
    user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(40) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('owner', 'employee', 'rider') NOT NULL,
    full_name VARCHAR(80) NOT NULL,
    contact_number VARCHAR(20) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE orders (
    order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tracking_id VARCHAR(12) NOT NULL UNIQUE,
    customer_name VARCHAR(80) NOT NULL,
    customer_contact_number VARCHAR(20) NOT NULL,
    customer_address VARCHAR(180) NULL,
    container_size ENUM('Round gallon', 'Slim gallon') NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    fulfillment_type ENUM('pickup', 'delivery') NOT NULL,
    payment_method ENUM('cash', 'gcash') NOT NULL,
    payment_status ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
    gcash_reference VARCHAR(64) NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    assigned_rider_id BIGINT UNSIGNED NULL,
    delivery_proof_image_url VARCHAR(255) NULL,
    inventory_deducted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_orders_contact (customer_contact_number),
    INDEX idx_orders_status (status),
    CONSTRAINT fk_orders_rider FOREIGN KEY (assigned_rider_id) REFERENCES user_accounts(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE order_status_history (
    history_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    status ENUM('pending', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'cancelled') NOT NULL,
    changed_by BIGINT UNSIGNED NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES user_accounts(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE sms_logs (
    sms_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    trigger_status ENUM('pending', 'ready_for_pickup', 'out_for_delivery', 'recovery') NOT NULL,
    message TEXT NOT NULL,
    delivery_status ENUM('queued', 'sent', 'failed') NOT NULL DEFAULT 'queued',
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    error_message VARCHAR(255) NULL,
    sent_at TIMESTAMP NULL,
    CONSTRAINT fk_sms_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE transactions (
    transaction_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'gcash') NOT NULL,
    processed_by BIGINT UNSIGNED NULL,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_txn_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_txn_user FOREIGN KEY (processed_by) REFERENCES user_accounts(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE inventory_items (
    item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    item_type ENUM('Round gallon', 'Slim gallon') NOT NULL,
    stock_state ENUM('filled', 'empty') NOT NULL,
    quantity_on_hand INT UNSIGNED NOT NULL DEFAULT 0,
    low_stock_threshold INT UNSIGNED NOT NULL DEFAULT 8,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_inventory_type_state (item_type, stock_state)
) ENGINE=InnoDB;

CREATE TABLE stock_movements (
    movement_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT UNSIGNED NOT NULL,
    order_id BIGINT UNSIGNED NULL,
    quantity_change INT NOT NULL,
    reason VARCHAR(120) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_move_item FOREIGN KEY (item_id) REFERENCES inventory_items(item_id) ON DELETE CASCADE,
    CONSTRAINT fk_move_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE demand_forecasts (
    forecast_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    forecast_date DATE NOT NULL,
    container_size ENUM('Round gallon', 'Slim gallon') NOT NULL,
    predicted_quantity INT UNSIGNED NOT NULL,
    model_used VARCHAR(60) NOT NULL,
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_forecast_date_size (forecast_date, container_size)
) ENGINE=InnoDB;
