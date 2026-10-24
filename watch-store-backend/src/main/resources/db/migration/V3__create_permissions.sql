CREATE TABLE permissions (
    id CHAR(36) NOT NULL,

    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_permissions_name (name)
);