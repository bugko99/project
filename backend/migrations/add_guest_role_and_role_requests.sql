-- Migration: Add Guest role and RoleRequest table
-- Date: 2025-12-15

-- Add Guest to User role enum
ALTER TABLE users MODIFY COLUMN role ENUM('Admin', 'Researcher', 'Expert', 'Guest') NOT NULL DEFAULT 'Guest';

-- Add account_status to users table
ALTER TABLE users ADD COLUMN account_status ENUM('active', 'pending', 'suspended') NOT NULL DEFAULT 'active' AFTER role;

-- Create role_requests table
CREATE TABLE IF NOT EXISTS role_requests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  requested_role ENUM('Researcher', 'Expert') NOT NULL,
  reason TEXT NOT NULL,
  expertise VARCHAR(255) DEFAULT NULL COMMENT 'For Expert requests',
  organization VARCHAR(255) DEFAULT NULL,
  supporting_documents TEXT DEFAULT NULL COMMENT 'JSON array of file paths',
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  admin_id INT DEFAULT NULL,
  admin_comment TEXT DEFAULT NULL,
  requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL DEFAULT NULL,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (admin_id) REFERENCES users(user_id) ON DELETE SET NULL,
  
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_requested_at (requested_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add constraint: Only one pending request per user
ALTER TABLE role_requests ADD CONSTRAINT unique_pending_request 
  UNIQUE KEY (user_id, status) 
  WHERE status = 'pending';
