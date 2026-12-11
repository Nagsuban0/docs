-- I-import ito sa phpMyAdmin (XAMPP) o i-run sa MySQL console.
CREATE DATABASE IF NOT EXISTS rsst_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rsst_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  school_id VARCHAR(50) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','registrar','cashier','admin') NOT NULL DEFAULT 'student',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  processing_days INT NOT NULL DEFAULT 3,
  is_active TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS document_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tracking_no VARCHAR(30) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  document_type_id INT NOT NULL,
  purpose VARCHAR(255),
  copies INT NOT NULL DEFAULT 1,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('Pending Payment','Paid','Processing','Ready for Pickup','Released','Rejected')
    NOT NULL DEFAULT 'Pending Payment',
  remarks VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (document_type_id) REFERENCES document_types(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  method VARCHAR(30) NOT NULL DEFAULT 'GCash (Manual)',
  amount DECIMAL(10,2) NOT NULL,
  reference_no VARCHAR(60),
  proof_url VARCHAR(255),
  status ENUM('Pending','Verified','Rejected') NOT NULL DEFAULT 'Pending',
  verified_by INT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (request_id) REFERENCES document_requests(id),
  FOREIGN KEY (verified_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS request_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  changed_by INT NULL,
  old_status VARCHAR(30),
  new_status VARCHAR(30),
  remarks VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES document_requests(id),
  FOREIGN KEY (changed_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT IGNORE INTO document_types (name, description, fee, processing_days) VALUES
  ('Transcript of Records', 'Academic records and grades', 150.00, 5),
  ('Certificate of Enrollment', 'Proof of current enrollment', 50.00, 2),
  ('Good Moral Certificate', 'Character and conduct record', 50.00, 3),
  ('Diploma', 'Graduation credential', 300.00, 7);
