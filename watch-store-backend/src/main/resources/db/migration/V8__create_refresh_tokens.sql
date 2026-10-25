CREATE TABLE refresh_tokens (
    id CHAR(36) NOT NULL,

    user_id CHAR(36) NOT NULL,
    session_id CHAR(36) NOT NULL,
    token_family_id CHAR(36) NOT NULL,

    token_hash CHAR(64) NOT NULL,

    status ENUM(
        'ACTIVE',
        'USED',
        'REVOKED',
        'EXPIRED'
    ) NOT NULL DEFAULT 'ACTIVE',

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    used_at DATETIME NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,

    replaced_by CHAR(36) NULL,

    PRIMARY KEY (id),

    UNIQUE KEY uk_refresh_token_hash (token_hash),

    INDEX idx_refresh_user_id (user_id),
    INDEX idx_refresh_session_id (session_id),
    INDEX idx_refresh_family_id (token_family_id),
    INDEX idx_refresh_status (status),
    INDEX idx_refresh_expires_at (expires_at),

    CONSTRAINT fk_refresh_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_session
        FOREIGN KEY (session_id)
        REFERENCES user_sessions(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_replaced_by
        FOREIGN KEY (replaced_by)
        REFERENCES refresh_tokens(id)
        ON DELETE SET NULL
);