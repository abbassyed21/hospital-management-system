-- Pulse HMS — database schema.
-- Run this once in MySQL Workbench (or `mysql -u root -p < schema.sql`)
-- before running `npm run seed`.

CREATE DATABASE IF NOT EXISTS `pulse_hms` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pulse_hms`;

-- Login accounts. Separate from the "doctors"/"staff" demo directories below —
-- those are hospital records; this is who can actually sign in.
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` ENUM('admin','doctor','staff','receptionist') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `patients` (
  `id` VARCHAR(20) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `age` INT,
  `gender` VARCHAR(20),
  `phone` VARCHAR(30),
  `condition` VARCHAR(255),
  `doctor` VARCHAR(100),
  `ward` VARCHAR(50),
  `status` VARCHAR(20),
  `admitted` DATE
);

CREATE TABLE IF NOT EXISTS `doctors` (
  `id` VARCHAR(20) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `specialty` VARCHAR(100),
  `phone` VARCHAR(30),
  `email` VARCHAR(100),
  `patients` INT DEFAULT 0,
  `status` VARCHAR(20),
  `shift` VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS `staff` (
  `id` VARCHAR(20) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(50),
  `department` VARCHAR(50),
  `phone` VARCHAR(30),
  `status` VARCHAR(20),
  `shift` VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS `appointments` (
  `id` VARCHAR(20) PRIMARY KEY,
  `patient` VARCHAR(100),
  `doctor` VARCHAR(100),
  `date` DATE,
  `time` TIME,
  `type` VARCHAR(100),
  `status` VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS `bills` (
  `id` VARCHAR(20) PRIMARY KEY,
  `patient` VARCHAR(100),
  `service` VARCHAR(255),
  `amount` DECIMAL(10,2),
  `status` VARCHAR(20),
  `date` DATE
);

CREATE TABLE IF NOT EXISTS `medicines` (
  `id` VARCHAR(20) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50),
  `stock` INT DEFAULT 0,
  `reorder` INT DEFAULT 0,
  `supplier` VARCHAR(100),
  `status` VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS `rooms` (
  `id` VARCHAR(20) PRIMARY KEY,
  `ward` VARCHAR(50),
  `type` VARCHAR(50),
  `capacity` INT,
  `occupied` INT,
  `patient` VARCHAR(100),
  `status` VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS `lab_reports` (
  `id` VARCHAR(20) PRIMARY KEY,
  `patient` VARCHAR(100),
  `test` VARCHAR(150),
  `orderedBy` VARCHAR(100),
  `date` DATE,
  `result` VARCHAR(255),
  `status` VARCHAR(20)
);
