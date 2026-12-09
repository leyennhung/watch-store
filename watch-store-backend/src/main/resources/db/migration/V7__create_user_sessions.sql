CREATE TABLE user_sessions (
    id CHAR(36) NOT NULL,

    user_id CHAR(36) NOT NULL,

    token_family_id CHAR(36) NOT NULL,

    status ENUM(
        'ACTIVE',
        'REVOKED',
        'EXPIRED'
    ) NOT NULL DEFAULT 'ACTIVE',

    device_info VARCHAR(255) NULL,
    user_agent TEXT NULL,
    ip_address VARCHAR(45) NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used_at DATETIME NULL,

    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uk_sessions_token_family (token_family_id),

    INDEX idx_sessions_user_id (user_id),
    INDEX idx_sessions_status (status),
    INDEX idx_sessions_expires_at (expires_at),

    CONSTRAINT fk_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);