CREATE TABLE staff_profiles (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    employee_code VARCHAR(50) NOT NULL,
    department VARCHAR(100) NULL DEFAULT NULL,
    position VARCHAR(100) NULL DEFAULT NULL,
    hire_date DATE NULL DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY  KEY (id),
        UNIQUE KEY uk_staff_user_id (user_id),
        UNIQUE KEY uk_staff_employee_codee (employee_code),
        CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );