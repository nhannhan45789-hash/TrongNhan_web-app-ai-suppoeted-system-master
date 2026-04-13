-- ============================================
-- Database Schema Creation
-- ============================================

-- Drop tables if exist (in reverse order of dependencies)
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;

-- ============================================
-- Create Tables
-- ============================================

-- Users table
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('Staff', 'Admin') NOT NULL DEFAULT 'Staff',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Customers table
CREATE TABLE customers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  fullName VARCHAR(255) NOT NULL,
  dateOfBirth DATE NOT NULL,
  phone VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  address VARCHAR(500) NULL,
  password VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Conversations table
CREATE TABLE conversations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customerId BIGINT NOT NULL,
  staffId BIGINT NULL,
  issueType ENUM('Technical', 'Billing', 'Support', 'Complaint', 'Other') NOT NULL,
  status ENUM('Open', 'InProgress', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
  summary VARCHAR(500) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (staffId) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages table
CREATE TABLE messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversationId BIGINT NOT NULL,
  content TEXT NOT NULL,
  senderType ENUM('Customer', 'Staff') NOT NULL,
  senderId BIGINT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Create Indexes
-- ============================================

-- Conversation indexes
CREATE INDEX IDX_conversation_customer ON conversations(customerId);
CREATE INDEX IDX_conversation_staff ON conversations(staffId);
CREATE INDEX IDX_conversation_issue_type ON conversations(issueType);
CREATE INDEX IDX_conversation_created_at ON conversations(createdAt);

-- Message indexes
CREATE INDEX IDX_message_conversation ON messages(conversationId);
CREATE INDEX IDX_message_sender_type ON messages(senderType);
CREATE INDEX IDX_message_sender_id ON messages(senderId);
CREATE INDEX IDX_message_created_at ON messages(createdAt);

-