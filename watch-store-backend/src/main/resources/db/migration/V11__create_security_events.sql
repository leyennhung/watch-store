CREATE TABLE security_events (
    id CHAR(36) NOT NULL,

    user_id CHAR(36) NULL,
    session_id CHAR(36) NULL,

    event_type VARCHAR(100) NOT NULL,

    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,

    request_id VARCHAR(100) NULL,

    metadata JSON NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    INDEX idx_security_events_user_id (user_id),
    INDEX idx_security_events_session_id (session_id),
    INDEX idx_security_events_event_type (event_type),
    INDEX idx_security_events_created_at (created_at),

    CONSTRAINT fk_security_events_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_security_events_session
        FOREIGN KEY (session_id)
        REFERENCES user_sessions(id)
        ON DELETE SET NULL
);