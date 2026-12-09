CREATE TABLE role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_role_permissions_role
        FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_role_permissions_permission
        FOREIGN KEY (permission_id)
        REFERENCES permissions(id)
        ON DELETE CASCADE
);

-- 1. STAFF_PRODUCT (Role ID = 3)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(3, 2), (3, 3), (3, 5), (3, 7), (3, 12), (3, 22);

-- 2. STAFF_ORDER (Role ID = 4)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(4, 2), (4, 3), (4, 7), (4, 8), (4, 12), (4, 14), (4, 17), (4, 21), (4, 23);

-- 3. STAFF_INVENTORY (Role ID = 5)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(5, 2), (5, 3), (5, 9), (5, 12), (5, 13), (5, 21), (5, 24);

-- 4. STAFF_CS (Role ID = 6)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(6, 2), (6, 3), (6, 10), (6, 12), (6, 15), (6, 16), (6, 20), (6, 25);

-- 5. STAFF_MARKETING (Role ID = 7)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(7, 2), (7, 3), (7, 11), (7, 12), (7, 14), (7, 16), (7, 18), (7, 26);

-- 6. ADMIN (Role ID = 2) - Nhận toàn bộ Permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`;