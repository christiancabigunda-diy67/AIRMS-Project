-- AIRMS InfinityFree Database Dump
SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE='NO_AUTO_VALUE_ON_ZERO';

DROP TABLE IF EXISTS `demand_forecasts`;
CREATE TABLE `demand_forecasts` (
  `forecast_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `forecast_date` date NOT NULL,
  `container_size` enum('Round gallon','Slim gallon') NOT NULL,
  `predicted_quantity` int(10) unsigned NOT NULL,
  `model_used` varchar(60) NOT NULL,
  `generated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`forecast_id`),
  UNIQUE KEY `demand_forecasts_forecast_date_container_size_unique` (`forecast_date`,`container_size`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('1', '2026-12-07', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('2', '2026-12-08', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('3', '2026-12-09', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('4', '2026-12-10', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-09 15:51:48');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('5', '2026-12-11', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-09 15:51:48');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('6', '2026-12-12', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('7', '2026-12-13', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('8', '2026-12-07', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('9', '2026-12-08', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('10', '2026-12-09', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-06 23:44:27');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('11', '2026-12-10', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-09 15:51:48');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('12', '2026-12-11', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-09 15:51:48');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('13', '2026-12-12', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('14', '2026-12-13', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('15', '2026-12-14', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('16', '2026-12-15', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('17', '2026-12-16', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('18', '2026-12-14', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('19', '2026-12-15', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('20', '2026-12-16', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('21', '2026-12-17', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('22', '2026-12-18', 'Round gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('23', '2026-12-17', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:44');
INSERT INTO `demand_forecasts` (`forecast_id`, `forecast_date`, `container_size`, `predicted_quantity`, `model_used`, `generated_at`) VALUES ('24', '2026-12-18', 'Slim gallon', '0', 'php_7day_moving_avg', '2026-12-11 01:12:45');

DROP TABLE IF EXISTS `inventory_items`;
CREATE TABLE `inventory_items` (
  `item_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `item_type` enum('Round gallon','Slim gallon') NOT NULL,
  `stock_state` enum('filled','empty') NOT NULL,
  `quantity_on_hand` int(10) unsigned NOT NULL DEFAULT 0,
  `low_stock_threshold` int(10) unsigned NOT NULL DEFAULT 8,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`item_id`),
  UNIQUE KEY `inventory_items_item_type_stock_state_unique` (`item_type`,`stock_state`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `inventory_items` (`item_id`, `item_type`, `stock_state`, `quantity_on_hand`, `low_stock_threshold`, `updated_at`) VALUES ('1', 'Round gallon', 'filled', '31', '8', '2026-12-11 08:56:03');
INSERT INTO `inventory_items` (`item_id`, `item_type`, `stock_state`, `quantity_on_hand`, `low_stock_threshold`, `updated_at`) VALUES ('2', 'Round gallon', 'empty', '18', '8', '2026-12-11 08:56:03');
INSERT INTO `inventory_items` (`item_id`, `item_type`, `stock_state`, `quantity_on_hand`, `low_stock_threshold`, `updated_at`) VALUES ('3', 'Slim gallon', 'filled', '24', '8', '2026-12-09 12:22:06');
INSERT INTO `inventory_items` (`item_id`, `item_type`, `stock_state`, `quantity_on_hand`, `low_stock_threshold`, `updated_at`) VALUES ('4', 'Slim gallon', 'empty', '14', '8', '2026-12-06 19:09:36');

DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('1', '2026_01_01_000001_create_user_accounts_table', '1');
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('2', '2026_01_01_000002_create_orders_table', '1');
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('3', '2026_01_01_000003_create_order_tracking_tables', '1');
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('4', '2026_01_01_000004_create_transactions_table', '1');
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('5', '2026_01_01_000005_create_inventory_and_forecast_tables', '1');
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES ('6', '2026_12_11_000006_make_transactions_processed_by_nullable', '2');

DROP TABLE IF EXISTS `order_status_history`;
CREATE TABLE `order_status_history` (
  `history_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `status` enum('pending','preparing','ready_for_pickup','out_for_delivery','completed','cancelled') NOT NULL,
  `changed_by` bigint(20) unsigned DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`history_id`),
  KEY `order_status_history_order_id_foreign` (`order_id`),
  KEY `order_status_history_changed_by_foreign` (`changed_by`),
  CONSTRAINT `order_status_history_changed_by_foreign` FOREIGN KEY (`changed_by`) REFERENCES `user_accounts` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `order_status_history_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `order_status_history` (`history_id`, `order_id`, `status`, `changed_by`, `changed_at`) VALUES ('1', '1', 'pending', NULL, '2026-12-10 23:20:21');
INSERT INTO `order_status_history` (`history_id`, `order_id`, `status`, `changed_by`, `changed_at`) VALUES ('6', '1', 'cancelled', '4', '2026-12-11 09:26:01');

DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `order_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tracking_id` varchar(12) NOT NULL,
  `customer_name` varchar(80) NOT NULL,
  `customer_contact_number` varchar(20) NOT NULL,
  `customer_address` varchar(180) DEFAULT NULL,
  `container_size` enum('Round gallon','Slim gallon') NOT NULL,
  `quantity` int(10) unsigned NOT NULL,
  `fulfillment_type` enum('pickup','delivery') NOT NULL,
  `payment_method` enum('cash','gcash') NOT NULL,
  `payment_status` enum('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  `gcash_reference` varchar(64) DEFAULT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `status` enum('pending','preparing','ready_for_pickup','out_for_delivery','completed','cancelled') NOT NULL DEFAULT 'pending',
  `assigned_rider_id` bigint(20) unsigned DEFAULT NULL,
  `delivery_proof_image_url` varchar(255) DEFAULT NULL,
  `inventory_deducted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `orders_tracking_id_unique` (`tracking_id`),
  KEY `orders_assigned_rider_id_foreign` (`assigned_rider_id`),
  KEY `orders_customer_contact_number_index` (`customer_contact_number`),
  KEY `orders_status_index` (`status`),
  CONSTRAINT `orders_assigned_rider_id_foreign` FOREIGN KEY (`assigned_rider_id`) REFERENCES `user_accounts` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `orders` (`order_id`, `tracking_id`, `customer_name`, `customer_contact_number`, `customer_address`, `container_size`, `quantity`, `fulfillment_type`, `payment_method`, `payment_status`, `gcash_reference`, `total_price`, `status`, `assigned_rider_id`, `delivery_proof_image_url`, `inventory_deducted`, `created_at`, `updated_at`) VALUES ('1', 'AQ-V355LT', 'Christian Jay Cabigunda', '09066733346', NULL, 'Round gallon', '1', 'pickup', 'cash', 'unpaid', NULL, '35.00', 'cancelled', NULL, NULL, '0', '2026-12-10 23:20:21', '2026-12-11 09:26:01');

DROP TABLE IF EXISTS `personal_access_tokens`;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `sms_logs`;
CREATE TABLE `sms_logs` (
  `sms_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `trigger_status` enum('pending','ready_for_pickup','out_for_delivery','recovery') NOT NULL,
  `message` text NOT NULL,
  `delivery_status` enum('queued','sent','failed') NOT NULL DEFAULT 'queued',
  `attempts` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `error_message` varchar(255) DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`sms_id`),
  KEY `sms_logs_order_id_foreign` (`order_id`),
  CONSTRAINT `sms_logs_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `sms_logs` (`sms_id`, `order_id`, `contact_number`, `trigger_status`, `message`, `delivery_status`, `attempts`, `error_message`, `sent_at`) VALUES ('1', '1', '09066733346', 'pending', 'AquaServ: Order AQ-V355LT received - 1 x Round gallon, PHP 35 (Cash). Track it anytime with this ID.', 'sent', '1', NULL, '2026-12-10 23:20:22');

DROP TABLE IF EXISTS `stock_movements`;
CREATE TABLE `stock_movements` (
  `movement_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `item_id` bigint(20) unsigned NOT NULL,
  `order_id` bigint(20) unsigned DEFAULT NULL,
  `quantity_change` int(11) NOT NULL,
  `reason` varchar(120) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`movement_id`),
  KEY `stock_movements_item_id_foreign` (`item_id`),
  KEY `stock_movements_order_id_foreign` (`order_id`),
  CONSTRAINT `stock_movements_item_id_foreign` FOREIGN KEY (`item_id`) REFERENCES `inventory_items` (`item_id`) ON DELETE CASCADE,
  CONSTRAINT `stock_movements_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `stock_movements` (`movement_id`, `item_id`, `order_id`, `quantity_change`, `reason`, `created_at`) VALUES ('1', '1', NULL, '-1', 'Manual adjustment by AquaServ Owner', '2026-12-09 12:22:00');
INSERT INTO `stock_movements` (`movement_id`, `item_id`, `order_id`, `quantity_change`, `reason`, `created_at`) VALUES ('2', '1', NULL, '-1', 'Manual adjustment by AquaServ Owner', '2026-12-09 12:22:02');
INSERT INTO `stock_movements` (`movement_id`, `item_id`, `order_id`, `quantity_change`, `reason`, `created_at`) VALUES ('3', '1', NULL, '1', 'Manual adjustment by AquaServ Owner', '2026-12-09 12:22:03');
INSERT INTO `stock_movements` (`movement_id`, `item_id`, `order_id`, `quantity_change`, `reason`, `created_at`) VALUES ('4', '3', NULL, '-1', 'Manual adjustment by AquaServ Owner', '2026-12-09 12:22:05');
INSERT INTO `stock_movements` (`movement_id`, `item_id`, `order_id`, `quantity_change`, `reason`, `created_at`) VALUES ('5', '3', NULL, '1', 'Manual adjustment by AquaServ Owner', '2026-12-09 12:22:06');

DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions` (
  `transaction_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','gcash') NOT NULL,
  `processed_by` bigint(20) unsigned DEFAULT NULL,
  `completed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`transaction_id`),
  UNIQUE KEY `transactions_order_id_unique` (`order_id`),
  KEY `transactions_processed_by_foreign` (`processed_by`),
  CONSTRAINT `transactions_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE,
  CONSTRAINT `transactions_processed_by_foreign` FOREIGN KEY (`processed_by`) REFERENCES `user_accounts` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `user_accounts`;
CREATE TABLE `user_accounts` (
  `user_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(40) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('owner','employee','rider') NOT NULL,
  `full_name` varchar(80) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `user_accounts_username_unique` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `user_accounts` (`user_id`, `username`, `password_hash`, `role`, `full_name`, `contact_number`, `active`, `created_at`, `updated_at`) VALUES ('1', 'owner', '$2y$12$nOCuoIiRywzutxvveaVjM.Yg9WlycqRXL.aAYtuH40ibPBSMooCJq', 'owner', 'AquaServ Owner', '09170000001', '1', '2026-12-06 19:09:36', '2026-12-07 15:04:29');
INSERT INTO `user_accounts` (`user_id`, `username`, `password_hash`, `role`, `full_name`, `contact_number`, `active`, `created_at`, `updated_at`) VALUES ('2', 'employee', '$2y$12$prQpkzFxcbSZmpNKEBaeJ.hfbPrD0nN4OULRfzmykXT/WuwqfeN6y', 'employee', 'Marco Dela Cruz', '09170000002', '1', '2026-12-06 19:09:36', '2026-12-07 15:04:29');
INSERT INTO `user_accounts` (`user_id`, `username`, `password_hash`, `role`, `full_name`, `contact_number`, `active`, `created_at`, `updated_at`) VALUES ('3', 'rider', '$2y$12$KIsle9KejnAyACsJbpBvk.Ie.zP2Len8oBUe/JfKYAXlaS..W/vF.', 'rider', 'Delivery Rider', '09170000003', '1', '2026-12-06 19:09:36', '2026-12-07 15:04:30');
INSERT INTO `user_accounts` (`user_id`, `username`, `password_hash`, `role`, `full_name`, `contact_number`, `active`, `created_at`, `updated_at`) VALUES ('4', 'patrick', '$2y$12$rtBifRNVnAk7VBWFYd.9feNNNrKleDpRDmPIM9QgQ55C.wTXt4qNG', 'owner', 'Patrick C. Mindanao', '09170000011', '1', '2026-12-07 15:04:30', '2026-12-11 09:18:51');
INSERT INTO `user_accounts` (`user_id`, `username`, `password_hash`, `role`, `full_name`, `contact_number`, `active`, `created_at`, `updated_at`) VALUES ('9', 'christian', '$2y$12$R/v/QFzSP4lvUjZqCo1/IupIAJ2rGCDH4u6e0XswciGuEvyk4jcre', 'owner', 'Christian Jay Cabigunda', NULL, '1', '2026-12-11 01:38:24', '2026-12-11 09:10:58');

SET FOREIGN_KEY_CHECKS=1;
