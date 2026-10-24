CREATE TABLE users (
    id CHAR(36) NOT NULL,

    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,

    full_name VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,

    status ENUM(
        'ACTIVE',
        'INACTIVE',
        'LOCKED',
        'SUSPENDED',
        'PENDING_VERIFICATION'
    ) NOT NULL DEFAULT 'PENDING_VERIFICATION',

    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified_at DATETIME NULL,

    auth_version BIGINT NOT NULL DEFAULT 0,

    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_enabled_at DATETIME NULL,

    last_login_at DATETIME NULL,
    last_login_ip VARCHAR(45) NULL,

    password_changed_at DATETIME NULL,

    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until DATETIME NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_users_email (email),

    INDEX idx_users_status (status),
    INDEX idx_users_auth_version (id, auth_version),
    INDEX idx_users_created_at (created_at)
);