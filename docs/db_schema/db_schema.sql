-- --------------------------------------------------------
-- DaSpCoRate SQL Schema (Stand: MySQL 8.4 LTS)
-- Referenz-Schema passend zu den SQLAlchemy-Modellen in backend/app/models/
-- --------------------------------------------------------

CREATE TABLE `admins` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'admin',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `trainers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `first_name` VARCHAR(255) NOT NULL,
  `last_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(25) DEFAULT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'trainer',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_trainers_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `couples` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `mr_first_name` VARCHAR(100) NOT NULL,
  `mrs_first_name` VARCHAR(100) NOT NULL,
  `start_group` VARCHAR(50) NOT NULL,
  `start_class` VARCHAR(10) NOT NULL,
  `dance_style` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(50) DEFAULT NULL,
  `role` VARCHAR(50) DEFAULT 'couple',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `consent_given_at` DATETIME DEFAULT NULL,
  `consent_token` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_couples_email` (`email`),
  UNIQUE KEY `ix_couples_consent_token` (`consent_token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `sessions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `trainer_id` INT DEFAULT NULL,
  `session_date` DATE NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `criteria` JSON DEFAULT NULL,
  `video_url` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`trainer_id`) REFERENCES `trainers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `ratings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `session_id` INT NOT NULL,
  `couple_id` INT NOT NULL,
  `round` INT NOT NULL,
  `category` VARCHAR(255) NOT NULL,
  `points` DECIMAL(3,1) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`couple_id`) REFERENCES `couples`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `session_enrollment` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `session_id` INT NOT NULL,
  `couple_id` INT NOT NULL,
  `start_number` INT NOT NULL,
  `enrolled_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_session_couple` (`session_id`, `couple_id`),
  UNIQUE KEY `uq_session_start_number` (`session_id`, `start_number`),
  FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`couple_id`) REFERENCES `couples`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
