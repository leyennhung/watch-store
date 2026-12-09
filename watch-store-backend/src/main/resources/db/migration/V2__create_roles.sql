CREATE TABLE roles (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_roles_name (name)
);

INSERT INTO `roles` (`id`, `name`, `description`) VALUES
(1, 'CUSTOMER', 'Khách hàng mua sắm'),
(2, 'ADMIN', 'Quản trị viên hệ thống'),
(3, 'STAFF_PRODUCT', 'Nhân viên quản lý Sản phẩm'),
(4, 'STAFF_ORDER', 'Nhân viên xử lý Đơn hàng'),
(5, 'STAFF_INVENTORY', 'Nhân viên quản lý Kho'),
(6, 'STAFF_CS', 'Nhân viên Chăm sóc khách hàng & Bảo hành'),
(7, 'STAFF_MARKETING', 'Nhân viên Marketing & Khuyến mãi');