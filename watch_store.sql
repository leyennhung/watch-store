/*
 Navicat Premium Dump SQL

 Source Server         : database
 Source Server Type    : MySQL
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : watch_store

 Target Server Type    : MySQL
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 13/12/2026 04:42:03
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for attribute_values
-- ----------------------------
DROP TABLE IF EXISTS `attribute_values`;
CREATE TABLE `attribute_values`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `attribute_id` bigint NOT NULL,
  `value` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `color_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_attribute_value`(`attribute_id` ASC, `value` ASC) USING BTREE,
  UNIQUE INDEX `uq_attribute_value_pair`(`id` ASC, `attribute_id` ASC) USING BTREE,
  UNIQUE INDEX `uk_attribute_value`(`attribute_id` ASC, `value` ASC) USING BTREE,
  CONSTRAINT `fk_attr_values_attribute` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 47 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of attribute_values
-- ----------------------------
INSERT INTO `attribute_values` VALUES (1, 1, 'Đen', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (2, 1, 'Bạc', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (3, 1, 'Xanh', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (4, 2, 'Nhựa đen', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (5, 2, 'Thép không gỉ', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (6, 2, 'Dây resin', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (7, 3, 'Đen', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (8, 3, 'Xanh', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (9, 3, 'Trắng', NULL, '2026-11-02 00:10:22');
INSERT INTO `attribute_values` VALUES (10, 2, 'Dây da đen', NULL, '2026-11-02 00:10:29');
INSERT INTO `attribute_values` VALUES (11, 2, 'Dây da nâu', NULL, '2026-11-02 00:10:29');
INSERT INTO `attribute_values` VALUES (12, 1, 'Rose Gold', NULL, '2026-11-02 00:10:29');
INSERT INTO `attribute_values` VALUES (13, 2, 'Dây lưới bạc', NULL, '2026-11-02 00:10:29');
INSERT INTO `attribute_values` VALUES (14, 2, 'Dây lưới Rose Gold', NULL, '2026-11-02 00:10:29');
INSERT INTO `attribute_values` VALUES (15, 2, 'Dây thép không gỉ', NULL, '2026-11-02 00:10:32');
INSERT INTO `attribute_values` VALUES (16, 2, 'Dây silicone đen', NULL, '2026-11-02 00:10:32');
INSERT INTO `attribute_values` VALUES (17, 3, 'Mặt số đen', NULL, '2026-11-02 00:10:32');
INSERT INTO `attribute_values` VALUES (18, 3, 'Mặt số xanh', NULL, '2026-11-02 00:10:32');
INSERT INTO `attribute_values` VALUES (19, 1, 'Vàng hồng (Rose Gold)', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (20, 1, 'Titanium', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (21, 2, 'Dây da nâu vintage', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (22, 2, 'Dây cao su xanh', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (23, 2, 'Dây đeo Titanium', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (24, 3, 'Mặt số xanh lá (Green)', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (25, 3, 'Mặt số trắng xà cừ', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (26, 3, 'Mặt số họa tiết Snowflake', NULL, '2026-11-02 00:58:44');
INSERT INTO `attribute_values` VALUES (27, 4, '28mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (28, 4, '32mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (29, 4, '36mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (30, 4, '40mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (31, 4, '41mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (32, 4, '44mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (33, 4, '45mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (34, 4, '46mm', NULL, '2026-11-16 00:59:44');
INSERT INTO `attribute_values` VALUES (35, 5, '28mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (36, 5, '32mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (37, 5, '36mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (38, 5, '40mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (39, 5, '41mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (40, 5, '44mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (41, 5, '45mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (42, 5, '46mm', NULL, '2026-11-16 01:38:57');
INSERT INTO `attribute_values` VALUES (43, 6, 'Hợp kim', NULL, '2026-11-21 10:47:58');
INSERT INTO `attribute_values` VALUES (44, 3, 'Xanh Navy', NULL, '2026-11-22 09:13:58');
INSERT INTO `attribute_values` VALUES (45, 3, 'Hồng', NULL, '2026-11-22 09:14:09');
INSERT INTO `attribute_values` VALUES (46, 3, 'Vàng', NULL, '2026-11-22 09:14:13');

-- ----------------------------
-- Table structure for attributes
-- ----------------------------
DROP TABLE IF EXISTS `attributes`;
CREATE TABLE `attributes`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of attributes
-- ----------------------------
INSERT INTO `attributes` VALUES (1, 'Màu vỏ', '2026-11-02 00:10:22');
INSERT INTO `attributes` VALUES (2, 'Màu dây', '2026-11-02 00:10:22');
INSERT INTO `attributes` VALUES (3, 'Màu mặt số', '2026-11-02 00:10:22');
INSERT INTO `attributes` VALUES (4, 'Kích thước mặt', '2026-11-16 00:59:44');
INSERT INTO `attributes` VALUES (5, 'Kích thước', '2026-11-16 01:38:57');
INSERT INTO `attributes` VALUES (6, 'Chất liệu vỏ', '2026-11-21 10:47:13');

-- ----------------------------
-- Table structure for brands
-- ----------------------------
DROP TABLE IF EXISTS `brands`;
CREATE TABLE `brands`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `logo` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `public_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `slug`(`slug` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of brands
-- ----------------------------
INSERT INTO `brands` VALUES (1, 'Casio', 'casio', 'Japan', 'https://cdn.worldvectorlogo.com/logos/casio-1121.svg', 'Casio là thương hiệu đồng hồ Nhật Bản nổi tiếng với sự kết hợp giữa công nghệ, độ bền, tính thực dụng và thiết kế đa dạng. Các dòng sản phẩm của Casio trải rộng từ đồng hồ điện tử cổ điển, đồng hồ thể thao G-SHOCK, đồng hồ thanh lịch EDIFICE cho đến những mẫu đồng hồ dành cho hoạt động ngoài trời. Thương hiệu được nhiều người lựa chọn nhờ các chức năng hữu ích như bấm giờ, báo thức, lịch tự động, giờ thế giới và khả năng chống nước ở nhiều mức độ khác nhau.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `brands` VALUES (2, 'Daniel Wellington', 'daniel-wellington', 'Sweden', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQivvv1ccfBk4tR6HDGleJQ-yZTGM0h9cbRa1fcbg0ORUas-l4Fq13GWj3G&s=10', 'Daniel Wellington là thương hiệu đồng hồ và phụ kiện thời trang đến từ Thụy Điển. Thương hiệu nổi bật với phong cách thiết kế tối giản, mặt số thanh lịch, dây đeo đa dạng và khả năng kết hợp với nhiều phong cách trang phục. Các dòng sản phẩm phổ biến bao gồm Classic, Petite và các mẫu đồng hồ mang phong cách hiện đại, tinh tế.', 'ACTIVE', '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `brands` VALUES (3, 'Seiko', 'seiko', 'Japan', 'https://thietkelogo.mondial.vn/wp-content/uploads/2024/01/Seiko-Logo.jpg', 'Seiko là thương hiệu đồng hồ đến từ Nhật Bản, được biết đến với sự kết hợp giữa kỹ thuật chế tác, độ tin cậy và phong cách thiết kế đa dạng. Danh mục sản phẩm của Seiko trải dài từ đồng hồ thể thao, đồng hồ cơ tự động đến các mẫu đồng hồ thanh lịch dành cho môi trường công sở và những dịp đặc biệt. Thương hiệu có nhiều dòng sản phẩm nổi bật như Seiko 5 Sports, Presage, Prospex và King Seiko.', 'ACTIVE', '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `brands` VALUES (4, 'Citizen', 'citizen', 'Japan', 'https://thietkelogo.mondial.vn/wp-content/uploads/2024/01/MAU_THIET_KE_LOGO_THUONG_HIEU_CITIZEN_4.jpg', 'Citizen nổi tiếng toàn cầu với công nghệ Eco-Drive sử dụng năng lượng ánh sáng và chất liệu Super Titanium siêu nhẹ, bền bỉ.', 'ACTIVE', '2026-11-02 00:47:16', '2026-11-02 00:47:16', NULL);
INSERT INTO `brands` VALUES (5, 'Tissot', 'tissot', 'Switzerland', 'https://donghominhtuong.com.vn/wp-content/uploads/2022/07/tissot.png.webp', 'Tissot là thương hiệu đồng hồ Thụy Sĩ lâu đời, cung cấp những thiết kế sang trọng, chính xác cao với mức giá tiếp cận tốt.', 'ACTIVE', '2026-11-02 00:47:16', '2026-11-02 00:47:16', NULL);
INSERT INTO `brands` VALUES (6, 'Orient', 'orient', 'Japan', 'https://benhviendongho.com/wp-content/uploads/2021/07/dong-ho-orient-cu-1-680x331.png', 'Orient là thương hiệu đồng hồ cơ nổi tiếng của Nhật Bản với khả năng tự sản xuất in-house movement bền bỉ và mức giá rất hợp lý.', 'ACTIVE', '2026-11-02 00:47:16', '2026-11-02 00:47:16', NULL);
INSERT INTO `brands` VALUES (7, 'Hamilton', 'hamilton', 'Switzerland', 'https://console.donghopho.vn/storage/Thi%E1%BA%BFt%20k%E1%BA%BF%20ch%C6%B0a%20c%C3%B3%20t%C3%AAn%20-%202025-04-08T094333.532.png', 'Hamilton kết hợp tinh thần Mỹ và kỹ thuật Thụy Sĩ, nổi tiếng với các dòng đồng hồ quân đội và phi công huyền thoại.', 'ACTIVE', '2026-11-02 00:47:16', '2026-11-02 00:47:16', NULL);
INSERT INTO `brands` VALUES (8, 'Grand Seiko', 'grand-seiko', 'Japan', 'https://console.donghopho.vn/storage/Thi%E1%BA%BFt%20k%E1%BA%BF%20ch%C6%B0a%20c%C3%B3%20t%C3%AAn%20-%202025-04-28T161600.816.png', 'Phân nhánh đồng hồ cao cấp hàng đầu Nhật Bản, nổi tiếng với kỹ thuật hoàn thiện Zaratsu và bộ máy Spring Drive độc quyền.', 'ACTIVE', '2026-11-02 00:47:16', '2026-11-23 04:37:17', NULL);

-- ----------------------------
-- Table structure for cart_items
-- ----------------------------
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `cart_id` bigint NOT NULL,
  `variant_id` bigint NOT NULL,
  `quantity` int NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_cart_variant`(`cart_id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `fk_cart_items_variant`(`variant_id` ASC) USING BTREE,
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_cart_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_cart_items_quantity` CHECK (`quantity` > 0)
) ENGINE = InnoDB AUTO_INCREMENT = 47 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cart_items
-- ----------------------------
INSERT INTO `cart_items` VALUES (38, 1, 2, 3, '2026-12-09 04:11:17', '2026-12-09 04:11:17');
INSERT INTO `cart_items` VALUES (39, 1, 8, 1, '2026-12-09 04:21:24', '2026-12-09 04:21:24');
INSERT INTO `cart_items` VALUES (41, 1, 14, 1, '2026-12-09 04:40:38', '2026-12-09 04:40:38');
INSERT INTO `cart_items` VALUES (42, 1, 5, 1, '2026-12-10 02:24:10', '2026-12-10 02:24:10');
INSERT INTO `cart_items` VALUES (43, 1, 3, 1, '2026-12-10 02:24:25', '2026-12-10 02:24:25');
INSERT INTO `cart_items` VALUES (44, 3, 3, 1, '2026-12-12 00:59:02', '2026-12-12 00:59:02');

-- ----------------------------
-- Table structure for carts
-- ----------------------------
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_carts_user`(`user_id` ASC) USING BTREE,
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of carts
-- ----------------------------
INSERT INTO `carts` VALUES (1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2026-11-28 18:44:16', '2026-12-10 02:24:25');
INSERT INTO `carts` VALUES (2, 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '2026-11-28 18:56:26', '2026-12-01 10:40:22');
INSERT INTO `carts` VALUES (3, 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '2026-12-12 00:59:02', '2026-12-12 00:59:02');
INSERT INTO `carts` VALUES (4, '69dba26d-cf24-4768-b581-176c3c45cae9', '2026-12-12 01:52:39', '2026-12-12 01:52:39');
INSERT INTO `carts` VALUES (5, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '2026-12-12 09:58:21', '2026-12-12 09:58:21');

-- ----------------------------
-- Table structure for categories
-- ----------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `parent_id` bigint NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `slug`(`slug` ASC) USING BTREE,
  INDEX `fk_categories_parent`(`parent_id` ASC) USING BTREE,
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of categories
-- ----------------------------
INSERT INTO `categories` VALUES (1, 'Đồng hồ nam', 'dong-ho-nam', NULL, 'Các mẫu đồng hồ dành cho nam giới với nhiều phong cách từ thể thao, năng động đến thanh lịch và cổ điển.', 'ACTIVE', '2026-11-02 00:10:22', '2026-12-01 23:01:31');
INSERT INTO `categories` VALUES (2, 'Đồng hồ nữ', 'dong-ho-nu', NULL, 'Các mẫu đồng hồ nữ có thiết kế tinh tế, hiện đại, phù hợp sử dụng hằng ngày và trong nhiều hoàn cảnh khác nhau.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `categories` VALUES (3, 'Đồng hồ unisex', 'dong-ho-unisex', NULL, 'Các mẫu đồng hồ có thiết kế phù hợp với nhiều phong cách và người dùng khác nhau.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `categories` VALUES (4, 'Đồng hồ điện tử', 'dong-ho-dien-tu', 3, 'Đồng hồ hiển thị thời gian bằng màn hình điện tử, thường tích hợp lịch, báo thức, bấm giờ và các chức năng tiện ích.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `categories` VALUES (5, 'Đồng hồ kim', 'dong-ho-kim', 3, 'Đồng hồ sử dụng kim giờ, kim phút và kim giây với thiết kế phù hợp phong cách thường ngày hoặc trang trọng.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `categories` VALUES (6, 'Đồng hồ thể thao', 'dong-ho-the-thao', 3, 'Đồng hồ dành cho phong cách năng động, hoạt động thường ngày và các nhu cầu thể thao phổ biến.', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `categories` VALUES (7, 'Đồng hồ cơ', 'dong-ho-co', NULL, 'Đồng hồ cơ  là loại đồng hồ đeo tay được lắp ráp hoàn toàn từ các chi tiết thuần cơ khí, hoạt động dựa trên nguồn năng lượng dưới dạng cơ năng do dây cót sinh ra.', 'INACTIVE', '2026-11-22 18:58:32', '2026-11-22 18:58:52');

-- ----------------------------
-- Table structure for chat_assignments
-- ----------------------------
DROP TABLE IF EXISTS `chat_assignments`;
CREATE TABLE `chat_assignments`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint NOT NULL,
  `previous_staff_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `new_staff_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `assigned_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `assigned_at` datetime NOT NULL DEFAULT current_timestamp(),
  `action` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_chat_assign_conversation`(`conversation_id` ASC) USING BTREE,
  INDEX `idx_chat_assign_staff`(`new_staff_id` ASC) USING BTREE,
  INDEX `fk_chat_assign_prev_staff`(`previous_staff_id` ASC) USING BTREE,
  INDEX `fk_chat_assign_by`(`assigned_by` ASC) USING BTREE,
  INDEX `idx_chat_assign_conv_time`(`conversation_id` ASC, `assigned_at` ASC) USING BTREE,
  CONSTRAINT `fk_chat_assign_by` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_assign_conv` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_assign_new_staff` FOREIGN KEY (`new_staff_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_assign_prev_staff` FOREIGN KEY (`previous_staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_chat_assign_action` CHECK (`action` is null or `action` in ('CLAIM','ASSIGN','TRANSFER','RELEASE','AUTO_RETURN'))
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of chat_assignments
-- ----------------------------
INSERT INTO `chat_assignments` VALUES (1, 1, NULL, '25b5b383-b077-46af-bf9b-e4bd17258d31', '1540e71d-4390-450e-885c-71921b6b9f3b', 'Tư vấn khách', '2026-11-24 07:00:56', NULL);
INSERT INTO `chat_assignments` VALUES (2, 3, NULL, '25b5b383-b077-46af-bf9b-e4bd17258d31', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-12 05:08:18', 'ASSIGN');

-- ----------------------------
-- Table structure for chat_attachments
-- ----------------------------
DROP TABLE IF EXISTS `chat_attachments`;
CREATE TABLE `chat_attachments`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint NOT NULL,
  `message_id` bigint NULL DEFAULT NULL,
  `uploaded_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cloudinary_public_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `format` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_filename` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `size_bytes` bigint NOT NULL,
  `width` int NULL DEFAULT NULL,
  `height` int NULL DEFAULT NULL,
  `duration_seconds` decimal(8, 2) NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `sort_order` int NOT NULL DEFAULT 0,
  `expires_at` datetime NULL DEFAULT NULL,
  `cloudinary_deleted_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_chat_attach_public_id`(`cloudinary_public_id` ASC) USING BTREE,
  INDEX `idx_chat_attach_message`(`message_id` ASC, `sort_order` ASC) USING BTREE,
  INDEX `idx_chat_attach_status_expires`(`status` ASC, `expires_at` ASC) USING BTREE,
  INDEX `idx_chat_attach_conv_uploader`(`conversation_id` ASC, `uploaded_by` ASC, `status` ASC) USING BTREE,
  INDEX `fk_chat_attach_uploader`(`uploaded_by` ASC) USING BTREE,
  CONSTRAINT `fk_chat_attach_conv` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_attach_message` FOREIGN KEY (`message_id`) REFERENCES `chat_messages` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_attach_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_chat_attach_resource_type` CHECK (`resource_type` in ('IMAGE','VIDEO')),
  CONSTRAINT `chk_chat_attach_status` CHECK (`status` in ('PENDING','ATTACHED','EXPIRED')),
  CONSTRAINT `chk_chat_attach_size` CHECK (`size_bytes` > 0),
  CONSTRAINT `chk_chat_attach_sort` CHECK (`sort_order` >= 0),
  CONSTRAINT `chk_chat_attach_linked` CHECK (`status` <> 'ATTACHED' or `message_id` is not null)
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of chat_attachments
-- ----------------------------
INSERT INTO `chat_attachments` VALUES (1, 3, 10, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IMAGE', 'watch/chat/images/0636cd31-ed71-4dd5-80f3-2cfb52ea1433', 'webp', 'image/webp', 'kiến trúc mẫu.webp', 18328, 728, 371, NULL, 'ATTACHED', 0, NULL, NULL, '2026-12-12 05:28:45', '2026-12-12 05:28:47');
INSERT INTO `chat_attachments` VALUES (2, 3, 17, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IMAGE', 'watch/chat/images/a470f881-4f8e-4178-b240-d6c4bba8d67e', 'webp', 'image/webp', '6_3a9714f785814a1b8d8a82d77dfb997e_master.webp', 125004, 1800, 1800, NULL, 'ATTACHED', 0, NULL, NULL, '2026-12-12 09:56:13', '2026-12-12 09:56:14');

-- ----------------------------
-- Table structure for chat_conversations
-- ----------------------------
DROP TABLE IF EXISTS `chat_conversations`;
CREATE TABLE `chat_conversations`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_staff_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'WAITING',
  `last_message_preview` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `last_message_at` datetime NULL DEFAULT NULL,
  `last_message_sender_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `closed_at` datetime NULL DEFAULT NULL,
  `closed_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `topic` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OTHER',
  `related_order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `related_product_id` bigint NULL DEFAULT NULL,
  `last_message_id` bigint NULL DEFAULT NULL,
  `customer_last_read_message_id` bigint NULL DEFAULT NULL,
  `support_last_read_message_id` bigint NULL DEFAULT NULL,
  `customer_unread_count` int NOT NULL DEFAULT 0,
  `support_unread_count` int NOT NULL DEFAULT 0,
  `assigned_at` datetime NULL DEFAULT NULL,
  `resolved_at` datetime NULL DEFAULT NULL,
  `resolved_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `open_marker` tinyint GENERATED ALWAYS AS (if(`status` = 'CLOSED',NULL,1)) STORED NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_chat_conv_customer_open`(`customer_id` ASC, `open_marker` ASC) USING BTREE,
  INDEX `idx_conversations_customer`(`customer_id` ASC) USING BTREE,
  INDEX `idx_conversations_staff`(`assigned_staff_id` ASC) USING BTREE,
  INDEX `idx_conversations_status`(`status` ASC) USING BTREE,
  INDEX `idx_conversations_last_msg`(`last_message_at` ASC) USING BTREE,
  INDEX `fk_chat_conv_closed_by`(`closed_by` ASC) USING BTREE,
  INDEX `fk_chat_conv_resolved_by`(`resolved_by` ASC) USING BTREE,
  INDEX `idx_chat_conv_status_activity`(`status` ASC, `last_message_at` ASC, `id` ASC) USING BTREE,
  INDEX `idx_chat_conv_staff_status_activity`(`assigned_staff_id` ASC, `status` ASC, `last_message_at` ASC, `id` ASC) USING BTREE,
  INDEX `idx_chat_conv_customer_status`(`customer_id` ASC, `status` ASC) USING BTREE,
  INDEX `idx_chat_conv_resolved_at`(`status` ASC, `resolved_at` ASC) USING BTREE,
  CONSTRAINT `fk_chat_conv_closed_by` FOREIGN KEY (`closed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_conv_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_conv_resolved_by` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_conv_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_chat_conv_status` CHECK (`status` in ('WAITING','IN_PROGRESS','RESOLVED','CLOSED','ACTIVE')),
  CONSTRAINT `chk_chat_conv_topic` CHECK (`topic` in ('PRODUCT','ORDER','WARRANTY','OTHER')),
  CONSTRAINT `chk_chat_conv_unread` CHECK (`customer_unread_count` >= 0 and `support_unread_count` >= 0)
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of chat_conversations
-- ----------------------------
INSERT INTO `chat_conversations` VALUES (1, 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'ACTIVE', '[Hình ảnh]', '2026-11-24 07:47:59', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, NULL, '2026-11-24 06:58:27', '2026-11-24 07:47:59', 'OTHER', NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, NULL, DEFAULT);
INSERT INTO `chat_conversations` VALUES (2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'WAITING', 'Tôi muốn tìm', '2026-11-24 07:48:42', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, NULL, '2026-11-24 07:48:26', '2026-11-24 07:48:42', 'OTHER', NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, NULL, DEFAULT);
INSERT INTO `chat_conversations` VALUES (3, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IN_PROGRESS', '[Hình ảnh]', '2026-12-12 09:56:14', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, NULL, '2026-12-12 05:07:05', '2026-12-12 09:56:17', 'PRODUCT', NULL, NULL, 17, 17, 17, 0, 0, '2026-12-12 05:08:18', NULL, NULL, DEFAULT);

-- ----------------------------
-- Table structure for chat_messages
-- ----------------------------
DROP TABLE IF EXISTS `chat_messages`;
CREATE TABLE `chat_messages`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint NOT NULL,
  `sender_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `message_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TEXT',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `attachment_url` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `client_message_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `sender_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `system_event` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_chat_msg_sender_client`(`sender_id` ASC, `client_message_id` ASC) USING BTREE,
  INDEX `idx_chat_msg_conversation`(`conversation_id` ASC) USING BTREE,
  INDEX `idx_chat_msg_sender`(`sender_id` ASC) USING BTREE,
  INDEX `idx_chat_msg_created_at`(`created_at` ASC) USING BTREE,
  INDEX `idx_chat_msg_client_id`(`client_message_id` ASC) USING BTREE,
  CONSTRAINT `fk_chat_msg_conversation` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_msg_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_chat_msg_type` CHECK (`message_type` in ('TEXT','IMAGE','VIDEO','SYSTEM')),
  CONSTRAINT `chk_chat_msg_sender_type` CHECK (`sender_type` is null or `sender_type` in ('CUSTOMER','STAFF','ADMIN','SYSTEM'))
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of chat_messages
-- ----------------------------
INSERT INTO `chat_messages` VALUES (1, 1, 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 'TEXT', 'Xin chào tôi muốn tìm sản phẩm A', NULL, 'ee18ee60-001a-4c0c-a4a5-d5caa352da82', '2026-11-24 06:58:42', NULL, NULL);
INSERT INTO `chat_messages` VALUES (2, 1, '1540e71d-4390-450e-885c-71921b6b9f3b', 'TEXT', 'Bạn đang muốn tìm hiểu về sản phẩm nào', NULL, '30d472cd-4f83-41fb-b9be-7dd93efd6a03', '2026-11-24 07:01:36', NULL, NULL);
INSERT INTO `chat_messages` VALUES (3, 1, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'TEXT', 'Xin chào tôi là nhận viên sẽ phụ trách', NULL, '5bc7d0cd-f264-4cf5-b2ca-2ef41d704e41', '2026-11-24 07:08:52', NULL, NULL);
INSERT INTO `chat_messages` VALUES (4, 1, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'TEXT', 'a', NULL, 'c71c9819-32be-4428-9158-b8cd24001ea5', '2026-11-24 07:47:42', NULL, NULL);
INSERT INTO `chat_messages` VALUES (5, 1, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IMAGE', '', 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795506226/watch/chat/2e1cc593-8238-4cd9-99e5-ac0d3e8bfc92.jpg', '0cdf09f3-68d8-417f-82d1-6e49b62385d0', '2026-11-24 07:47:59', NULL, NULL);
INSERT INTO `chat_messages` VALUES (6, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'TEXT', 'Hi', NULL, '8f5a47d9-1667-4d9b-9148-98fb393f808f', '2026-11-24 07:48:42', NULL, NULL);
INSERT INTO `chat_messages` VALUES (7, 3, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'TEXT', 'tôi muốn hỏi về hãng DW', NULL, '3f2ca7f7-8236-4412-a75c-7e95104cb222', '2026-12-12 05:07:05', 'CUSTOMER', NULL);
INSERT INTO `chat_messages` VALUES (8, 3, NULL, 'SYSTEM', 'Nhân viên hỗ trợ – Nhân viên A đã tiếp nhận cuộc hội thoại', NULL, NULL, '2026-12-12 05:08:18', 'SYSTEM', 'CONVERSATION_ASSIGNED');
INSERT INTO `chat_messages` VALUES (9, 3, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'TEXT', 'xin chào khách', NULL, '1fe76f42-a3d7-4d2b-94b9-ebc5e8dc2883', '2026-12-12 05:10:07', 'STAFF', NULL);
INSERT INTO `chat_messages` VALUES (10, 3, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IMAGE', NULL, NULL, '41f38d0c-b72e-410f-84e1-01b75ad0bfbe', '2026-12-12 05:28:47', 'STAFF', NULL);
INSERT INTO `chat_messages` VALUES (11, 3, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'TEXT', 'em gửi khách nha', NULL, 'cd839b37-de7d-4bfe-86c7-7608e9644f60', '2026-12-12 05:28:56', 'STAFF', NULL);
INSERT INTO `chat_messages` VALUES (12, 3, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'TEXT', 'oke', NULL, '45cf7798-178a-4763-a65c-2f97e525b5c8', '2026-12-12 05:29:20', 'CUSTOMER', NULL);
INSERT INTO `chat_messages` VALUES (13, 3, NULL, 'SYSTEM', 'Cuộc hội thoại đã được đánh dấu là đã giải quyết. Bạn có thể nhắn tiếp nếu cần hỗ trợ thêm.', NULL, NULL, '2026-12-12 05:30:42', 'SYSTEM', 'CONVERSATION_RESOLVED');
INSERT INTO `chat_messages` VALUES (14, 3, NULL, 'SYSTEM', 'Cuộc hội thoại đã được mở lại', NULL, NULL, '2026-12-12 09:54:49', 'SYSTEM', 'CONVERSATION_REOPENED');
INSERT INTO `chat_messages` VALUES (15, 3, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'TEXT', 'Tôi muốn hỏi về đơn 2134', NULL, '95202a44-9b91-4bd3-8949-060ca523fc2a', '2026-12-12 09:54:49', 'CUSTOMER', NULL);
INSERT INTO `chat_messages` VALUES (16, 3, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'TEXT', 'vâng cảm ơn vì đã liên hệ với chúng tôi', NULL, '9965d9d8-b15b-4ab0-a3f9-e99b2b787acb', '2026-12-12 09:55:58', 'STAFF', NULL);
INSERT INTO `chat_messages` VALUES (17, 3, '25b5b383-b077-46af-bf9b-e4bd17258d31', 'IMAGE', NULL, NULL, '00ae59ab-1177-4aee-8f28-b94234460b93', '2026-12-12 09:56:14', 'STAFF', NULL);

-- ----------------------------
-- Table structure for chat_status_history
-- ----------------------------
DROP TABLE IF EXISTS `chat_status_history`;
CREATE TABLE `chat_status_history`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint NOT NULL,
  `from_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `to_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `changed_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `changed_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_chat_status_hist_conv`(`conversation_id` ASC, `changed_at` ASC) USING BTREE,
  INDEX `fk_chat_status_hist_user`(`changed_by` ASC) USING BTREE,
  CONSTRAINT `fk_chat_status_hist_conv` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_chat_status_hist_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_chat_status_hist_values` CHECK (`to_status` in ('WAITING','IN_PROGRESS','RESOLVED','CLOSED') and (`from_status` is null or `from_status` in ('WAITING','IN_PROGRESS','RESOLVED','CLOSED','ACTIVE')))
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of chat_status_history
-- ----------------------------
INSERT INTO `chat_status_history` VALUES (1, 3, NULL, 'WAITING', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, '2026-12-12 05:07:05');
INSERT INTO `chat_status_history` VALUES (2, 3, 'WAITING', 'IN_PROGRESS', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-12 05:08:18');
INSERT INTO `chat_status_history` VALUES (3, 3, 'IN_PROGRESS', 'RESOLVED', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, '2026-12-12 05:30:42');
INSERT INTO `chat_status_history` VALUES (4, 3, 'RESOLVED', 'IN_PROGRESS', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'Khách hàng nhắn lại', '2026-12-12 09:54:49');

-- ----------------------------
-- Table structure for collections
-- ----------------------------
DROP TABLE IF EXISTS `collections`;
CREATE TABLE `collections`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `brand_id` bigint NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `image` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `public_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `slug`(`slug` ASC) USING BTREE,
  INDEX `fk_collections_brand`(`brand_id` ASC) USING BTREE,
  CONSTRAINT `fk_collections_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 19 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of collections
-- ----------------------------
INSERT INTO `collections` VALUES (1, 1, 'G-SHOCK', 'casio-g-shock', 'G-SHOCK là dòng đồng hồ nổi bật với thiết kế mạnh mẽ và cấu trúc chống va đập. Dòng sản phẩm có nhiều lựa chọn từ đồng hồ điện tử cơ bản đến các mẫu cao cấp tích hợp kết nối điện thoại, năng lượng mặt trời và nhiều tính năng tiện ích.', 'https://www.monawatch.com/cdn/shop/files/G-Shock_Collection_Mobile_Banner_2.webp?v=1775133700&width=1200', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `collections` VALUES (2, 1, 'EDIFICE', 'casio-edifice', 'EDIFICE mang phong cách thể thao kết hợp vẻ ngoài hiện đại và thanh lịch. Dòng sản phẩm có các mẫu đồng hồ kim, chronograph và những thiết kế sử dụng vật liệu tiên tiến, phù hợp với phong cách công sở và thường ngày.', 'https://www.monawatch.com/cdn/shop/files/Edifice_Collections_Banner.webp?v=1775211869&width=2400', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-23 03:51:50', NULL);
INSERT INTO `collections` VALUES (3, 1, 'CASIO Vintage', 'casio-vintage', 'CASIO Vintage lấy cảm hứng từ những thiết kế đồng hồ cổ điển, kết hợp kiểu dáng gọn gàng với các chức năng thời gian thiết thực. Dòng sản phẩm phù hợp với người yêu phong cách retro và tối giản.', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQC-zbLzuQjvGaMjTLc6ewy3Ovsets4lR0z-9uvTeq7UEHO05P79liCas&s=10', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `collections` VALUES (4, 1, 'BABY-GA', 'casio-baby-g', 'BABY-G là dòng đồng hồ có thiết kế trẻ trung, nhiều màu sắc và kiểu dáng đa dạng. Các mẫu sản phẩm hướng đến phong cách năng động, cá tính và nhu cầu sử dụng hằng ngày.', 'https://file.hstatic.net/1000122386/collection/share_fb_1200x630_-_baby-g_489732c76a0645dc99defb33c2590bf3.jpg', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-23 03:58:28', NULL);
INSERT INTO `collections` VALUES (5, 1, 'PRO TREK', 'casio-pro-trek', 'PRO TREK là dòng đồng hồ hướng đến các hoạt động ngoài trời, với những mẫu có tính năng hỗ trợ người dùng trong các chuyến đi và hoạt động khám phá thiên nhiên.', 'https://www.casio.com/content/casio/locales/vn/vi/products/watches/protrek/products/collection/prw-b1000/_jcr_content/root/responsivegrid/container_copy_78353/container_2106131580/image_copy.casiocoreimg.jpeg/1762231929378/kv.jpeg', 'ACTIVE', '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `collections` VALUES (6, 2, 'Classic', 'daniel-wellington-classic', 'Dòng Daniel Wellington Classic nổi bật với thiết kế mặt số tối giản, vỏ đồng hồ thanh lịch và dây đeo dễ phối hợp. Các phiên bản sử dụng dây da hoặc dây kim loại mang đến nhiều lựa chọn phong cách cho người sử dụng.', NULL, 'ACTIVE', '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `collections` VALUES (7, 2, 'Petite', 'daniel-wellington-petite', 'Dòng Daniel Wellington Petite có thiết kế mặt số nhỏ gọn, kết hợp với dây đeo kim loại dạng lưới hoặc các kiểu dây thanh lịch. Phong cách phù hợp với trang phục thường ngày và những dịp cần vẻ ngoài tinh tế.', NULL, 'ACTIVE', '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `collections` VALUES (8, 3, 'Seiko 5 Sports', 'seiko-5-sports', 'Seiko 5 Sports là dòng đồng hồ hướng đến phong cách thể thao năng động, kết hợp thiết kế mạnh mẽ với bộ máy cơ tự động. Các mẫu thuộc dòng này thường có mặt số dễ đọc, kim và cọc số nổi bật, cùng nhiều lựa chọn màu sắc và kiểu dây. Seiko 5 Sports phù hợp với người yêu thích đồng hồ cơ có vẻ ngoài trẻ trung, dễ phối với trang phục thường ngày.', NULL, 'ACTIVE', '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `collections` VALUES (9, 3, 'Presage', 'seiko-presage', 'Seiko Presage là dòng đồng hồ mang phong cách thanh lịch, lấy cảm hứng từ nghệ thuật và kỹ thuật chế tác đồng hồ Nhật Bản. Dòng sản phẩm nổi bật với mặt số được hoàn thiện tinh tế, bố cục cân đối và thiết kế phù hợp với môi trường công sở hoặc những dịp cần phong cách trang trọng. Presage kết hợp vẻ đẹp cổ điển với bộ máy cơ tự động, dành cho người yêu thích đồng hồ có tính thẩm mỹ cao.', NULL, 'ACTIVE', '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `collections` VALUES (10, 4, 'Eco-Drive Classic', 'citizen-eco-drive-classic', 'Dòng đồng hồ sử dụng công nghệ sạc ánh sáng không cần thay pin của Citizen.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (11, 4, 'Promaster', 'citizen-promaster', 'Dòng đồng hồ thể thao chuyên dụng dành cho lặn biển, hàng không và leo núi.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (12, 5, 'PRX', 'tissot-prx', 'Dòng đồng hồ phong cách integrated bracelet mang đậm chất retro thập niên 70.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (13, 5, 'Le Locle', 'tissot-le-locle', 'Dòng đồng hồ cơ mang phong cách Thụy Sĩ cổ điển, tinh tế và sang trọng.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (14, 6, 'Bambino', 'orient-bambino', 'Dòng đồng hồ dress watch kính cong vòm kinh điển nhất của Orient.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (15, 6, 'Mako & Ray', 'orient-mako-ray', 'Dòng đồng hồ lặn cơ học giá bình dân vô cùng thành công của Orient.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (16, 7, 'Khaki Field', 'hamilton-khaki-field', 'Đồng hồ phong cách quân đội mạnh mẽ, bền bỉ và giàu lịch sử.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (17, 8, 'Heritage', 'grand-seiko-heritage', 'Dòng sản phẩm thể hiện sự cân bằng hoàn hảo giữa thẩm mỹ Nhật Bản và kỹ thuật đỉnh cao.', NULL, 'ACTIVE', '2026-11-02 00:47:27', '2026-11-02 00:47:27', NULL);
INSERT INTO `collections` VALUES (18, 6, 'Basis', 'basis', 'Bộ sưu tập mới ra mắt mang phong cách độc đáo.', 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795406342/watch/collection/59323705-08ab-47fb-8cf8-2d445557c36c.webp', 'INACTIVE', '2026-11-23 04:03:17', '2026-11-23 04:03:17', 'watch/collection/59323705-08ab-47fb-8cf8-2d445557c36c');

-- ----------------------------
-- Table structure for email_verification_tokens
-- ----------------------------
DROP TABLE IF EXISTS `email_verification_tokens`;
CREATE TABLE `email_verification_tokens`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_email_verification_token_hash`(`token_hash` ASC) USING BTREE,
  INDEX `idx_email_verification_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_email_verification_expires_at`(`expires_at` ASC) USING BTREE,
  CONSTRAINT `fk_email_verification_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of email_verification_tokens
-- ----------------------------
INSERT INTO `email_verification_tokens` VALUES ('209f9d90-885f-4f85-bc7b-57b29e7a0f08', 'f528135d-a6b5-494b-b411-7eaa97de5fc4', 'ec98145994326c457fddc4caf566b1c02b0a32f2fd5111e34515841ae315502d', '2026-12-03 01:11:27', NULL, '2026-12-02 01:11:27');
INSERT INTO `email_verification_tokens` VALUES ('22a9c6e0-9ca2-450b-976c-6f41142ace9e', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 'f04a21a56a597e1a4970077f5c24567f0d3774aee86c655bd7d824c4dddc53d8', '2026-11-18 17:12:11', '2026-11-17 17:12:28', '2026-11-17 17:12:11');
INSERT INTO `email_verification_tokens` VALUES ('469141f9-9e95-4138-9640-be4525c7cf79', '838c6662-1dbc-4865-9b1e-d807825770fa', '906bbee359fc47cdd769d9f9faa7cca90047f791c60036371b847181282027ef', '2026-11-25 07:36:51', NULL, '2026-11-24 07:36:51');
INSERT INTO `email_verification_tokens` VALUES ('673b5b3b-9095-4caf-9b8d-84624ff12b9c', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '944ff13da36350c2547dc0403e246db087337070084aa001bbba1e39299cc7fa', '2026-12-13 00:53:44', '2026-12-12 00:54:16', '2026-12-12 00:53:44');
INSERT INTO `email_verification_tokens` VALUES ('7299da75-e799-49b6-b925-8d7dfb9be659', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f4309c275d7583d9676a1550a560887bc488e71347a0bc1fec1dd11350cd2d86', '2026-11-17 09:10:21', '2026-11-16 09:10:41', '2026-11-16 09:10:21');
INSERT INTO `email_verification_tokens` VALUES ('8a8367fc-4a64-4de8-b381-27281d1d6f5a', '53f76ed7-b2f2-40f9-a432-1317b7f5542d', '08c726a1be72508cf4b6dea3f4c46c5613de04c3a1e1a3987c30094884ea778e', '2026-12-13 00:36:56', NULL, '2026-12-12 00:36:56');
INSERT INTO `email_verification_tokens` VALUES ('9ee03c0b-31d3-4732-a041-18b3138a55c5', '39411a71-7a66-4f03-9263-9db7245eb1d9', 'aee46f875028bb93bfea767d6498bff2c838db683d43defc748cb9a256fae6e6', '2026-11-25 07:35:12', NULL, '2026-11-24 07:35:12');
INSERT INTO `email_verification_tokens` VALUES ('b0e3c1c4-146a-46a1-a1c7-3fded3aa51db', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'fbe13555b9f1ffa522da25b05ce0ac9991a2e5263984b37fe9f4956d002e0951', '2026-11-17 03:45:01', '2026-11-16 03:45:25', '2026-11-16 03:45:01');
INSERT INTO `email_verification_tokens` VALUES ('c7c91e62-9a33-4d44-b957-f9ed7faaf63f', '25b5b383-b077-46af-bf9b-e4bd17258d31', '2a736f4e54800c46f37ce7cf23e0e8d92f02d9edc9669e547252882658d1a953', '2026-11-17 09:09:03', '2026-11-16 09:09:40', '2026-11-16 09:09:03');
INSERT INTO `email_verification_tokens` VALUES ('cbe4c7aa-ae5e-4849-95f1-455dad8c42b3', '39411a71-7a66-4f03-9263-9db7245eb1d9', '670f02cb0cea2b620613c6e42fe99581b8f456fce34fe523dee380d4746c8bd1', '2026-12-13 01:14:24', '2026-12-12 01:14:46', '2026-12-12 01:14:24');
INSERT INTO `email_verification_tokens` VALUES ('ea0ac3a3-3d42-4828-a431-cff0c720028b', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', '390bc50704cc5fb516de0bb85357da7f5efd57359a521072cf1f7a873376fc79', '2026-12-13 01:05:27', '2026-12-12 01:08:56', '2026-12-12 01:05:27');
INSERT INTO `email_verification_tokens` VALUES ('f05209ea-245e-4b8c-b65d-3a95e1381834', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', '2368286015a92e1fdb3847e7b0fb29fdbe54522ef0910442c14e2020d6ccb5a2', '2026-12-13 01:07:26', NULL, '2026-12-12 01:07:26');

-- ----------------------------
-- Table structure for flyway_schema_history
-- ----------------------------
DROP TABLE IF EXISTS `flyway_schema_history`;
CREATE TABLE `flyway_schema_history`  (
  `installed_rank` int NOT NULL,
  `version` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `description` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `script` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` int NULL DEFAULT NULL,
  `installed_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT current_timestamp(),
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`) USING BTREE,
  INDEX `flyway_schema_history_s_idx`(`success` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of flyway_schema_history
-- ----------------------------
INSERT INTO `flyway_schema_history` VALUES (1, '1', 'create users', 'SQL', 'V1__create_users.sql', 82554121, 'root', '2026-11-15 23:35:51', 29, 1);
INSERT INTO `flyway_schema_history` VALUES (2, '2', 'create roles', 'SQL', 'V2__create_roles.sql', -1205793873, 'root', '2026-11-15 23:35:52', 37, 1);
INSERT INTO `flyway_schema_history` VALUES (3, '3', 'create permissions', 'SQL', 'V3__create_permissions.sql', 315894272, 'root', '2026-11-15 23:35:52', 25, 1);
INSERT INTO `flyway_schema_history` VALUES (4, '4', 'create user roles', 'SQL', 'V4__create_user_roles.sql', -393288480, 'root', '2026-11-15 23:35:52', 28, 1);
INSERT INTO `flyway_schema_history` VALUES (5, '5', 'create user permissions', 'SQL', 'V5__create_user_permissions.sql', -1120909206, 'root', '2026-11-15 23:35:52', 28, 1);
INSERT INTO `flyway_schema_history` VALUES (6, '6', 'create staff profiles', 'SQL', 'V6__create_staff_profiles.sql', 1982538983, 'root', '2026-11-15 23:35:52', 25, 1);
INSERT INTO `flyway_schema_history` VALUES (7, '7', 'create user sessions', 'SQL', 'V7__create_user_sessions.sql', -854227303, 'root', '2026-11-15 23:35:52', 23, 1);
INSERT INTO `flyway_schema_history` VALUES (8, '8', 'create refresh tokens', 'SQL', 'V8__create_refresh_tokens.sql', -1961452041, 'root', '2026-11-15 23:35:52', 31, 1);
INSERT INTO `flyway_schema_history` VALUES (9, '9', 'create email verification tokens', 'SQL', 'V9__create_email_verification_tokens.sql', -2021495168, 'root', '2026-11-15 23:35:52', 20, 1);
INSERT INTO `flyway_schema_history` VALUES (10, '10', 'create password reset tokens', 'SQL', 'V10__create_password_reset_tokens.sql', 1198473249, 'root', '2026-11-15 23:35:52', 24, 1);
INSERT INTO `flyway_schema_history` VALUES (11, '11', 'create security events', 'SQL', 'V11__create_security_events.sql', 523645570, 'root', '2026-11-15 23:35:52', 28, 1);
INSERT INTO `flyway_schema_history` VALUES (12, '12', 'create product', 'SQL', 'V12__create_product.sql', 712654476, 'root', '2026-11-15 23:35:52', 198, 1);
INSERT INTO `flyway_schema_history` VALUES (13, '13', 'create product variant', 'SQL', 'V13__create_product_variant.sql', -1497659280, 'root', '2026-11-15 23:35:52', 166, 1);
INSERT INTO `flyway_schema_history` VALUES (14, '14', 'create specification product', 'SQL', 'V14__create_specification_product.sql', 668097662, 'root', '2026-11-15 23:35:52', 57, 1);
INSERT INTO `flyway_schema_history` VALUES (15, '15', 'create warranty policies serials', 'SQL', 'V15__create_warranty_policies_serials.sql', -1335582323, 'root', '2026-11-15 23:35:53', 50, 1);
INSERT INTO `flyway_schema_history` VALUES (16, '16', 'add inventory indexs', 'SQL', 'V16__add_inventory_indexs.sql', -746166770, 'root', '2026-11-16 22:50:43', 77, 1);
INSERT INTO `flyway_schema_history` VALUES (17, '17', 'create chat tables', 'SQL', 'V17__create_chat_tables.sql', 532807673, 'root', '2026-11-24 13:42:27', 118, 1);
INSERT INTO `flyway_schema_history` VALUES (18, '18', 'create carts', 'SQL', 'V18__create_carts.sql', 815568050, 'root', '2026-11-28 18:07:27', 41, 1);
INSERT INTO `flyway_schema_history` VALUES (19, '19', 'create orders', 'SQL', 'V19__create_orders.sql', 146347600, 'root', '2026-11-29 08:33:04', 39, 1);
INSERT INTO `flyway_schema_history` VALUES (20, '20', 'create order items', 'SQL', 'V20__create_order_items.sql', -592122240, 'root', '2026-11-29 08:33:04', 32, 1);
INSERT INTO `flyway_schema_history` VALUES (21, '21', 'create payments', 'SQL', 'V21__create_payments.sql', -815403674, 'root', '2026-11-29 08:33:04', 25, 1);
INSERT INTO `flyway_schema_history` VALUES (22, '22', 'create shipments', 'SQL', 'V22__create_shipments.sql', -1613233120, 'root', '2026-11-29 08:33:04', 24, 1);
INSERT INTO `flyway_schema_history` VALUES (23, '23', 'create order status history', 'SQL', 'V23__create_order_status_history.sql', -2042890018, 'root', '2026-11-29 08:33:04', 33, 1);
INSERT INTO `flyway_schema_history` VALUES (24, '24', 'create order item serials', 'SQL', 'V24__create_order_item_serials.sql', -1209707844, 'root', '2026-11-29 08:33:04', 50, 1);
INSERT INTO `flyway_schema_history` VALUES (25, '25', 'update serial numbers', 'SQL', 'V25__update_serial_numbers.sql', -974655385, 'root', '2026-11-29 08:33:04', 17, 1);
INSERT INTO `flyway_schema_history` VALUES (26, '26', 'update inventory transactions', 'SQL', 'V26__update_inventory_transactions.sql', 259326915, 'root', '2026-11-29 08:38:36', 72, 1);
INSERT INTO `flyway_schema_history` VALUES (27, '27', 'add order item serial audit', 'SQL', 'V27__add_order_item_serial_audit.sql', 1716717786, 'root', '2026-11-30 18:13:19', 68, 1);
INSERT INTO `flyway_schema_history` VALUES (28, '28', 'enhance shipment lifecycle', 'SQL', 'V28__enhance_shipment_lifecycle.sql', 1042674127, 'root', '2026-12-02 02:35:03', 213, 1);
INSERT INTO `flyway_schema_history` VALUES (29, '29', 'delivery completion', 'SQL', 'V29__delivery_completion.sql', -365546485, 'root', '2026-12-04 00:21:36', 31, 1);
INSERT INTO `flyway_schema_history` VALUES (30, '30', 'return inspection', 'SQL', 'V30__return_inspection.sql', 1000760115, 'root', '2026-12-04 02:02:38', 40, 1);
INSERT INTO `flyway_schema_history` VALUES (31, '31', 'shipment reconciliation', 'SQL', 'V31__shipment_reconciliation.sql', -1734340037, 'root', '2026-12-06 14:29:40', 40, 1);
INSERT INTO `flyway_schema_history` VALUES (32, '32', 'payment reconciliation', 'SQL', 'V32__payment_reconciliation.sql', 1738836536, 'root', '2026-12-06 16:22:53', 26, 1);
INSERT INTO `flyway_schema_history` VALUES (33, '33', 'create payment refunds', 'SQL', 'V33__create_payment_refunds.sql', 1400046498, 'root', '2026-12-06 18:51:09', 59, 1);
INSERT INTO `flyway_schema_history` VALUES (34, '34', 'enhance payment refunds', 'SQL', 'V34__enhance_payment_refunds.sql', 998282788, 'root', '2026-12-07 02:44:20', 80, 1);
INSERT INTO `flyway_schema_history` VALUES (35, '35', 'create order return requests', 'SQL', 'V35__create_order_return_requests.sql', -1161717054, 'root', '2026-12-09 00:40:30', 48, 1);
INSERT INTO `flyway_schema_history` VALUES (36, '36', 'return waybill', 'SQL', 'V36__return_waybill.sql', 86382301, 'root', '2026-12-09 01:36:04', 126, 1);
INSERT INTO `flyway_schema_history` VALUES (37, '37', 'return waybill submission time', 'SQL', 'V37__return_waybill_submission_time.sql', 2022530653, 'root', '2026-12-09 01:41:12', 17, 1);
INSERT INTO `flyway_schema_history` VALUES (38, '38', 'create product reviews', 'SQL', 'V38__create_product_reviews.sql', 1610324669, 'root', '2026-12-09 02:58:53', 65, 1);
INSERT INTO `flyway_schema_history` VALUES (39, '39', 'create stock receipts', 'SQL', 'V39__create_stock_receipts.sql', -1667436805, 'root', '2026-12-09 05:43:36', 139, 1);
INSERT INTO `flyway_schema_history` VALUES (40, '40', 'create wishlist items', 'SQL', 'V40__create_wishlist_items.sql', -725320229, 'root', '2026-12-10 02:39:46', 141, 1);
INSERT INTO `flyway_schema_history` VALUES (41, '41', 'add user avatar url', 'SQL', 'V41__add_user_avatar_url.sql', -404102919, 'root', '2026-12-10 04:00:37', 47, 1);
INSERT INTO `flyway_schema_history` VALUES (42, '42', 'fix temporary lockout', 'SQL', 'V42__fix_temporary_lockout.sql', -1637175700, 'root', '2026-12-12 00:31:11', 190, 1);
INSERT INTO `flyway_schema_history` VALUES (43, '43', 'harden password reset otp', 'SQL', 'V43__harden_password_reset_otp.sql', 832606917, 'root', '2026-12-12 00:31:11', 40, 1);
INSERT INTO `flyway_schema_history` VALUES (44, '44', 'add google subject to users', 'SQL', 'V44__add_google_subject_to_users.sql', 1674659058, 'root', '2026-12-12 01:37:42', 155, 1);
INSERT INTO `flyway_schema_history` VALUES (45, '45', 'add facebook subject to users', 'SQL', 'V45__add_facebook_subject_to_users.sql', 1715545882, 'root', '2026-12-12 02:26:39', 184, 1);
INSERT INTO `flyway_schema_history` VALUES (46, '46', 'chat support enhancements', 'SQL', 'V46__chat_support_enhancements.sql', 192477554, 'root', '2026-12-12 04:53:24', 292, 1);
INSERT INTO `flyway_schema_history` VALUES (47, '47', 'chat integrity constraints', 'SQL', 'V47__chat_integrity_constraints.sql', -890581297, 'root', '2026-12-12 09:13:51', 332, 1);

-- ----------------------------
-- Table structure for inventory_transactions
-- ----------------------------
DROP TABLE IF EXISTS `inventory_transactions`;
CREATE TABLE `inventory_transactions`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `variant_id` bigint NOT NULL,
  `type` enum('IMPORT','SALE','RETURN','ADJUSTMENT','DAMAGED','RESERVE','RELEASE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_by` bigint NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `receipt_id` bigint NULL DEFAULT NULL,
  `serial_id` bigint NULL DEFAULT NULL,
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `stock_before` int NULL DEFAULT NULL,
  `stock_after` int NULL DEFAULT NULL,
  `reserved_before` int NULL DEFAULT NULL,
  `reserved_after` int NULL DEFAULT NULL,
  `actor_user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_inventory_variant_created`(`variant_id` ASC, `created_at` ASC) USING BTREE,
  INDEX `fk_inventory_tx_serial`(`serial_id` ASC) USING BTREE,
  INDEX `fk_inventory_actor`(`actor_user_id` ASC) USING BTREE,
  INDEX `idx_inventory_order`(`order_id` ASC) USING BTREE,
  INDEX `fk_inventory_receipt`(`receipt_id` ASC) USING BTREE,
  CONSTRAINT `fk_inventory_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_inventory_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_inventory_receipt` FOREIGN KEY (`receipt_id`) REFERENCES `stock_receipts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_inventory_tx_serial` FOREIGN KEY (`serial_id`) REFERENCES `serial_numbers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_inventory_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_inventory_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `chk_inventory_stock_snapshot` CHECK (`stock_before` is null and `stock_after` is null and `reserved_before` is null and `reserved_after` is null or `stock_before` is not null and `stock_after` is not null and `reserved_before` is not null and `reserved_after` is not null and `stock_before` >= 0 and `stock_after` >= 0 and `reserved_before` >= 0 and `reserved_after` >= 0 and `reserved_before` <= `stock_before` and `reserved_after` <= `stock_after`)
) ENGINE = InnoDB AUTO_INCREMENT = 98 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of inventory_transactions
-- ----------------------------
INSERT INTO `inventory_transactions` VALUES (1, 1, 'IMPORT', 8, 'Nhập kho ban đầu | SEED; CASIO-IMPORT-001', NULL, '2026-11-02 00:10:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (2, 2, 'IMPORT', 12, 'Nhập kho ban đầu | SEED; CASIO-IMPORT-002', NULL, '2026-11-02 00:10:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (3, 3, 'IMPORT', 5, 'Nhập kho ban đầu | SEED; CASIO-IMPORT-003', NULL, '2026-11-02 00:10:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (4, 4, 'IMPORT', 20, 'Nhập kho ban đầu | SEED; CASIO-IMPORT-004', NULL, '2026-11-02 00:10:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (5, 5, 'IMPORT', 6, 'Nhập kho ban đầu | SEED; CASIO-IMPORT-005', NULL, '2026-11-02 00:10:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (6, 6, 'IMPORT', 10, 'Nhập kho ban đầu | SEED; DW-IMPORT-001', NULL, '2026-11-02 00:10:29', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (7, 7, 'IMPORT', 8, 'Nhập kho ban đầu | SEED; DW-IMPORT-002', NULL, '2026-11-02 00:10:29', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (8, 8, 'IMPORT', 12, 'Nhập kho ban đầu | SEED; DW-IMPORT-003', NULL, '2026-11-02 00:10:29', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (9, 9, 'IMPORT', 9, 'Nhập kho ban đầu | SEED; DW-IMPORT-004', NULL, '2026-11-02 00:10:29', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (10, 10, 'IMPORT', 10, 'Nhập kho dữ liệu mẫu | SEED; SEIKO-IMPORT-001', NULL, '2026-11-02 00:10:32', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (11, 11, 'IMPORT', 8, 'Nhập kho dữ liệu mẫu | SEED; SEIKO-IMPORT-002', NULL, '2026-11-02 00:10:32', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (12, 12, 'IMPORT', 6, 'Nhập kho dữ liệu mẫu | SEED; SEIKO-IMPORT-003', NULL, '2026-11-02 00:10:32', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (13, 13, 'IMPORT', 5, 'Nhập kho dữ liệu mẫu | SEED; SEIKO-IMPORT-004', NULL, '2026-11-02 00:10:32', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (14, 14, 'IMPORT', 15, 'Nhập kho ban đầu | SEED; IMPORT-014', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (15, 15, 'IMPORT', 8, 'Nhập kho ban đầu | SEED; IMPORT-015', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (16, 16, 'IMPORT', 10, 'Nhập kho ban đầu | SEED; IMPORT-016', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (17, 17, 'IMPORT', 6, 'Nhập kho ban đầu | SEED; IMPORT-017', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (18, 18, 'IMPORT', 12, 'Nhập kho ban đầu | SEED; IMPORT-018', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (19, 19, 'IMPORT', 20, 'Nhập kho ban đầu | SEED; IMPORT-019', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (20, 20, 'IMPORT', 14, 'Nhập kho ban đầu | SEED; IMPORT-020', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (21, 21, 'IMPORT', 10, 'Nhập kho ban đầu | SEED; IMPORT-021', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (22, 22, 'IMPORT', 7, 'Nhập kho ban đầu | SEED; IMPORT-022', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (23, 23, 'IMPORT', 9, 'Nhập kho ban đầu | SEED; IMPORT-023', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (24, 24, 'IMPORT', 25, 'Nhập kho ban đầu | SEED; IMPORT-024', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (25, 25, 'IMPORT', 18, 'Nhập kho ban đầu | SEED; IMPORT-025', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (26, 26, 'IMPORT', 15, 'Nhập kho ban đầu | SEED; IMPORT-026', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (27, 27, 'IMPORT', 8, 'Nhập kho ban đầu | SEED; IMPORT-027', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (28, 28, 'IMPORT', 5, 'Nhập kho ban đầu | SEED; IMPORT-028', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (29, 29, 'IMPORT', 2, 'Nhập kho ban đầu | SEED; IMPORT-029', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (30, 30, 'IMPORT', 5, 'Nhập kho ban đầu | SEED; IMPORT-030', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (31, 31, 'IMPORT', 11, 'Nhập kho ban đầu | SEED; IMPORT-031', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (32, 32, 'IMPORT', 14, 'Nhập kho ban đầu | SEED; IMPORT-032', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (33, 33, 'IMPORT', 7, 'Nhập kho ban đầu | SEED; IMPORT-033', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (34, 34, 'IMPORT', 6, 'Nhập kho ban đầu | SEED; IMPORT-034', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (35, 35, 'IMPORT', 9, 'Nhập kho ban đầu | SEED; IMPORT-035', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (36, 36, 'IMPORT', 4, 'Nhập kho ban đầu | SEED; IMPORT-036', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (37, 37, 'IMPORT', 5, 'Nhập kho ban đầu | SEED; IMPORT-037', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (38, 38, 'IMPORT', 2, 'Nhập kho ban đầu | SEED; IMPORT-038', NULL, '2026-11-02 00:59:16', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (39, 39, 'IMPORT', 10, 'Nhập kho ban đầu | DW-CLASSIC-36-BLACK', NULL, '2026-11-16 01:38:57', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (40, 40, 'IMPORT', 8, 'Nhập kho ban đầu | DW-CLASSIC-36-BROWN', NULL, '2026-11-16 01:38:57', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (41, 41, 'IMPORT', 12, 'Nhập kho ban đầu | DW-CLASSIC-40-BLACK', NULL, '2026-11-16 01:38:57', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (42, 42, 'IMPORT', 9, 'Nhập kho ban đầu | DW-CLASSIC-40-BROWN', NULL, '2026-11-16 01:38:57', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `inventory_transactions` VALUES (43, 8, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261130-6E5E184AB94D42C6B58B2E1D1F9A8FC5', NULL, '2026-11-30 16:25:28', NULL, NULL, '1ed04d34-2830-42cd-9e1c-3b6c701ac0cd', 12, 12, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (44, 2, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-C886ACB78397482E84D19054FA0DAB11', NULL, '2026-12-01 02:09:09', NULL, NULL, '4ef627ec-a656-43f2-b019-ac532c4f22a5', 12, 12, 0, 1, 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01');
INSERT INTO `inventory_transactions` VALUES (45, 4, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-9142A008286F42A5AC7EF30A822E6760', NULL, '2026-12-01 02:34:56', NULL, NULL, 'd1d05939-118c-4f16-a75a-cddc65bfd3d9', 20, 20, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (46, 14, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-57DC6679932942A093CA7E1C8D342159', NULL, '2026-12-01 02:38:10', NULL, NULL, '4f6409e6-f5c6-49c8-9ae9-e220173a94e9', 15, 15, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (47, 31, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-2E6241CC70BF447791A078F8F6BA4BEC', NULL, '2026-12-01 03:08:27', NULL, NULL, '1a0ad771-75bd-4ad4-9421-6e38b0c7d1d1', 11, 11, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (48, 18, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-5DC730CA85024E66BF3774481D9DD0FA', NULL, '2026-12-01 03:20:11', NULL, NULL, 'c0267a53-b4ce-44ca-bb13-de5505cac3b1', 12, 12, 0, 1, 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01');
INSERT INTO `inventory_transactions` VALUES (49, 31, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-C41FF71CBFFC436CA785517A1F5659E6', NULL, '2026-12-01 03:29:56', NULL, NULL, '433b8cd4-ecca-461a-86db-248f7784af4f', 11, 11, 1, 2, 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01');
INSERT INTO `inventory_transactions` VALUES (50, 2, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-3F76E92E9A4F42008CA4DF0C611EC1A9', NULL, '2026-12-01 10:40:56', NULL, NULL, '19d54526-e442-43cc-8927-bf75a7277fb5', 12, 12, 1, 2, 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01');
INSERT INTO `inventory_transactions` VALUES (51, 4, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-36EC75D7B8FE4516AB5A72238B6FECB4', NULL, '2026-12-01 10:58:03', NULL, NULL, 'b89fa637-d8e9-4e52-a41e-7e277a37fb50', 20, 20, 1, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (52, 8, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-FAD905B5A21E49BDB4CEC1907684205F', NULL, '2026-12-01 11:43:32', NULL, NULL, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 12, 12, 1, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (53, 9, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-A0F4202291D44EF798085822F270A271', NULL, '2026-12-01 23:07:18', NULL, NULL, 'a7139e45-a1cd-462a-bd68-bc980ce82911', 9, 9, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (54, 41, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-0965F45AD98B476298B50C8AD664A273', NULL, '2026-12-01 23:09:42', NULL, NULL, 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 12, 12, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (55, 9, 'RELEASE', 1, 'Đặt nhầm sản phẩm', NULL, '2026-12-01 23:15:35', NULL, NULL, 'a7139e45-a1cd-462a-bd68-bc980ce82911', 9, 9, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (56, 41, 'RELEASE', 1, 'Thời gian giao hàng không phù hợp', NULL, '2026-12-01 23:16:15', NULL, NULL, 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 12, 12, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (57, 33, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261201-B637B546274A41BCA54564B7C8F29A21', NULL, '2026-12-01 23:17:28', NULL, NULL, 'afd6a898-e696-4614-9553-78ba36375d57', 7, 7, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (58, 33, 'RELEASE', 1, 'Thông tin đơn hàng không hợp lệ', NULL, '2026-12-01 23:18:03', NULL, NULL, 'afd6a898-e696-4614-9553-78ba36375d57', 7, 7, 1, 0, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (59, 8, 'RELEASE', 1, 'Giao không kịp', NULL, '2026-12-01 23:18:43', NULL, NULL, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 12, 12, 2, 1, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (60, 35, 'RESERVE', 2, 'Giữ hàng cho đơn ORD-20261202-FEBB690615F14B17B414DCE22717F48D', NULL, '2026-12-02 01:13:13', NULL, NULL, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 9, 9, 0, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (61, 35, 'RELEASE', 2, 'Không thể đáp ứng yêu cầu giao hàng', NULL, '2026-12-02 01:17:57', NULL, NULL, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 9, 9, 2, 0, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (62, 37, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261202-4BB5669E484E46BAA549897082DED048', NULL, '2026-12-02 03:36:29', NULL, NULL, 'afeda528-7d9f-4503-8228-c731689ebf87', 5, 5, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (63, 37, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261202-4BB5669E484E46BAA549897082DED048', NULL, '2026-12-02 08:46:08', NULL, NULL, 'afeda528-7d9f-4503-8228-c731689ebf87', 5, 4, 1, 0, NULL);
INSERT INTO `inventory_transactions` VALUES (64, 31, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261204-0C5AC9AC94CB419B8179ED7F49D1A274', NULL, '2026-12-04 01:17:36', NULL, NULL, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 11, 11, 2, 3, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (65, 31, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261204-0C5AC9AC94CB419B8179ED7F49D1A274', NULL, '2026-12-04 01:22:07', NULL, NULL, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 11, 10, 3, 2, NULL);
INSERT INTO `inventory_transactions` VALUES (66, 31, 'RESERVE', 2, 'Giữ hàng cho đơn ORD-20261204-6180FA5BAECD45F0B380A2AD173DE595', NULL, '2026-12-04 02:17:15', NULL, NULL, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 10, 10, 2, 4, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (67, 31, 'SALE', 2, 'Xuất hàng cho đơn ORD-20261204-6180FA5BAECD45F0B380A2AD173DE595', NULL, '2026-12-04 02:21:49', NULL, NULL, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 10, 8, 4, 2, NULL);
INSERT INTO `inventory_transactions` VALUES (68, 31, 'RETURN', 2, 'Kiểm nhận đủ sản phẩm, đủ điều kiện bán lại', NULL, '2026-12-04 02:45:50', NULL, NULL, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 8, 10, 2, 2, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (69, 35, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-031D94457B7D4F08B26A53FF74C9534A', NULL, '2026-12-06 12:55:47', NULL, NULL, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 9, 9, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (70, 35, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261206-031D94457B7D4F08B26A53FF74C9534A', NULL, '2026-12-06 13:08:49', NULL, NULL, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 9, 8, 1, 0, NULL);
INSERT INTO `inventory_transactions` VALUES (71, 36, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-BCE8515E09B54A87BF0785D030FA4D84', NULL, '2026-12-06 13:16:51', NULL, NULL, '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 4, 4, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (72, 33, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-89BB9F0983BC45E3A3A4A9606EB883BC', NULL, '2026-12-06 13:22:41', NULL, NULL, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 7, 7, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (73, 33, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261206-89BB9F0983BC45E3A3A4A9606EB883BC', NULL, '2026-12-06 13:36:42', NULL, NULL, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 7, 6, 1, 0, NULL);
INSERT INTO `inventory_transactions` VALUES (74, 34, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-BFCC7EC506654852971CC4CAC199D1F2', NULL, '2026-12-06 15:05:31', NULL, NULL, '938478a1-58fd-4796-958e-d65c5d54c41a', 6, 6, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (75, 36, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-87407E8A30D743D78A1A38BEB2D6121E', NULL, '2026-12-06 16:33:02', NULL, NULL, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 4, 4, 1, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (76, 35, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-D5F24DCFB5AD443ABF6061C7DB80153E', NULL, '2026-12-06 17:14:54', NULL, NULL, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 8, 8, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (77, 35, 'RELEASE', 1, 'Muốn thay đổi thông tin đơn hàng', NULL, '2026-12-06 18:52:17', NULL, NULL, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 8, 8, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (78, 3, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-1E9D25E97FDF4B95AACE008261D9CDD1', NULL, '2026-12-06 18:59:57', NULL, NULL, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 5, 5, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (79, 3, 'RELEASE', 1, 'Thay đổi nhu cầu mua hàng', NULL, '2026-12-06 19:01:38', NULL, NULL, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 5, 5, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (80, 5, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-1859A9984E72463081B8C48EBFFFD7D8', NULL, '2026-12-06 19:14:19', NULL, NULL, '91fc9ee6-ea55-4126-87df-ea269715bbaa', 6, 6, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (81, 5, 'RELEASE', 1, 'Thay đổi nhu cầu mua hàng', NULL, '2026-12-06 19:15:50', NULL, NULL, '91fc9ee6-ea55-4126-87df-ea269715bbaa', 6, 6, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (82, 31, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-06288F056FC64F5E90DDF36A7C100EEF', NULL, '2026-12-06 19:19:26', NULL, NULL, '3a172527-9c20-4f0a-918d-c8b008a0a46b', 10, 10, 2, 3, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (83, 31, 'RELEASE', 1, 'Thời gian giao hàng không phù hợp', NULL, '2026-12-06 19:20:22', NULL, NULL, '3a172527-9c20-4f0a-918d-c8b008a0a46b', 10, 10, 3, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (84, 19, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261206-098EB40D8C3249EEB908B6AE698842D2', NULL, '2026-12-06 20:06:17', NULL, NULL, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 20, 20, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (85, 38, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261207-E45CFCFC7F88427C8FA05F208AA8BB63', NULL, '2026-12-07 02:52:32', NULL, NULL, 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 2, 2, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (86, 38, 'RELEASE', 1, 'Muốn thay đổi thông tin đơn hàng', NULL, '2026-12-07 02:52:59', NULL, NULL, 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 2, 2, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (87, 39, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261207-47A92C59B5A741118E802E87197E97F8', NULL, '2026-12-07 02:55:12', NULL, NULL, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 10, 10, 0, 1, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (88, 39, 'RELEASE', 1, 'Thay đổi nhu cầu mua hàng', NULL, '2026-12-07 02:56:43', NULL, NULL, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 10, 10, 1, 0, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (89, 19, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261206-098EB40D8C3249EEB908B6AE698842D2', NULL, '2026-12-09 00:58:55', NULL, NULL, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 20, 19, 1, 0, NULL);
INSERT INTO `inventory_transactions` VALUES (90, 36, 'SALE', 1, 'Xuất hàng cho đơn ORD-20261206-87407E8A30D743D78A1A38BEB2D6121E', NULL, '2026-12-09 01:50:22', NULL, NULL, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 4, 3, 2, 1, NULL);
INSERT INTO `inventory_transactions` VALUES (91, 36, 'RETURN', 1, 'Đủ điều kiện', NULL, '2026-12-09 02:35:42', NULL, NULL, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 3, 4, 1, 1, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (92, 40, 'RESERVE', 2, 'Giữ hàng cho đơn ORD-20261209-12C2632FE5EC413FA5E0AFF09A33F22B', NULL, '2026-12-09 04:36:26', NULL, NULL, '6ae8a89f-49a0-4a16-91b7-42a8e48898f9', 8, 8, 0, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (93, 15, 'RESERVE', 2, 'Giữ hàng cho đơn ORD-20261209-BD5B4C4F41524F09886E351A14AD224B', NULL, '2026-12-09 04:39:45', NULL, NULL, 'aa86488f-f3d1-4115-b231-d2ac6f2e96a4', 8, 8, 0, 2, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f');
INSERT INTO `inventory_transactions` VALUES (94, 44, 'IMPORT', 2, NULL, NULL, '2026-12-09 06:17:00', 1, NULL, NULL, 0, 2, 0, 0, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (95, 31, 'IMPORT', 3, NULL, NULL, '2026-12-09 06:17:00', 1, NULL, NULL, 10, 13, 2, 2, '1540e71d-4390-450e-885c-71921b6b9f3b');
INSERT INTO `inventory_transactions` VALUES (96, 8, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261212-5C83F1CE6D8A49178F203A9C892B1944', NULL, '2026-12-12 01:53:30', NULL, NULL, '6a315d89-144c-4849-bd63-e227d94b8e64', 12, 12, 1, 2, '69dba26d-cf24-4768-b581-176c3c45cae9');
INSERT INTO `inventory_transactions` VALUES (97, 38, 'RESERVE', 1, 'Giữ hàng cho đơn ORD-20261212-C4240EF80F2C4BAFBE0A4B38D5D9B68C', NULL, '2026-12-12 09:59:01', NULL, NULL, '502076e6-6fbb-4686-acc8-8a32e7af4ad2', 2, 2, 0, 1, 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d');

-- ----------------------------
-- Table structure for movements
-- ----------------------------
DROP TABLE IF EXISTS `movements`;
CREATE TABLE `movements`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `manufacturer` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `power_reserve` int NULL DEFAULT NULL,
  `jewel_count` int NULL DEFAULT NULL,
  `frequency` int NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of movements
-- ----------------------------
INSERT INTO `movements` VALUES (1, 'Quartz Digital', 'QUARTZ', 'Casio', NULL, 0, 32768, 'Bộ máy quartz điều khiển màn hình điện tử, phù hợp với đồng hồ hiển thị số và các chức năng thời gian tiện ích.', '2026-11-02 00:10:22', '2026-11-23 05:20:59');
INSERT INTO `movements` VALUES (2, 'Quartz Analog', 'QUARTZ', 'Casio', NULL, NULL, NULL, 'Bộ máy quartz vận hành kim đồng hồ, được sử dụng trong các mẫu đồng hồ kim với khả năng hiển thị thời gian rõ ràng.', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `movements` VALUES (3, 'Solar Quartz', 'SOLAR', 'Casio', NULL, NULL, NULL, 'Bộ máy quartz sử dụng năng lượng ánh sáng để hỗ trợ hoạt động của đồng hồ.', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `movements` VALUES (4, 'Automatic Mechanical', 'AUTOMATIC', 'Casio', NULL, NULL, NULL, 'Bộ máy cơ tự động, vận hành dựa trên cơ chế chuyển động của cổ tay người đeo.', '2026-11-02 00:10:22', '2026-11-02 00:10:22');
INSERT INTO `movements` VALUES (5, 'Manual Hand-Wound H-50', 'MANUAL', 'Hamilton', NULL, NULL, NULL, 'Bộ máy cơ lên dây bằng tay tích hợp thời gian trữ cót lên đến 80 giờ.', '2026-11-02 00:47:32', '2026-11-02 00:47:32');
INSERT INTO `movements` VALUES (6, 'Seiko Kinetic 5J22', 'KINETIC', 'Seiko', NULL, NULL, NULL, 'Bộ máy kết hợp cơ học và thạch anh, chuyển động cổ tay để sạc pin tích trữ.', '2026-11-02 00:47:32', '2026-11-02 00:47:32');
INSERT INTO `movements` VALUES (7, 'Grand Seiko Spring Drive 9R65', 'SPRING_DRIVE', 'Grand Seiko', NULL, NULL, NULL, 'Bộ máy độc quyền kết hợp năng lượng dây cót cơ học với sự chính xác tuyệt đối của thạch anh.', '2026-11-02 00:47:32', '2026-11-02 00:47:32');
INSERT INTO `movements` VALUES (8, 'Citizen Eco-Drive E111', 'SOLAR', 'Citizen', NULL, NULL, NULL, 'Bộ máy hấp thụ năng lượng từ mọi nguồn ánh sáng tự nhiên và nhân tạo.', '2026-11-02 00:47:32', '2026-11-02 00:47:32');
INSERT INTO `movements` VALUES (9, 'Powermatic 80', 'AUTOMATIC', 'ETA / Tissot', NULL, NULL, NULL, 'Bộ máy cơ tự động Thụy Sĩ có khả năng trữ cót ấn tượng lên đến 80 giờ.', '2026-11-02 00:47:32', '2026-11-02 00:47:32');
INSERT INTO `movements` VALUES (10, 'Cal.G011 (Citizen Miyota G011)', 'QUARTZ', 'Citizen (Miyota Japan)', NULL, NULL, NULL, 'Máy pin thạch anh (Quartz) Nhật Bản 3 kim cơ bản, thiết kế mỏng nhẹ chuyên dụng cho đồng hồ nữ.', '2026-11-22 15:59:39', '2026-11-22 15:59:39');

-- ----------------------------
-- Table structure for order_item_serials
-- ----------------------------
DROP TABLE IF EXISTS `order_item_serials`;
CREATE TABLE `order_item_serials`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_item_id` bigint NOT NULL,
  `serial_number_id` bigint NOT NULL,
  `variant_id` bigint NOT NULL,
  `assigned_at` datetime NOT NULL DEFAULT current_timestamp(),
  `released_at` datetime NULL DEFAULT NULL,
  `release_reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `active_serial_id` bigint GENERATED ALWAYS AS (case when `released_at` is null then `serial_number_id` else NULL end) STORED NULL,
  `assigned_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `released_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `warranty_start_date` date NULL DEFAULT NULL,
  `warranty_end_date` date NULL DEFAULT NULL,
  `return_disposition` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `warranty_revoked_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_order_item_active_serial`(`active_serial_id` ASC) USING BTREE,
  INDEX `fk_order_item_serial_item`(`order_item_id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `fk_order_item_serial_number`(`serial_number_id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `idx_order_item_serial_item`(`order_item_id` ASC) USING BTREE,
  INDEX `idx_order_item_serial_number`(`serial_number_id` ASC) USING BTREE,
  INDEX `fk_order_item_serial_assigned_by`(`assigned_by` ASC) USING BTREE,
  INDEX `fk_order_item_serial_released_by`(`released_by` ASC) USING BTREE,
  CONSTRAINT `fk_order_item_serial_assigned_by` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_order_item_serial_item` FOREIGN KEY (`order_item_id`, `variant_id`) REFERENCES `order_items` (`id`, `variant_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_order_item_serial_number` FOREIGN KEY (`serial_number_id`, `variant_id`) REFERENCES `serial_numbers` (`id`, `variant_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_order_item_serial_released_by` FOREIGN KEY (`released_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_order_item_serial_dates` CHECK (`released_at` is null or `released_at` >= `assigned_at`)
) ENGINE = InnoDB AUTO_INCREMENT = 14 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of order_item_serials
-- ----------------------------
INSERT INTO `order_item_serials` VALUES (1, 14, 36, 35, '2026-12-02 01:14:02', '2026-12-02 01:15:15', 'Thay đổi serial phân bổ', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, NULL, NULL);
INSERT INTO `order_item_serials` VALUES (2, 14, 36, 35, '2026-12-02 01:16:37', '2026-12-02 01:17:57', 'Không thể đáp ứng yêu cầu giao hàng', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, NULL, NULL);
INSERT INTO `order_item_serials` VALUES (3, 14, 40, 35, '2026-12-02 01:16:37', '2026-12-02 01:17:57', 'Không thể đáp ứng yêu cầu giao hàng', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, NULL, NULL);
INSERT INTO `order_item_serials` VALUES (4, 15, 38, 37, '2026-12-02 03:37:45', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-04', '2027-12-04', NULL, NULL);
INSERT INTO `order_item_serials` VALUES (5, 16, 32, 31, '2026-12-04 01:19:13', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-04', '2027-12-04', NULL, NULL);
INSERT INTO `order_item_serials` VALUES (6, 17, 42, 31, '2026-12-04 02:19:44', '2026-12-04 02:45:50', 'Kiểm nhận đủ sản phẩm, đủ điều kiện bán lại', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, 'RESTOCK', NULL);
INSERT INTO `order_item_serials` VALUES (7, 17, 43, 31, '2026-12-04 02:19:44', '2026-12-04 02:45:50', 'Kiểm nhận đủ sản phẩm, đủ điều kiện bán lại', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, 'RESTOCK', NULL);
INSERT INTO `order_item_serials` VALUES (8, 18, 36, 35, '2026-12-06 13:00:45', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-06', '2027-12-06', NULL, NULL);
INSERT INTO `order_item_serials` VALUES (9, 19, 37, 36, '2026-12-06 13:17:39', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `order_item_serials` VALUES (10, 20, 34, 33, '2026-12-06 13:23:06', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-06', '2027-12-06', NULL, NULL);
INSERT INTO `order_item_serials` VALUES (11, 21, 35, 34, '2026-12-06 15:05:53', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `order_item_serials` VALUES (12, 22, 44, 36, '2026-12-06 16:35:51', '2026-12-09 02:35:42', 'Đủ điều kiện', DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', '1540e71d-4390-450e-885c-71921b6b9f3b', '2026-12-09', '2028-12-09', 'RESTOCK', '2026-12-09 02:35:42');
INSERT INTO `order_item_serials` VALUES (13, 27, 20, 19, '2026-12-09 00:55:41', NULL, NULL, DEFAULT, '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, '2026-12-09', '2028-12-09', NULL, NULL);

-- ----------------------------
-- Table structure for order_items
-- ----------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant_id` bigint NOT NULL,
  `product_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_slug` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `attributes_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `original_price` decimal(15, 2) NOT NULL,
  `sale_price` decimal(15, 2) NULL DEFAULT NULL,
  `unit_price` decimal(15, 2) NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` decimal(15, 2) NOT NULL,
  `warranty_duration` int NULL DEFAULT NULL,
  `warranty_unit` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `warranty_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_order_items_variant`(`order_id` ASC, `variant_id` ASC) USING BTREE,
  UNIQUE INDEX `uq_order_items_id_variant`(`id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `fk_order_items_variant`(`variant_id` ASC) USING BTREE,
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_order_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_order_items_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `chk_order_items_price` CHECK (`original_price` >= 0 and `unit_price` >= 0 and `unit_price` <= `original_price` and (`sale_price` is null or `sale_price` >= 0 and `sale_price` <= `original_price`) and `subtotal` = `unit_price` * `quantity`),
  CONSTRAINT `chk_order_items_warranty` CHECK (`warranty_duration` is null and `warranty_unit` is null or `warranty_duration` is not null and `warranty_duration` > 0 and `warranty_unit` is not null and `warranty_unit` in ('MONTH','YEAR'))
) ENGINE = InnoDB AUTO_INCREMENT = 34 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of order_items
-- ----------------------------
INSERT INTO `order_items` VALUES (1, '1ed04d34-2830-42cd-9e1c-3b6c701ac0cd', 8, 'Daniel Wellington Petite Melrose 28mm', 'daniel-wellington-petite-melrose-28mm', 'DW-PETITE-MELROSE-28-ROSEGOLD', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBWUsIU3dsDgpRCznxbxsmLZivsBlCBEpIoh6L2NnBBw&s=10', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":12,\"value\":\"Rose Gold\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":14,\"value\":\"Dây lưới Rose Gold\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 4200000.00, 3790000.00, 3790000.00, 1, 3790000.00, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.', '2026-11-30 16:25:28');
INSERT INTO `order_items` VALUES (2, '4ef627ec-a656-43f2-b019-ac532c4f22a5', 2, 'Casio G-SHOCK GA-V01-1A', 'casio-g-shock-ga-v01-1a', 'CAS-GA-V01-1A', 'https://product.hstatic.net/1000122386/product/ga-v01-1a_front_181fbe122c394f06a039099c5ee25614_master.jpg', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":4,\"value\":\"Nhựa đen\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":1,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null}]', 5200000.00, 4990000.00, 4990000.00, 1, 4990000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-01 02:09:09');
INSERT INTO `order_items` VALUES (3, 'd1d05939-118c-4f16-a75a-cddc65bfd3d9', 4, 'Casio Vintage A130', 'casio-vintage-a130', 'CAS-A130', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ--lBIn8fCbzK_8q6yat_-EMKvyRIo-8GiR9mMJ_sV8g&s', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 2500000.00, NULL, 2500000.00, 1, 2500000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-01 02:34:56');
INSERT INTO `order_items` VALUES (4, '4f6409e6-f5c6-49c8-9ae9-e220173a94e9', 14, 'Citizen Eco-Drive BM7100-59E', 'citizen-eco-drive-bm7100-59e', 'CIT-BM7100-STEEL', 'https://cdn.vuahanghieu.com/unsafe/0x900/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/product/2023/04/dong-ho-nam-citizen-bm7100-59e-mau-bac-64488a00dbdea-26042023091840.jpg', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 5200000.00, 4680000.00, 4680000.00, 1, 4680000.00, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.', '2026-12-01 02:38:10');
INSERT INTO `order_items` VALUES (5, '1a0ad771-75bd-4ad4-9421-6e38b0c7d1d1', 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 'ORI-SUNMOON-GEN3-WHITE', 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":19,\"value\":\"Vàng hồng (Rose Gold)\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null}]', 11500000.00, 9770000.00, 9770000.00, 1, 9770000.00, 12, 'MONTH', 'Bảo hành Orient 12 tháng.', '2026-12-01 03:08:27');
INSERT INTO `order_items` VALUES (6, 'c0267a53-b4ce-44ca-bb13-de5505cac3b1', 18, 'Citizen Eco-Drive Corso FE1081-59E', 'citizen-eco-drive-fe1081-59e', 'CIT-FE1081-STEEL', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUbNrApS965l4xOU9wnPmThmdrzUImpPy8YQ-Nq5Pg0zNA2605LV-jztPT&s=10', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null}]', 4200000.00, 3780000.00, 3780000.00, 1, 3780000.00, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.', '2026-12-01 03:20:11');
INSERT INTO `order_items` VALUES (7, '433b8cd4-ecca-461a-86db-248f7784af4f', 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 'ORI-SUNMOON-GEN3-WHITE', 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":19,\"value\":\"Vàng hồng (Rose Gold)\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 11500000.00, 9770000.00, 9770000.00, 1, 9770000.00, 12, 'MONTH', 'Bảo hành Orient 12 tháng.', '2026-12-01 03:29:56');
INSERT INTO `order_items` VALUES (8, '19d54526-e442-43cc-8927-bf75a7277fb5', 2, 'Casio G-SHOCK GA-V01-1A', 'casio-g-shock-ga-v01-1a', 'CAS-GA-V01-1A', 'https://product.hstatic.net/1000122386/product/ga-v01-1a_front_181fbe122c394f06a039099c5ee25614_master.jpg', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":1,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":4,\"value\":\"Nhựa đen\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null}]', 5200000.00, 4990000.00, 4990000.00, 1, 4990000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-01 10:40:56');
INSERT INTO `order_items` VALUES (9, 'b89fa637-d8e9-4e52-a41e-7e277a37fb50', 4, 'Casio Vintage A130', 'casio-vintage-a130', 'CAS-A130', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ--lBIn8fCbzK_8q6yat_-EMKvyRIo-8GiR9mMJ_sV8g&s', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 2500000.00, NULL, 2500000.00, 1, 2500000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-01 10:58:03');
INSERT INTO `order_items` VALUES (10, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 8, 'Daniel Wellington Petite Melrose 28mm', 'daniel-wellington-petite-melrose-28mm', 'DW-PETITE-MELROSE-28-ROSEGOLD', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBWUsIU3dsDgpRCznxbxsmLZivsBlCBEpIoh6L2NnBBw&s=10', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":14,\"value\":\"Dây lưới Rose Gold\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":12,\"value\":\"Rose Gold\",\"colorCode\":null}]', 4200000.00, 3790000.00, 3790000.00, 1, 3790000.00, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.', '2026-12-01 11:43:32');
INSERT INTO `order_items` VALUES (11, 'a7139e45-a1cd-462a-bd68-bc980ce82911', 9, 'Daniel Wellington Petite Melrose 28mm', 'daniel-wellington-petite-melrose-28mm', 'DW-PETITE-MELROSE-28-SILVER', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBWUsIU3dsDgpRCznxbxsmLZivsBlCBEpIoh6L2NnBBw&s=10', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":13,\"value\":\"Dây lưới bạc\",\"colorCode\":null}]', 4200000.00, 3890000.00, 3890000.00, 1, 3890000.00, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.', '2026-12-01 23:07:18');
INSERT INTO `order_items` VALUES (12, 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 41, 'Daniel Wellington Classic Customizable', 'daniel-wellington-classic-customizable', 'DW-CLASSIC-40-BLACK', 'https://image.donghohaitrieu.com/wp-content/uploads/2023/09/daniel-wellington-0107dw-nam-quartz-pin-day-da-8.jpg', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":10,\"value\":\"Dây da đen\",\"colorCode\":null},{\"attributeId\":4,\"attributeName\":\"Kích thước mặt\",\"attributeValueId\":30,\"value\":\"40mm\",\"colorCode\":null}]', 4800000.00, 4500000.00, 4500000.00, 1, 4500000.00, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần xác nhận theo chính sách cửa hàng.', '2026-12-01 23:09:42');
INSERT INTO `order_items` VALUES (13, 'afd6a898-e696-4614-9553-78ba36375d57', 33, 'Citizen Super Titanium AW1240-57L', 'citizen-super-titanium-aw1240-57l', 'CIT-TITANIUM-BLUE', 'https://donghotantan.vn/images/products/2026/03/06/large/citizen-ny4060-51l-1_1772797033.jpg.webp', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":20,\"value\":\"Titanium\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":23,\"value\":\"Dây đeo Titanium\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":8,\"value\":\"Xanh\",\"colorCode\":null}]', 9800000.00, 8820000.00, 8820000.00, 1, 8820000.00, 12, 'MONTH', 'Bảo hành Citizen Titanium 12 tháng.', '2026-12-01 23:17:28');
INSERT INTO `order_items` VALUES (14, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 35, 'Seiko Presage Style 60s SRPH93J1', 'seiko-presage-style-60s-srph93j1', 'SEI-PRESAGE-60S-WHITE', 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style60-s-crown-chronograph-sary267.jpg.webp', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 14200000.00, 12780000.00, 12780000.00, 2, 25560000.00, 12, 'MONTH', 'Bảo hành Seiko 12 tháng.', '2026-12-02 01:13:13');
INSERT INTO `order_items` VALUES (15, 'afeda528-7d9f-4503-8228-c731689ebf87', 37, 'Citizen Promaster Land CB5034-82E', 'citizen-promaster-land-cb5034-82e', 'CIT-PROMASTER-LAND-RADIO', 'https://donghotantan.vn/images/products/2019/04/11/large/citizen-bn0190-82e-.jpg.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":1,\"value\":\"Đen\",\"colorCode\":null}]', 16800000.00, 15120000.00, 15120000.00, 1, 15120000.00, 12, 'MONTH', 'Bảo hành Citizen Eco-Drive 12 tháng.', '2026-12-02 03:36:29');
INSERT INTO `order_items` VALUES (16, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 'ORI-SUNMOON-GEN3-WHITE', 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":19,\"value\":\"Vàng hồng (Rose Gold)\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 11500000.00, 9770000.00, 9770000.00, 1, 9770000.00, 12, 'MONTH', 'Bảo hành Orient 12 tháng.', '2026-12-04 01:17:36');
INSERT INTO `order_items` VALUES (17, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 'ORI-SUNMOON-GEN3-WHITE', 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":19,\"value\":\"Vàng hồng (Rose Gold)\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 11500000.00, 9770000.00, 9770000.00, 2, 19540000.00, 12, 'MONTH', 'Bảo hành Orient 12 tháng.', '2026-12-04 02:17:15');
INSERT INTO `order_items` VALUES (18, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 35, 'Seiko Presage Style 60s SRPH93J1', 'seiko-presage-style-60s-srph93j1', 'SEI-PRESAGE-60S-WHITE', 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style60-s-crown-chronograph-sary267.jpg.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null}]', 1420000.00, 1278000.00, 1278000.00, 1, 1278000.00, 12, 'MONTH', 'Bảo hành Seiko 12 tháng.', '2026-12-06 12:55:47');
INSERT INTO `order_items` VALUES (19, '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 36, 'Orient Star Retrograde SDE00002W0', 'orient-star-retrograde-sde00002w0', 'ORI-STAR-RETROGRADE', 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/re-av0137s00b-re-av0137s-2.jpg?v=1789463826003', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null}]', 2200000.00, 1870000.00, 1870000.00, 1, 1870000.00, 24, 'MONTH', 'Bảo hành Orient Star 24 tháng.', '2026-12-06 13:16:51');
INSERT INTO `order_items` VALUES (20, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 33, 'Citizen Super Titanium AW1240-57L', 'citizen-super-titanium-aw1240-57l', 'CIT-TITANIUM-BLUE', 'https://donghotantan.vn/images/products/2026/03/06/large/citizen-ny4060-51l-1_1772797033.jpg.webp', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":23,\"value\":\"Dây đeo Titanium\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":8,\"value\":\"Xanh\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":20,\"value\":\"Titanium\",\"colorCode\":null}]', 9800000.00, 8820000.00, 8820000.00, 1, 8820000.00, 12, 'MONTH', 'Bảo hành Citizen Titanium 12 tháng.', '2026-12-06 13:22:41');
INSERT INTO `order_items` VALUES (21, '938478a1-58fd-4796-958e-d65c5d54c41a', 34, 'Tissot Bellissima Small Lady T126.010.16.013.00', 'tissot-bellissima-small-lady', 'TIS-BELLISSIMA-LADY', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSz5___QZuIg-09OlD304zANNg2kaMyuVihKuSbUSf_cw&s=10', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":10,\"value\":\"Dây da đen\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 1280000.00, 1150000.00, 1150000.00, 1, 1150000.00, 24, 'MONTH', 'Bảo hành Tissot 24 tháng.', '2026-12-06 15:05:31');
INSERT INTO `order_items` VALUES (22, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 36, 'Orient Star Retrograde SDE00002W0', 'orient-star-retrograde-sde00002w0', 'ORI-STAR-RETROGRADE', 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/re-av0137s00b-re-av0137s-2.jpg?v=1789463826003', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null}]', 2200000.00, 1870000.00, 1870000.00, 1, 1870000.00, 24, 'MONTH', 'Bảo hành Orient Star 24 tháng.', '2026-12-06 16:33:02');
INSERT INTO `order_items` VALUES (23, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 35, 'Seiko Presage Style 60s SRPH93J1', 'seiko-presage-style-60s-srph93j1', 'SEI-PRESAGE-60S-WHITE', 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style60-s-crown-chronograph-sary267.jpg.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null}]', 1420000.00, 1278000.00, 1278000.00, 1, 1278000.00, 12, 'MONTH', 'Bảo hành Seiko 12 tháng.', '2026-12-06 17:14:54');
INSERT INTO `order_items` VALUES (24, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 3, 'Casio EDIFICE EFK-100', 'casio-edifice-efk-100', 'CAS-EFK-100', 'https://cdn.casio-vietnam.vn/wp-content/uploads/2025/06/EFK-100D-2A.jpg', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":8,\"value\":\"Xanh\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 1200000.00, 1150000.00, 1150000.00, 1, 1150000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-06 18:59:57');
INSERT INTO `order_items` VALUES (25, '91fc9ee6-ea55-4126-87df-ea269715bbaa', 5, 'Casio G-SHOCK DWN-5600-1', 'casio-g-shock-dwn-5600-1', 'CAS-DWN-5600-1', 'https://product.hstatic.net/1000122386/product/dw-5600bbn-1.png', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":4,\"value\":\"Nhựa đen\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":1,\"value\":\"Đen\",\"colorCode\":null}]', 4500000.00, NULL, 4500000.00, 1, 4500000.00, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.', '2026-12-06 19:14:19');
INSERT INTO `order_items` VALUES (26, '3a172527-9c20-4f0a-918d-c8b008a0a46b', 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 'ORI-SUNMOON-GEN3-WHITE', 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":19,\"value\":\"Vàng hồng (Rose Gold)\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null}]', 1150000.00, 977000.00, 977000.00, 1, 977000.00, 12, 'MONTH', 'Bảo hành Orient 12 tháng.', '2026-12-06 19:19:26');
INSERT INTO `order_items` VALUES (27, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 19, 'Tissot PRX Powermatic 80 T137.407.11.041.00', 'tissot-prx-powermatic-80-blue', 'TIS-PRX-AUTO-BLUE', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgdTHurnuVXV3btLzra2NyTuANz9SkXx8uBr5C0nIM2w&s=10', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":8,\"value\":\"Xanh\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":5,\"value\":\"Thép không gỉ\",\"colorCode\":null}]', 1980000.00, 1850000.00, 1850000.00, 1, 1850000.00, 24, 'MONTH', 'Bảo hành Thụy Sĩ Tissot 24 tháng.', '2026-12-06 20:06:17');
INSERT INTO `order_items` VALUES (28, 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 38, 'Grand Seiko Elegance Manual SBGW231', 'grand-seiko-elegance-sbgw231', 'GS-ELEGANCE-MANUAL', 'https://hpauthentic.vn/wp-content/uploads/2024/04/Grand-Seiko-Elegance-Collection-SBGW301-6.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 12000000.00, NULL, 12000000.00, 1, 12000000.00, 60, 'MONTH', 'Bảo hành Grand Seiko 5 năm quốc tế.', '2026-12-07 02:52:32');
INSERT INTO `order_items` VALUES (29, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 39, 'Daniel Wellington Classic Customizable', 'daniel-wellington-classic-customizable', 'DW-CLASSIC-36-BLACK', 'https://image.donghohaitrieu.com/wp-content/uploads/2023/09/DW00100007-4.jpg', '[{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":10,\"value\":\"Dây da đen\",\"colorCode\":null},{\"attributeId\":4,\"attributeName\":\"Kích thước mặt\",\"attributeValueId\":29,\"value\":\"36mm\",\"colorCode\":null}]', 4500000.00, 4200000.00, 4200000.00, 1, 4200000.00, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần xác nhận theo chính sách cửa hàng.', '2026-12-07 02:55:12');
INSERT INTO `order_items` VALUES (30, '6ae8a89f-49a0-4a16-91b7-42a8e48898f9', 40, 'Daniel Wellington Classic Customizable', 'daniel-wellington-classic-customizable', 'DW-CLASSIC-36-BROWN', 'https://cdn-images.farfetch-contents.com/18/71/37/51/18713751_40596649_600.jpg', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":4,\"attributeName\":\"Kích thước mặt\",\"attributeValueId\":29,\"value\":\"36mm\",\"colorCode\":null}]', 4500000.00, 4200000.00, 4200000.00, 2, 8400000.00, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần xác nhận theo chính sách cửa hàng.', '2026-12-09 04:36:26');
INSERT INTO `order_items` VALUES (31, 'aa86488f-f3d1-4115-b231-d2ac6f2e96a4', 15, 'Citizen Eco-Drive BM7100-59E', 'citizen-eco-drive-bm7100-59e', 'CIT-BM7100-LEATHER', 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/nh8350-08e-2-53aafad9-c242-4e1b-838f-27d17c8ab902.jpg?v=1752918989383', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":10,\"value\":\"Dây da đen\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":7,\"value\":\"Đen\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null}]', 4900000.00, NULL, 4900000.00, 2, 9800000.00, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.', '2026-12-09 04:39:45');
INSERT INTO `order_items` VALUES (32, '6a315d89-144c-4849-bd63-e227d94b8e64', 8, 'Daniel Wellington Petite Melrose 28mm', 'daniel-wellington-petite-melrose-28mm', 'DW-PETITE-MELROSE-28-ROSEGOLD', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBWUsIU3dsDgpRCznxbxsmLZivsBlCBEpIoh6L2NnBBw&s=10', '[{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":14,\"value\":\"Dây lưới Rose Gold\",\"colorCode\":null},{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":12,\"value\":\"Rose Gold\",\"colorCode\":null}]', 4200000.00, 3790000.00, 3790000.00, 1, 3790000.00, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.', '2026-12-12 01:53:30');
INSERT INTO `order_items` VALUES (33, '502076e6-6fbb-4686-acc8-8a32e7af4ad2', 38, 'Grand Seiko Elegance Manual SBGW231', 'grand-seiko-elegance-sbgw231', 'GS-ELEGANCE-MANUAL', 'https://hpauthentic.vn/wp-content/uploads/2024/04/Grand-Seiko-Elegance-Collection-SBGW301-6.webp', '[{\"attributeId\":3,\"attributeName\":\"Màu mặt số\",\"attributeValueId\":9,\"value\":\"Trắng\",\"colorCode\":null},{\"attributeId\":1,\"attributeName\":\"Màu vỏ\",\"attributeValueId\":2,\"value\":\"Bạc\",\"colorCode\":null},{\"attributeId\":2,\"attributeName\":\"Màu dây\",\"attributeValueId\":11,\"value\":\"Dây da nâu\",\"colorCode\":null}]', 12000000.00, NULL, 12000000.00, 1, 12000000.00, 60, 'MONTH', 'Bảo hành Grand Seiko 5 năm quốc tế.', '2026-12-12 09:59:01');

-- ----------------------------
-- Table structure for order_return_requests
-- ----------------------------
DROP TABLE IF EXISTS `order_return_requests`;
CREATE TABLE `order_return_requests`  (
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `review_note` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reviewed_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `reviewed_at` datetime NULL DEFAULT NULL,
  `received_at` datetime NULL DEFAULT NULL,
  `pickup_address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `return_client_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `return_tracking_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `return_shipping_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `return_submitted_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`order_id`) USING BTREE,
  UNIQUE INDEX `uq_return_client_code`(`return_client_code` ASC) USING BTREE,
  UNIQUE INDEX `uq_return_tracking_code`(`return_tracking_code` ASC) USING BTREE,
  INDEX `idx_order_return_request_status`(`status` ASC) USING BTREE,
  CONSTRAINT `fk_return_request_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_return_request_status` CHECK (`status` in ('REQUESTED','APPROVED','REJECTED','RECEIVED'))
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of order_return_requests
-- ----------------------------
INSERT INTO `order_return_requests` VALUES ('48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'REQUESTED', 'Không có nhu cầu', NULL, NULL, '2026-12-09 03:47:44', NULL, NULL, '12 Hoa Thơm', NULL, NULL, NULL, NULL);
INSERT INTO `order_return_requests` VALUES ('cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'APPROVED', 'Đơn hàng không đúng yêu cầu', 'Vui lòng đóng gói', '1540e71d-4390-450e-885c-71921b6b9f3b', '2026-12-09 01:05:40', '2026-12-09 01:09:26', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `order_return_requests` VALUES ('cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'RECEIVED', 'Hàng không như mô tả', 'Giúp tôi đóng gói hàng vào và đợi shipper đến lấy đơn', '1540e71d-4390-450e-885c-71921b6b9f3b', '2026-12-09 01:52:39', '2026-12-09 01:58:53', '2026-12-09 02:35:42', '12 Hoà', 'RET-cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'LY6ENL', 'DELIVERED', '2026-12-09 02:20:09');

-- ----------------------------
-- Table structure for order_status_history
-- ----------------------------
DROP TABLE IF EXISTS `order_status_history`;
CREATE TABLE `order_status_history`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `new_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `changed_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `source` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_order_history_user`(`changed_by` ASC) USING BTREE,
  INDEX `idx_order_history_created`(`order_id` ASC, `created_at` ASC) USING BTREE,
  CONSTRAINT `fk_order_history_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_order_history_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `chk_order_history_source` CHECK (`source` in ('CUSTOMER','ADMIN','STAFF','SYSTEM','VNPAY','GHN'))
) ENGINE = InnoDB AUTO_INCREMENT = 90 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of order_status_history
-- ----------------------------
INSERT INTO `order_status_history` VALUES (1, '1ed04d34-2830-42cd-9e1c-3b6c701ac0cd', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-11-30 16:25:28');
INSERT INTO `order_status_history` VALUES (2, '4ef627ec-a656-43f2-b019-ac532c4f22a5', NULL, 'PENDING_CONFIRMATION', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'CUSTOMER', 'Order created', '2026-12-01 02:09:09');
INSERT INTO `order_status_history` VALUES (3, 'd1d05939-118c-4f16-a75a-cddc65bfd3d9', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 02:34:56');
INSERT INTO `order_status_history` VALUES (4, '4f6409e6-f5c6-49c8-9ae9-e220173a94e9', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 02:38:10');
INSERT INTO `order_status_history` VALUES (5, '1a0ad771-75bd-4ad4-9421-6e38b0c7d1d1', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 03:08:27');
INSERT INTO `order_status_history` VALUES (6, 'c0267a53-b4ce-44ca-bb13-de5505cac3b1', NULL, 'PENDING_PAYMENT', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'CUSTOMER', 'Order created', '2026-12-01 03:20:11');
INSERT INTO `order_status_history` VALUES (7, '433b8cd4-ecca-461a-86db-248f7784af4f', NULL, 'PENDING_PAYMENT', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'CUSTOMER', 'Order created', '2026-12-01 03:29:56');
INSERT INTO `order_status_history` VALUES (8, '19d54526-e442-43cc-8927-bf75a7277fb5', NULL, 'PENDING_PAYMENT', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'CUSTOMER', 'Order created', '2026-12-01 10:40:56');
INSERT INTO `order_status_history` VALUES (9, 'b89fa637-d8e9-4e52-a41e-7e277a37fb50', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 10:58:03');
INSERT INTO `order_status_history` VALUES (10, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 11:43:32');
INSERT INTO `order_status_history` VALUES (11, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-01 11:44:11');
INSERT INTO `order_status_history` VALUES (12, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 'PENDING_CONFIRMATION', 'CONFIRMED', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'STAFF', 'Order confirmed', '2026-12-01 17:53:57');
INSERT INTO `order_status_history` VALUES (13, 'a7139e45-a1cd-462a-bd68-bc980ce82911', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 23:07:18');
INSERT INTO `order_status_history` VALUES (14, 'a7139e45-a1cd-462a-bd68-bc980ce82911', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-01 23:07:53');
INSERT INTO `order_status_history` VALUES (15, 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 23:09:42');
INSERT INTO `order_status_history` VALUES (16, 'a7139e45-a1cd-462a-bd68-bc980ce82911', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Đặt nhầm sản phẩm', '2026-12-01 23:15:35');
INSERT INTO `order_status_history` VALUES (17, 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Thời gian giao hàng không phù hợp', '2026-12-01 23:16:15');
INSERT INTO `order_status_history` VALUES (18, 'afd6a898-e696-4614-9553-78ba36375d57', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-01 23:17:28');
INSERT INTO `order_status_history` VALUES (19, 'afd6a898-e696-4614-9553-78ba36375d57', 'PENDING_CONFIRMATION', 'CANCELLED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Thông tin đơn hàng không hợp lệ', '2026-12-01 23:18:03');
INSERT INTO `order_status_history` VALUES (20, 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 'CONFIRMED', 'CANCELLED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Giao không kịp', '2026-12-01 23:18:43');
INSERT INTO `order_status_history` VALUES (21, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-02 01:13:13');
INSERT INTO `order_status_history` VALUES (22, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-02 01:13:48');
INSERT INTO `order_status_history` VALUES (23, 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 'CONFIRMED', 'CANCELLED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Không thể đáp ứng yêu cầu giao hàng', '2026-12-02 01:17:57');
INSERT INTO `order_status_history` VALUES (24, 'afeda528-7d9f-4503-8228-c731689ebf87', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-02 03:36:29');
INSERT INTO `order_status_history` VALUES (25, 'afeda528-7d9f-4503-8228-c731689ebf87', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-02 03:37:40');
INSERT INTO `order_status_history` VALUES (26, 'afeda528-7d9f-4503-8228-c731689ebf87', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-02 08:46:08');
INSERT INTO `order_status_history` VALUES (27, 'afeda528-7d9f-4503-8228-c731689ebf87', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-04 00:22:41');
INSERT INTO `order_status_history` VALUES (28, 'afeda528-7d9f-4503-8228-c731689ebf87', 'DELIVERED', 'COMPLETED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Xác nhận hoàn thành đơn hàng', '2026-12-04 01:13:58');
INSERT INTO `order_status_history` VALUES (29, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-04 01:17:36');
INSERT INTO `order_status_history` VALUES (30, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-04 01:18:05');
INSERT INTO `order_status_history` VALUES (31, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-04 01:19:03');
INSERT INTO `order_status_history` VALUES (32, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-04 01:22:08');
INSERT INTO `order_status_history` VALUES (33, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-04 01:25:03');
INSERT INTO `order_status_history` VALUES (34, '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'DELIVERED', 'COMPLETED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Xác nhận hoàn thành đơn hàng', '2026-12-04 01:25:28');
INSERT INTO `order_status_history` VALUES (35, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-04 02:17:15');
INSERT INTO `order_status_history` VALUES (36, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-04 02:17:49');
INSERT INTO `order_status_history` VALUES (37, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-04 02:21:49');
INSERT INTO `order_status_history` VALUES (38, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'SHIPPING', 'RETURNING', NULL, 'GHN', 'GHN ghi nhận hoàn hàng', '2026-12-04 02:38:39');
INSERT INTO `order_status_history` VALUES (39, '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'RETURNING', 'RETURNED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Đã kiểm nhận toàn bộ hàng hoàn', '2026-12-04 02:45:50');
INSERT INTO `order_status_history` VALUES (40, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 12:55:47');
INSERT INTO `order_status_history` VALUES (41, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-06 13:00:34');
INSERT INTO `order_status_history` VALUES (42, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-06 13:08:49');
INSERT INTO `order_status_history` VALUES (43, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-06 13:11:42');
INSERT INTO `order_status_history` VALUES (44, '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 13:16:51');
INSERT INTO `order_status_history` VALUES (45, '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-06 13:17:34');
INSERT INTO `order_status_history` VALUES (46, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 13:22:42');
INSERT INTO `order_status_history` VALUES (47, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-06 13:22:58');
INSERT INTO `order_status_history` VALUES (48, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-06 13:36:42');
INSERT INTO `order_status_history` VALUES (49, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-06 13:52:20');
INSERT INTO `order_status_history` VALUES (50, '938478a1-58fd-4796-958e-d65c5d54c41a', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 15:05:31');
INSERT INTO `order_status_history` VALUES (51, '938478a1-58fd-4796-958e-d65c5d54c41a', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-06 15:05:49');
INSERT INTO `order_status_history` VALUES (52, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 16:33:02');
INSERT INTO `order_status_history` VALUES (53, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 16:33:30');
INSERT INTO `order_status_history` VALUES (54, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-06 16:34:26');
INSERT INTO `order_status_history` VALUES (55, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 17:14:54');
INSERT INTO `order_status_history` VALUES (56, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 17:15:18');
INSERT INTO `order_status_history` VALUES (57, 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Muốn thay đổi thông tin đơn hàng', '2026-12-06 18:52:17');
INSERT INTO `order_status_history` VALUES (58, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 18:59:57');
INSERT INTO `order_status_history` VALUES (59, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 19:00:23');
INSERT INTO `order_status_history` VALUES (60, '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Thay đổi nhu cầu mua hàng', '2026-12-06 19:01:38');
INSERT INTO `order_status_history` VALUES (61, '91fc9ee6-ea55-4126-87df-ea269715bbaa', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 19:14:19');
INSERT INTO `order_status_history` VALUES (62, '91fc9ee6-ea55-4126-87df-ea269715bbaa', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 19:14:43');
INSERT INTO `order_status_history` VALUES (63, '91fc9ee6-ea55-4126-87df-ea269715bbaa', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Thay đổi nhu cầu mua hàng', '2026-12-06 19:15:50');
INSERT INTO `order_status_history` VALUES (64, '3a172527-9c20-4f0a-918d-c8b008a0a46b', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 19:19:26');
INSERT INTO `order_status_history` VALUES (65, '3a172527-9c20-4f0a-918d-c8b008a0a46b', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 19:19:52');
INSERT INTO `order_status_history` VALUES (66, '3a172527-9c20-4f0a-918d-c8b008a0a46b', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Thời gian giao hàng không phù hợp', '2026-12-06 19:20:22');
INSERT INTO `order_status_history` VALUES (67, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-06 20:06:17');
INSERT INTO `order_status_history` VALUES (68, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-06 20:06:42');
INSERT INTO `order_status_history` VALUES (69, 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', NULL, 'PENDING_CONFIRMATION', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-07 02:52:32');
INSERT INTO `order_status_history` VALUES (70, 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Muốn thay đổi thông tin đơn hàng', '2026-12-07 02:52:59');
INSERT INTO `order_status_history` VALUES (71, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-07 02:55:12');
INSERT INTO `order_status_history` VALUES (72, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-07 02:55:44');
INSERT INTO `order_status_history` VALUES (73, '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 'PENDING_CONFIRMATION', 'CANCELLED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Thay đổi nhu cầu mua hàng', '2026-12-07 02:56:43');
INSERT INTO `order_status_history` VALUES (74, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'PENDING_CONFIRMATION', 'CONFIRMED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Order confirmed', '2026-12-09 00:55:35');
INSERT INTO `order_status_history` VALUES (75, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-09 00:58:55');
INSERT INTO `order_status_history` VALUES (76, 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-09 01:00:56');
INSERT INTO `order_status_history` VALUES (77, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'CONFIRMED', 'SHIPPING', NULL, 'GHN', 'GHN xác nhận đã nhận hàng', '2026-12-09 01:50:22');
INSERT INTO `order_status_history` VALUES (78, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'SHIPPING', 'DELIVERED', NULL, 'GHN', 'GHN xác nhận giao hàng thành công', '2026-12-09 01:52:12');
INSERT INTO `order_status_history` VALUES (79, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'DELIVERED', 'RETURNING', NULL, 'GHN', 'GHN đã lấy hàng khách trả', '2026-12-09 02:32:44');
INSERT INTO `order_status_history` VALUES (80, 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'RETURNING', 'RETURNED', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ADMIN', 'Đã kiểm nhận toàn bộ hàng hoàn', '2026-12-09 02:35:42');
INSERT INTO `order_status_history` VALUES (81, '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'DELIVERED', 'COMPLETED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Xác nhận hoàn thành đơn hàng', '2026-12-09 03:24:26');
INSERT INTO `order_status_history` VALUES (82, '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'DELIVERED', 'COMPLETED', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Xác nhận hoàn thành đơn hàng', '2026-12-09 03:49:47');
INSERT INTO `order_status_history` VALUES (83, '6ae8a89f-49a0-4a16-91b7-42a8e48898f9', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-09 04:36:26');
INSERT INTO `order_status_history` VALUES (84, 'aa86488f-f3d1-4115-b231-d2ac6f2e96a4', NULL, 'PENDING_PAYMENT', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'CUSTOMER', 'Order created', '2026-12-09 04:39:45');
INSERT INTO `order_status_history` VALUES (85, 'aa86488f-f3d1-4115-b231-d2ac6f2e96a4', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-09 04:40:11');
INSERT INTO `order_status_history` VALUES (86, '6a315d89-144c-4849-bd63-e227d94b8e64', NULL, 'PENDING_PAYMENT', '69dba26d-cf24-4768-b581-176c3c45cae9', 'CUSTOMER', 'Order created', '2026-12-12 01:53:30');
INSERT INTO `order_status_history` VALUES (87, '6a315d89-144c-4849-bd63-e227d94b8e64', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-12 01:54:16');
INSERT INTO `order_status_history` VALUES (88, '502076e6-6fbb-4686-acc8-8a32e7af4ad2', NULL, 'PENDING_PAYMENT', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'CUSTOMER', 'Order created', '2026-12-12 09:59:01');
INSERT INTO `order_status_history` VALUES (89, '502076e6-6fbb-4686-acc8-8a32e7af4ad2', 'PENDING_PAYMENT', 'PENDING_CONFIRMATION', NULL, 'VNPAY', 'VNPay payment successful via RETURN', '2026-12-12 09:59:35');

-- ----------------------------
-- Table structure for orders
-- ----------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `idempotency_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `recipient_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `province_id` int NOT NULL,
  `district_id` int NOT NULL,
  `ward_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `province_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `district_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ward_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `address_detail` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtotal` decimal(15, 2) NOT NULL,
  `discount_amount` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `shipping_fee` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(15, 2) NOT NULL,
  `shipping_service_id` int NOT NULL,
  `customer_note` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `cancellation_reason` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `expires_at` datetime NULL DEFAULT NULL,
  `confirmed_at` datetime NULL DEFAULT NULL,
  `shipped_at` datetime NULL DEFAULT NULL,
  `delivered_at` datetime NULL DEFAULT NULL,
  `completed_at` datetime NULL DEFAULT NULL,
  `cancelled_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_orders_code`(`order_code` ASC) USING BTREE,
  UNIQUE INDEX `uq_orders_idempotency`(`user_id` ASC, `idempotency_key` ASC) USING BTREE,
  INDEX `idx_orders_user_created`(`user_id` ASC, `created_at` ASC) USING BTREE,
  INDEX `idx_orders_status_created`(`status` ASC, `created_at` ASC) USING BTREE,
  INDEX `idx_orders_payment_status`(`payment_status` ASC) USING BTREE,
  INDEX `idx_orders_expiration`(`status` ASC, `expires_at` ASC) USING BTREE,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_orders_status` CHECK (`status` in ('PENDING_PAYMENT','PENDING_CONFIRMATION','CONFIRMED','SHIPPING','DELIVERED','COMPLETED','CANCELLED','EXPIRED','RETURNING','RETURNED')),
  CONSTRAINT `chk_orders_payment_method` CHECK (`payment_method` in ('COD','VNPAY')),
  CONSTRAINT `chk_orders_payment_status` CHECK (`payment_status` in ('UNPAID','PENDING','PAID','FAILED','CANCELLED','EXPIRED','REFUND_PENDING','PARTIALLY_REFUNDED','REFUNDED')),
  CONSTRAINT `chk_orders_amount` CHECK (`subtotal` >= 0 and `discount_amount` >= 0 and `discount_amount` <= `subtotal` and `shipping_fee` >= 0 and `total_amount` = `subtotal` - `discount_amount` + `shipping_fee`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of orders
-- ----------------------------
INSERT INTO `orders` VALUES ('11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'ORD-20261204-6180FA5BAECD45F0B380A2AD173DE595', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'd5e240af-4472-43f8-a598-afb6f0d1b2a7', 'd46e7e00a960f8b285105be502bc23ee19c3329b70b1546c04ccaf8c9562fd11', 'RETURNED', 'COD', 'CANCELLED', 'Test đơn', '0978124165', NULL, 248, 1763, '180904', 'Bắc Giang', 'Huyện Việt Yên', 'Xã Hoàng Ninh', '56 Đường số 2', 19540000.00, 0.00, 113000.00, 19653000.00, 53322, NULL, NULL, NULL, '2026-12-04 02:17:49', '2026-12-04 02:21:49', NULL, NULL, NULL, '2026-12-04 02:17:15', '2026-12-04 02:45:50');
INSERT INTO `orders` VALUES ('19d54526-e442-43cc-8927-bf75a7277fb5', 'ORD-20261201-3F76E92E9A4F42008CA4DF0C611EC1A9', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '60b77ba9-85aa-4861-aebb-df02dd9d952a', '76b1b702fd9302e29d0b435c15084f33495764acadca8207ee7e6edfc77ad1ca', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Hồng', '0978987689', NULL, 210, 1786, '400203', 'Đắk Lắk', 'Huyện Ea H leo', 'Xã Cư Mốt', '34 Lan Hoa', 4990000.00, 0.00, 85450.00, 5075450.00, 53321, 'Mua cho ảnh', NULL, '2026-12-01 10:55:56', NULL, NULL, NULL, NULL, NULL, '2026-12-01 10:40:56', '2026-12-01 10:40:56');
INSERT INTO `orders` VALUES ('1a0ad771-75bd-4ad4-9421-6e38b0c7d1d1', 'ORD-20261201-2E6241CC70BF447791A078F8F6BA4BEC', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e72242f4-9c32-4c4c-974a-f1f89482b113', '7191a2c1259d161b44b19318cd9b20492f21f1906587739aad588dda2af88059', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Thành', '0989761210', 'studentnluk48cntt@gmail.com', 203, 1528, '40302', 'Đà Nẵng', 'Quận Sơn Trà', 'Phường An Hải Đông', '23 Lê Văn Sĩ', 9770000.00, 0.00, 78900.00, 9848900.00, 53321, 'Giao giờ hành chính', NULL, '2026-12-01 03:23:27', NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:08:27', '2026-12-01 03:08:27');
INSERT INTO `orders` VALUES ('1ed04d34-2830-42cd-9e1c-3b6c701ac0cd', 'ORD-20261130-6E5E184AB94D42C6B58B2E1D1F9A8FC5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0405f96f-e92c-4ab8-88a2-dba45791a888', '1246a751cc6adb6afb0516352973648ff47f1e9f8eabc7216ddf9b2d2ed34edc', 'PENDING_CONFIRMATION', 'COD', 'UNPAID', 'Nguyen Van A', '0901234567', 'example@gmail.com', 202, 1452, '21015', 'Hồ Chí Minh', 'Quận 10', 'Phường 15', '123 Nguyen Trai', 3790000.00, 0.00, 39850.00, 3829850.00, 53320, 'Giao hàng trong giờ hành chính', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-30 16:25:28', '2026-11-30 16:25:28');
INSERT INTO `orders` VALUES ('286164f0-0227-4f4a-9114-05e8bc0d2f1e', 'ORD-20261207-47A92C59B5A741118E802E87197E97F8', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'bfb581a6-98a4-4096-a859-ca9036d96cb3', '749af0a22f527df28dcc4ce7300393786a7d5ce38d30351ec61ee65df519ae5a', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Đơn 2', '0909878912', NULL, 203, 1528, '40303', 'Đà Nẵng', 'Quận Sơn Trà', 'Phường An Hải Tây', '12 đường ssoos 2', 4200000.00, 0.00, 74900.00, 4274900.00, 53321, 'Đơn trực tuyến', 'Thay đổi nhu cầu mua hàng', '2026-12-07 03:10:12', NULL, NULL, NULL, NULL, '2026-12-07 02:56:43', '2026-12-07 02:55:12', '2026-12-07 02:56:43');
INSERT INTO `orders` VALUES ('30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'ORD-20261206-031D94457B7D4F08B26A53FF74C9534A', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'eff64339-d795-40f7-8727-6478755f5702', '774d991957da2932d698507905b6da221580b8e375eb18f9ec07728778608d11', 'COMPLETED', 'COD', 'PAID', 'WebHook', '0934512314', NULL, 203, 1530, '40503', 'Đà Nẵng', 'Quận Liên Chiểu', 'Phường Hòa Khánh Bắc', '12 Đường làng Hoa', 1278000.00, 0.00, 60290.00, 1338290.00, 53321, NULL, NULL, NULL, '2026-12-06 13:00:34', '2026-12-06 13:08:49', '2026-12-06 13:11:42', '2026-12-09 03:49:47', NULL, '2026-12-06 12:55:47', '2026-12-09 03:49:47');
INSERT INTO `orders` VALUES ('3a172527-9c20-4f0a-918d-c8b008a0a46b', 'ORD-20261206-06288F056FC64F5E90DDF36A7C100EEF', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '35813a1f-39ff-46fd-8155-0e5c16ca64d5', '0df6e67676bd917cf60906e62cae08efc5af7e0d3f4f4fb6fb7a2de9a7fbc8a0', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Hoa', '0912541716', NULL, 241, 1791, '630703', 'Đắk Nông', 'Huyện Đắk Glong', 'Xã Đắk R\'Măng', '6 Đường hoa', 977000.00, 0.00, 60500.00, 1037500.00, 53321, NULL, 'Thời gian giao hàng không phù hợp', '2026-12-06 19:34:26', NULL, NULL, NULL, NULL, '2026-12-06 19:20:22', '2026-12-06 19:19:26', '2026-12-06 19:20:22');
INSERT INTO `orders` VALUES ('3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 'ORD-20261206-BCE8515E09B54A87BF0785D030FA4D84', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c6f78c93-4ece-49cb-99ad-d48b04af488a', '0bb122868b738ca22100ee2ad037c65e0177977ae80bac3050d44593b287c53d', 'CONFIRMED', 'COD', 'UNPAID', 'Nhung', '0987121415', NULL, 203, 1528, '40303', 'Đà Nẵng', 'Quận Sơn Trà', 'Phường An Hải Tây', 'An Hoà', 1870000.00, 0.00, 63250.00, 1933250.00, 53321, NULL, NULL, NULL, '2026-12-06 13:17:34', NULL, NULL, NULL, NULL, '2026-12-06 13:16:51', '2026-12-06 13:17:34');
INSERT INTO `orders` VALUES ('433b8cd4-ecca-461a-86db-248f7784af4f', 'ORD-20261201-C41FF71CBFFC436CA785517A1F5659E6', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'f2cb6e92-257c-4b12-a49e-07e942e953e8', '3f04fc9c637af4746cf044ca27b773ec97907082c509d0ed2c8d7993a663c89f', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'VNP', '0989234145', NULL, 210, 1786, '400203', 'Đắk Lắk', 'Huyện Ea H leo', 'Xã Cư Mốt', '23 Hoa Lan', 9770000.00, 0.00, 85500.00, 9855500.00, 53321, NULL, NULL, '2026-12-01 03:44:56', NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:29:56', '2026-12-01 03:29:56');
INSERT INTO `orders` VALUES ('48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'ORD-20261204-0C5AC9AC94CB419B8179ED7F49D1A274', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a3043444-158b-436f-86f0-60d76005b838', '14eda589861373f014f511d672d98b3c6c1fb1575d04cebe890552011d7d283d', 'COMPLETED', 'VNPAY', 'PAID', 'Tiến', '0979121516', NULL, 265, 2170, '620902', 'Điện Biên', 'Huyện Mường Ảng', 'Xã Ẳng Cang', '12 Hoa Thơm', 9770000.00, 0.00, 107500.00, 9877500.00, 53322, 'Giao nhẹ tay', NULL, '2026-12-04 01:32:36', '2026-12-04 01:19:03', '2026-12-04 01:22:07', '2026-12-04 01:25:03', '2026-12-04 01:25:28', NULL, '2026-12-04 01:17:36', '2026-12-04 01:25:28');
INSERT INTO `orders` VALUES ('4ef627ec-a656-43f2-b019-ac532c4f22a5', 'ORD-20261201-C886ACB78397482E84D19054FA0DAB11', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '680c4ae9-d800-41ea-8fbd-15974610ee25', '8a9d60f36c21e60f3cae82d0065196173a7fc8a2c929d2724b75e7f21d03f7b0', 'PENDING_CONFIRMATION', 'COD', 'UNPAID', 'HOÀ', '0987890987', NULL, 258, 1779, '470706', 'Bình Thuận', 'Huyện Đức Linh', 'Xã Đức Hạnh', '34 Hoà Minh', 4990000.00, 0.00, 85450.00, 5075450.00, 53321, 'Giao giờ hành chính', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:09:09', '2026-12-01 02:09:09');
INSERT INTO `orders` VALUES ('4f6409e6-f5c6-49c8-9ae9-e220173a94e9', 'ORD-20261201-57DC6679932942A093CA7E1C8D342159', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b77e2843-79b9-4af8-a6d0-33a62e2ffe01', '33eefa20f55b39a54f981bbfd5f2c0d51ee6ad12bb10451f9dc4f2eb4a763ced', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'HOa', '0923456789', 'studentnluk48cntt@gmail.com', 203, 1528, '40304', 'Đà Nẵng', 'Quận Sơn Trà', 'Phường Mân Thái', '23 Lê Văn Sĩ', 4680000.00, 0.00, 77300.00, 4757300.00, 53321, 'Giao tối nha', NULL, '2026-12-01 02:53:10', NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:38:10', '2026-12-01 02:38:10');
INSERT INTO `orders` VALUES ('502076e6-6fbb-4686-acc8-8a32e7af4ad2', 'ORD-20261212-C4240EF80F2C4BAFBE0A4B38D5D9B68C', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '277ce55c-ddee-4dc9-a923-67a7eea2dc47', '1ab121a3b3b51c3554c25358af66f909d895ac7debd6af87db17501775284064', 'PENDING_CONFIRMATION', 'VNPAY', 'PAID', 'Hoa', '0978121718', NULL, 203, 1530, '40503', 'Đà Nẵng', 'Quận Liên Chiểu', 'Phường Hòa Khánh Bắc', '123 Phố cổ', 12000000.00, 0.00, 78900.00, 12078900.00, 53321, NULL, NULL, '2026-12-12 10:14:01', NULL, NULL, NULL, NULL, NULL, '2026-12-12 09:59:01', '2026-12-12 09:59:35');
INSERT INTO `orders` VALUES ('55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 'ORD-20261206-1E9D25E97FDF4B95AACE008261D9CDD1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'd73db1d8-c8d0-44a5-9c19-e811aea58258', '7e0b372559418f565591b079fd59d366fbb4b150bb6e140bdbd30d3eb6647451', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Refund', '0967131416', NULL, 210, 1785, '400603', 'Đắk Lắk', 'Huyện Cư M gar', 'Xã Cư Dliê M\'nông', '23 đường ssoos 8', 1150000.00, 0.00, 55250.00, 1205250.00, 53321, NULL, 'Thay đổi nhu cầu mua hàng', '2026-12-06 19:14:57', NULL, NULL, NULL, NULL, '2026-12-06 19:01:38', '2026-12-06 18:59:57', '2026-12-06 19:01:38');
INSERT INTO `orders` VALUES ('6a315d89-144c-4849-bd63-e227d94b8e64', 'ORD-20261212-5C83F1CE6D8A49178F203A9C892B1944', '69dba26d-cf24-4768-b581-176c3c45cae9', '9eea0d2b-1107-4e6b-9b62-bf56a8ee8f48', '9e354a0a3eb94f1ebfbdd72e8cfff689e1a0df181e90998a48540d4c72cef9e8', 'PENDING_CONFIRMATION', 'VNPAY', 'PAID', 'Nhung', '0987121718', NULL, 259, 2205, '360504', 'Kon Tum', 'Huyện Sa Thầy', 'Xã Rơ Kơi', '12 Sa Thầy', 3790000.00, 0.00, 79450.00, 3869450.00, 53321, NULL, NULL, '2026-12-12 02:08:30', NULL, NULL, NULL, NULL, NULL, '2026-12-12 01:53:30', '2026-12-12 01:54:16');
INSERT INTO `orders` VALUES ('6ae8a89f-49a0-4a16-91b7-42a8e48898f9', 'ORD-20261209-12C2632FE5EC413FA5E0AFF09A33F22B', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '3d9d5db1-91a4-4d54-b80d-6b98186a9421', 'afbfb1c9153749b9a2a6eaf2ad020bbd47c932a7b36375891bb2f179386e0731', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Đơn Sen', '0989121517', NULL, 241, 1790, '630204', 'Đắk Nông', 'Huyện Đắk R lấp', 'Xã Đắk Wer', '12 Đơn 1', 8400000.00, 0.00, 93200.00, 8493200.00, 53321, NULL, NULL, '2026-12-09 04:51:26', NULL, NULL, NULL, NULL, NULL, '2026-12-09 04:36:26', '2026-12-09 04:36:26');
INSERT INTO `orders` VALUES ('91fc9ee6-ea55-4126-87df-ea269715bbaa', 'ORD-20261206-1859A9984E72463081B8C48EBFFFD7D8', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9f97040a-4a07-4987-b835-04a1025d0df0', 'dcd6281a7df63b8705744c07135291caa432aaea71ee4c1dc2dece03de8f4faf', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Re', '0987098095', NULL, 203, 1529, '40403', 'Đà Nẵng', 'Quận Ngũ Hành Sơn', 'Phường Khuê Mỹ', '23 Nguyễn Thái', 4500000.00, 0.00, 76400.00, 4576400.00, 53321, NULL, 'Thay đổi nhu cầu mua hàng', '2026-12-06 19:29:19', NULL, NULL, NULL, NULL, '2026-12-06 19:15:50', '2026-12-06 19:14:19', '2026-12-06 19:15:50');
INSERT INTO `orders` VALUES ('938478a1-58fd-4796-958e-d65c5d54c41a', 'ORD-20261206-BFCC7EC506654852971CC4CAC199D1F2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '55d0d5f4-9c7c-41a6-9c71-57ba7967e5c1', '26b7f3841e2c074102a16e1279b4dbdb67f875e06750aaf498592d5c48e09e37', 'CONFIRMED', 'COD', 'UNPAID', 'Hoa', '0912131418', NULL, 252, 1922, '610602', 'Cà Mau', 'Huyện Đầm Dơi', 'Xã Ngọc Chánh', 'Đường số 2', 1150000.00, 0.00, 66250.00, 1216250.00, 53321, NULL, NULL, NULL, '2026-12-06 15:05:49', NULL, NULL, NULL, NULL, '2026-12-06 15:05:31', '2026-12-06 15:05:49');
INSERT INTO `orders` VALUES ('9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'ORD-20261206-89BB9F0983BC45E3A3A4A9606EB883BC', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '405d6bb1-780a-4095-a446-2bfa26488fc7', '31fd34f42a8558989d8cc431b28472a8294d20cfe02823d1df4720112d733be8', 'COMPLETED', 'COD', 'PAID', 'Test 4.8', '0912171819', NULL, 246, 1997, '61305', 'Cao Bằng', 'Huyện Phục Hòa', 'Xã Hồng Đại', 'Hoa Thanh', 8820000.00, 0.00, 107500.00, 8927500.00, 53322, NULL, NULL, NULL, '2026-12-06 13:22:58', '2026-12-06 13:36:42', '2026-12-06 13:52:19', '2026-12-09 03:24:26', NULL, '2026-12-06 13:22:41', '2026-12-09 03:24:26');
INSERT INTO `orders` VALUES ('a7139e45-a1cd-462a-bd68-bc980ce82911', 'ORD-20261201-A0F4202291D44EF798085822F270A271', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '22107b2d-ff19-4752-95cd-1f1f2a443fb7', 'ae186c7490813826000751ba9c0c912f9333abdc5830d8d9a31965995921bf2a', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Nhung', '0978121878', NULL, 210, 1787, '400404', 'Đắk Lắk', 'Huyện Krông Năng', 'Xã Ea Dăh', '12 Đường số 8', 3890000.00, 0.00, 79950.00, 3969950.00, 53321, 'Giao gấp', 'Đặt nhầm sản phẩm', '2026-12-01 23:22:17', NULL, NULL, NULL, NULL, '2026-12-01 23:15:35', '2026-12-01 23:07:18', '2026-12-01 23:15:35');
INSERT INTO `orders` VALUES ('aa86488f-f3d1-4115-b231-d2ac6f2e96a4', 'ORD-20261209-BD5B4C4F41524F09886E351A14AD224B', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '6690f59c-88b2-4bfb-b3e0-8bfb86a98a27', '399479d5759e930eeb42c6d7e4d9cffd28eec2239b01ac09de9bc648ee590ac4', 'PENDING_CONFIRMATION', 'VNPAY', 'PAID', 'đơn 2', '0989121718', NULL, 210, 1786, '400202', 'Đắk Lắk', 'Huyện Ea H leo', 'Xã Cư A Mung', '34 Hoa Lan', 9800000.00, 0.00, 93200.00, 9893200.00, 53321, NULL, NULL, '2026-12-09 04:54:45', NULL, NULL, NULL, NULL, NULL, '2026-12-09 04:39:45', '2026-12-09 04:40:11');
INSERT INTO `orders` VALUES ('afd6a898-e696-4614-9553-78ba36375d57', 'ORD-20261201-B637B546274A41BCA54564B7C8F29A21', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '55d2458a-20c3-42b8-9664-a12a0f2fc7e5', 'f5b6eb7d61b2f8fbaa5379537b231e0c6bae81f1403dd8815d98c5e7aa1c3859', 'CANCELLED', 'COD', 'CANCELLED', 'Phương', '0978901234', NULL, 241, 1790, '630202', 'Đắk Nông', 'Huyện Đắk R lấp', 'Xã Đắk Ru', '23 Đường số 1', 8820000.00, 0.00, 85500.00, 8905500.00, 53321, NULL, 'Thông tin đơn hàng không hợp lệ', NULL, NULL, NULL, NULL, NULL, '2026-12-01 23:18:03', '2026-12-01 23:17:28', '2026-12-01 23:18:03');
INSERT INTO `orders` VALUES ('afeda528-7d9f-4503-8228-c731689ebf87', 'ORD-20261202-4BB5669E484E46BAA549897082DED048', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '80416f72-ced1-4538-a9d2-21fbc3ae393d', 'b9e203af46e2a6362fb3084f4767052b23e727d2889c215f90554733973ac131', 'COMPLETED', 'COD', 'PAID', 'Như', '0989121417', NULL, 203, 1530, '40505', 'Đà Nẵng', 'Quận Liên Chiểu', 'Phường Hòa Minh', '13 Toà A', 15120000.00, 0.00, 78900.00, 15198900.00, 53321, NULL, NULL, NULL, '2026-12-02 03:37:40', '2026-12-02 08:46:08', '2026-12-04 00:22:41', '2026-12-04 01:13:58', NULL, '2026-12-02 03:36:29', '2026-12-04 01:13:58');
INSERT INTO `orders` VALUES ('b89fa637-d8e9-4e52-a41e-7e277a37fb50', 'ORD-20261201-36EC75D7B8FE4516AB5A72238B6FECB4', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b9268441-2514-468a-bf74-ed36676fa524', '3a92ce38a3cd48ed0170e3376450981753d171b90d9dd170df2fd8565c441380', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Minh', '0967124516', NULL, 210, 1785, '400603', 'Đắk Lắk', 'Huyện Cư M gar', 'Xã Cư Dliê M\'nông', '34 Xã Hoa', 2500000.00, 0.00, 62000.00, 2562000.00, 53321, NULL, NULL, '2026-12-01 11:13:03', NULL, NULL, NULL, NULL, NULL, '2026-12-01 10:58:03', '2026-12-01 10:58:03');
INSERT INTO `orders` VALUES ('c0267a53-b4ce-44ca-bb13-de5505cac3b1', 'ORD-20261201-5DC730CA85024E66BF3774481D9DD0FA', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '6d5e9792-179f-41ee-880b-36d8b6961b2f', '787279a508a447a25e1d084d379ffcf58c6536d96f7f565b26097c14a51f7009', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Thơm', '0912317868', NULL, 246, 2041, '60616', 'Cao Bằng', 'Huyện Trùng Khánh', 'Xã Phong Châu', '78 Hoa Lan', 3780000.00, 0.00, 101400.00, 3881400.00, 53322, NULL, NULL, '2026-12-01 03:35:11', NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:20:11', '2026-12-01 03:20:11');
INSERT INTO `orders` VALUES ('c065584b-b2a0-49f7-ae82-e55d22bb7b71', 'ORD-20261202-FEBB690615F14B17B414DCE22717F48D', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '6916f6e7-125d-40f0-8162-770cf576b26a', 'd0f34fa242bd3299b0aac54ae0ab4431419939f73336934ae8058252bd601d8e', 'CANCELLED', 'COD', 'CANCELLED', 'Khánh', '0978125617', NULL, 203, 1527, '40204', 'Đà Nẵng', 'Quận Thanh Khê', 'Phường Tam Thuận', '12 Đường số 6', 25560000.00, 0.00, 95400.00, 25655400.00, 53321, NULL, 'Không thể đáp ứng yêu cầu giao hàng', NULL, '2026-12-02 01:13:48', NULL, NULL, NULL, '2026-12-02 01:17:57', '2026-12-02 01:13:13', '2026-12-02 01:17:57');
INSERT INTO `orders` VALUES ('ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 'ORD-20261201-FAD905B5A21E49BDB4CEC1907684205F', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0ad67842-7777-4a43-8744-faede7112368', '803898d03366dee230885d81cf9e342ec8f100da951e852376f88c09b48e157c', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Nhung', '0979890123', NULL, 210, 1787, '400406', 'Đắk Lắk', 'Huyện Krông Năng', 'Xã Ea Puk', '78 Hoà Lâm', 3790000.00, 0.00, 79450.00, 3869450.00, 53321, NULL, 'Giao không kịp', '2026-12-01 11:58:32', '2026-12-01 17:53:57', NULL, NULL, NULL, '2026-12-01 23:18:43', '2026-12-01 11:43:32', '2026-12-01 23:18:43');
INSERT INTO `orders` VALUES ('cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'ORD-20261206-098EB40D8C3249EEB908B6AE698842D2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0ca3c4a7-19d6-426d-8877-072af3ecf517', '4f678e0ba056c3d152041a4c6c457881d92b894c0c4600dbcf7a2fcf726e1582', 'DELIVERED', 'VNPAY', 'PAID', 'You', '0912171819', NULL, 210, 1785, '400603', 'Đắk Lắk', 'Huyện Cư M gar', 'Xã Cư Dliê M\'nông', 'Mường Thanh', 1850000.00, 0.00, 58750.00, 1908750.00, 53321, NULL, NULL, '2026-12-06 20:21:17', '2026-12-09 00:55:35', '2026-12-09 00:58:55', '2026-12-09 01:00:56', NULL, NULL, '2026-12-06 20:06:17', '2026-12-09 01:00:56');
INSERT INTO `orders` VALUES ('cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 'ORD-20261207-E45CFCFC7F88427C8FA05F208AA8BB63', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7b7663cd-438e-4eb8-94e8-ea0a885adce9', 'bb76763fe5298a5c2bf08f63aabe66c2497ee1610e09905b30954d70cc05894a', 'CANCELLED', 'COD', 'CANCELLED', 'Đơn 1', '0989098717', NULL, 246, 1943, '60806', 'Cao Bằng', 'Huyện Hòa An', 'Xã Công Trừng', 'Hoa Thám', 12000000.00, 0.00, 107500.00, 12107500.00, 53322, NULL, 'Muốn thay đổi thông tin đơn hàng', NULL, NULL, NULL, NULL, NULL, '2026-12-07 02:52:59', '2026-12-07 02:52:32', '2026-12-07 02:52:59');
INSERT INTO `orders` VALUES ('cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'ORD-20261206-87407E8A30D743D78A1A38BEB2D6121E', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '09649fad-e4a6-4e2b-8d39-07a111213b23', 'ad49f8be40b341584c028c8fc56769ad08236b99c7a102ecfed46e1c529fdc30', 'RETURNED', 'VNPAY', 'REFUND_PENDING', 'Đơn', '0978121918', NULL, 220, 1576, '550804', 'Cần Thơ', 'Quận Thốt Nốt', 'Phường Thới Thuận', '12 Hoà', 1870000.00, 0.00, 80850.00, 1950850.00, 53322, NULL, NULL, '2026-12-06 16:48:02', '2026-12-06 16:34:26', '2026-12-09 01:50:22', '2026-12-09 01:52:12', NULL, NULL, '2026-12-06 16:33:02', '2026-12-09 02:35:42');
INSERT INTO `orders` VALUES ('d1d05939-118c-4f16-a75a-cddc65bfd3d9', 'ORD-20261201-9142A008286F42A5AC7EF30A822E6760', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9683a0a5-c36c-4e40-8579-c76e10b63b20', 'c39913a680431b9870f030aced67d10571517e55c5fb98ac8a1ae2830cca19eb', 'PENDING_PAYMENT', 'VNPAY', 'PENDING', 'Hoa', '0978123456', 'studentnluk48cntt@gmail.com', 210, 1785, '400605', 'Đắk Lắk', 'Huyện Cư M gar', 'Xã Cư Suê', '23 Lê Văn Sĩ', 2500000.00, 0.00, 62000.00, 2562000.00, 53321, NULL, NULL, '2026-12-01 02:49:56', NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:34:56', '2026-12-01 02:34:56');
INSERT INTO `orders` VALUES ('f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 'ORD-20261206-D5F24DCFB5AD443ABF6061C7DB80153E', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '96412f0a-6d79-4e22-a467-57810fa59e19', '07feb59decbf13b8768d3c0ecf1af693945b4011574f81ea385baebf2c067a96', 'CANCELLED', 'VNPAY', 'REFUND_PENDING', 'Tính', '0912131419', NULL, 258, 2012, '470812', 'Bình Thuận', 'Huyện Tánh Linh', 'Xã Măng Tố', '23 Đường Ba', 1278000.00, 0.00, 66890.00, 1344890.00, 53321, NULL, 'Muốn thay đổi thông tin đơn hàng', '2026-12-06 17:29:54', NULL, NULL, NULL, NULL, '2026-12-06 18:52:17', '2026-12-06 17:14:54', '2026-12-06 18:52:17');
INSERT INTO `orders` VALUES ('fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 'ORD-20261201-0965F45AD98B476298B50C8AD664A273', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'd8fd5017-2091-406d-9c98-bb1150428b05', '23133e60f6ff2a7b9694eefa2be5c1948f4de0fd9c2b0ec6032c990f26ad1862', 'CANCELLED', 'COD', 'CANCELLED', 'Thành', '0978123156', NULL, 210, 1786, '400204', 'Đắk Lắk', 'Huyện Ea H leo', 'Xã Dlê Yang', '23 Nguyen van', 4500000.00, 0.00, 83000.00, 4583000.00, 53321, 'Nhẹ tay', 'Thời gian giao hàng không phù hợp', NULL, NULL, NULL, NULL, NULL, '2026-12-01 23:16:15', '2026-12-01 23:09:42', '2026-12-01 23:16:15');

-- ----------------------------
-- Table structure for password_reset_tokens
-- ----------------------------
DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `otp_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reset_token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `failed_attempts` int NOT NULL DEFAULT 0,
  `otp_verified_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_password_reset_token_hash`(`reset_token_hash` ASC) USING BTREE,
  INDEX `idx_password_reset_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_password_reset_expires_at`(`expires_at` ASC) USING BTREE,
  INDEX `idx_password_reset_user_pending`(`user_id` ASC, `used_at` ASC, `created_at` ASC) USING BTREE,
  CONSTRAINT `fk_password_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of password_reset_tokens
-- ----------------------------
INSERT INTO `password_reset_tokens` VALUES ('31d56e33-2b46-48c0-af2a-25d308cd4831', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', 'b2b40cabd186282f3efcd182ee208258b70420142289aa29e37fbc8aa3ba4fb9', 'eba3ac3b459ef5bfb3d7b642882344aa6c5271166750fa3cb8ead60e2c78a10e', '2026-12-12 01:08:17', '2026-12-12 00:58:25', '2026-12-12 00:57:44', 1, '2026-12-12 00:58:17');
INSERT INTO `password_reset_tokens` VALUES ('675cc153-a858-4859-933d-b928884f1107', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '275bc6dcd2fb4024be069f64291077ecf310cc074194886c54bfdc79266d5a56', 'fe03fb299a61b4a40c1d9956d3affe4068ee789cb287676ea6953459db0cfbb4', '2026-12-12 01:05:17', '2026-12-12 00:55:35', '2026-12-12 00:55:02', 0, '2026-12-12 00:55:17');
INSERT INTO `password_reset_tokens` VALUES ('b80a8afa-83ad-4208-8ef7-98567594acf3', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '7a877bd4d03219b84add3f4aa70b0c84b44d494f8784abbad391b0bee63bfd0c', 'fddc4735f1a8e1caf223384ab308c39e5e0fb8d14a99c2c2692a091f0b90c4e4', '2026-12-12 01:06:33', '2026-12-12 00:56:48', '2026-12-12 00:56:11', 0, '2026-12-12 00:56:33');

-- ----------------------------
-- Table structure for payment_refunds
-- ----------------------------
DROP TABLE IF EXISTS `payment_refunds`;
CREATE TABLE `payment_refunds`  (
  `request_id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `requested_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15, 2) NOT NULL,
  `status` varchar(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_response_code` varchar(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `provider_transaction_status` varchar(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `provider_refund_no` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `processed_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `provider_message` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `submitted_at` datetime NULL DEFAULT NULL,
  `completed_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`request_id`) USING BTREE,
  UNIQUE INDEX `uq_payment_refunds_payment`(`payment_id` ASC) USING BTREE,
  INDEX `idx_payment_refunds_status_updated_at`(`status` ASC, `updated_at` ASC) USING BTREE,
  INDEX `idx_payment_refunds_created_at`(`created_at` ASC) USING BTREE,
  CONSTRAINT `fk_payment_refunds_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_payment_refunds_amount` CHECK (`amount` > 0),
  CONSTRAINT `chk_payment_refunds_status` CHECK (`status` in ('PENDING','SUBMITTING','PROCESSING','SUCCEEDED','REJECTED','REQUIRES_REVIEW'))
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of payment_refunds
-- ----------------------------
INSERT INTO `payment_refunds` VALUES ('26a41ac41d86497297894651fd912796', '395c1ef6-2535-42a5-9139-114ce290fa6b', '1540e71d-4390-450e-885c-71921b6b9f3b', 1205250.00, 'REQUIRES_REVIEW', '99', NULL, NULL, '2026-12-06 19:06:55', '2026-12-06 19:06:56', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payment_refunds` VALUES ('b8983cf2ec404ea1b84b584f14788c82', 'a6ff4bfb-74f4-45a1-b387-62a810c6fec7', '1540e71d-4390-450e-885c-71921b6b9f3b', 1037500.00, 'REQUIRES_REVIEW', '99', NULL, NULL, '2026-12-06 19:20:51', '2026-12-06 19:20:51', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payment_refunds` VALUES ('bc204a6652874e0b93e939e0829d9de9', '74f0cc74-f7aa-48e8-951d-56bfe58fa647', '1540e71d-4390-450e-885c-71921b6b9f3b', 4576400.00, 'REQUIRES_REVIEW', '99', NULL, NULL, '2026-12-06 19:17:08', '2026-12-06 19:17:08', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payment_refunds` VALUES ('bfe0f0b505ac410f988365648c62c275', 'c2115fff-df64-4c1f-acb8-bc0b5a63e3cc', '1540e71d-4390-450e-885c-71921b6b9f3b', 1344890.00, 'REQUIRES_REVIEW', '99', NULL, NULL, '2026-12-06 18:54:22', '2026-12-06 18:54:22', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payment_refunds` VALUES ('e79d0defadf641e887f3041b39fe6b7a', 'f89edb7a-d76f-41bc-9b99-65697ef0a1b0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 4274900.00, 'REQUIRES_REVIEW', '99', NULL, NULL, '2026-12-07 02:56:43', '2026-12-07 03:00:12', '1540e71d-4390-450e-885c-71921b6b9f3b', 'Thay đổi nhu cầu mua hàng', 'MISSING_SIGNATURE', '2026-12-07 03:00:11', NULL);

-- ----------------------------
-- Table structure for payments
-- ----------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `amount` decimal(15, 2) NOT NULL,
  `refunded_amount` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `currency` char(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VND',
  `transaction_ref` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_transaction_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `bank_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `bank_transaction_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `response_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `transaction_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `provider_response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `failure_reason` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `paid_at` datetime NULL DEFAULT NULL,
  `expires_at` datetime NULL DEFAULT NULL,
  `refunded_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `confirmation_source` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `query_response_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `query_response_message` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `last_reconciled_at` datetime NULL DEFAULT NULL,
  `vnp_create_date` varchar(14) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_payments_transaction_ref`(`transaction_ref` ASC) USING BTREE,
  UNIQUE INDEX `uq_payments_provider_transaction`(`payment_method` ASC, `provider_transaction_no` ASC) USING BTREE,
  INDEX `idx_payments_order_status`(`order_id` ASC, `status` ASC) USING BTREE,
  INDEX `idx_payments_expiration`(`status` ASC, `expires_at` ASC) USING BTREE,
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_payments_method` CHECK (`payment_method` in ('COD','VNPAY')),
  CONSTRAINT `chk_payments_status` CHECK (`status` in ('UNPAID','PENDING','PAID','FAILED','CANCELLED','EXPIRED','REFUND_PENDING','PARTIALLY_REFUNDED','REFUNDED')),
  CONSTRAINT `chk_payments_amount` CHECK (`amount` >= 0 and `refunded_amount` >= 0 and `refunded_amount` <= `amount`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of payments
-- ----------------------------
INSERT INTO `payments` VALUES ('09997db3-f0d5-436b-b8db-4ae48a326034', '6a315d89-144c-4849-bd63-e227d94b8e64', 'VNPAY', 'PAID', 3869450.00, 0.00, 'VND', '6D1D1508391541A88BB000BB42EAEC46', '15767004', 'NCB', 'VNP15767004', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261212015405\",\"vnp_TransactionNo\":\"15767004\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 6D1D1508391541A88BB000BB42EAEC46\",\"vnp_TxnRef\":\"6D1D1508391541A88BB000BB42EAEC46\",\"vnp_Amount\":\"386945000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15767004\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-12 01:54:05', '2026-12-12 02:08:30', NULL, '2026-12-12 01:53:30', '2026-12-12 01:54:16', 'RETURN', NULL, NULL, NULL, '20261212015330');
INSERT INTO `payments` VALUES ('0a8038a1-6789-4f3a-b519-e4c69dd6a844', 'c065584b-b2a0-49f7-ae82-e55d22bb7b71', 'COD', 'CANCELLED', 25655400.00, 0.00, 'VND', 'CA2553D1523B48BBBCC77B36F0687AB9', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-02 01:13:13', '2026-12-02 01:17:57', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('11b8eedc-2e27-4aaa-bcb2-302ba2b2c4c1', '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'VNPAY', 'PAID', 9877500.00, 0.00, 'VND', '689816FC199A4735B5DBC6C2937637D2', '15758687', 'NCB', 'VNP15758687', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261204011339\",\"vnp_TransactionNo\":\"15758687\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 689816FC199A4735B5DBC6C2937637D2\",\"vnp_TxnRef\":\"689816FC199A4735B5DBC6C2937637D2\",\"vnp_Amount\":\"987750000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15758687\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-04 01:13:39', '2026-12-04 01:32:36', NULL, '2026-12-04 01:17:36', '2026-12-04 01:18:05', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('1a134650-198a-4162-a4a1-1599773c2fd3', 'afd6a898-e696-4614-9553-78ba36375d57', 'COD', 'CANCELLED', 8905500.00, 0.00, 'VND', '982E6DB62B35455D80ACA59717ADAA4D', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 23:17:28', '2026-12-01 23:18:03', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('32dfe322-d9cb-413f-86dd-62fc3c6ba148', '1a0ad771-75bd-4ad4-9421-6e38b0c7d1d1', 'VNPAY', 'PENDING', 9848900.00, 0.00, 'VND', '72222551B0DE424DA24338B777896F7E', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:23:27', NULL, '2026-12-01 03:08:27', '2026-12-01 03:08:27', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('33c78015-a014-4979-a25d-14e58933a677', 'a7139e45-a1cd-462a-bd68-bc980ce82911', 'VNPAY', 'REFUND_PENDING', 3969950.00, 0.00, 'VND', '077CACDFCD7A4B689E31F22B794EA885', '15755672', 'NCB', 'VNP15755672', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261201230328\",\"vnp_TransactionNo\":\"15755672\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 077CACDFCD7A4B689E31F22B794EA885\",\"vnp_TxnRef\":\"077CACDFCD7A4B689E31F22B794EA885\",\"vnp_Amount\":\"396995000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15755672\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-01 23:03:28', '2026-12-01 23:22:17', NULL, '2026-12-01 23:07:18', '2026-12-01 23:15:35', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('395c1ef6-2535-42a5-9139-114ce290fa6b', '55dcb7f5-50f0-4dce-afe5-38076cb0ef0d', 'VNPAY', 'REFUND_PENDING', 1205250.00, 0.00, 'VND', '6646513550C74EC88D62EFF30AF2A937', '15760790', 'NCB', 'VNP15760790', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206185551\",\"vnp_TransactionNo\":\"15760790\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 6646513550C74EC88D62EFF30AF2A937\",\"vnp_TxnRef\":\"6646513550C74EC88D62EFF30AF2A937\",\"vnp_Amount\":\"120525000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760790\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 18:55:51', '2026-12-06 19:14:57', NULL, '2026-12-06 18:59:57', '2026-12-06 19:01:38', 'RETURN', NULL, NULL, NULL, '20261206185957');
INSERT INTO `payments` VALUES ('3961436f-1fa5-437e-b263-b760b0a64dfd', '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'COD', 'CANCELLED', 19653000.00, 0.00, 'VND', '440BEE4941D44EA9BC9E73379483C388', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-04 02:17:15', '2026-12-04 02:45:50', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('3d6ef60b-22e5-4a54-950d-fed9b3ca9147', '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 'COD', 'UNPAID', 1933250.00, 0.00, 'VND', 'C8C943F91485464AA0938ABC4846B5B4', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06 13:16:51', '2026-12-06 13:16:51', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('406690de-4022-4aae-8e3a-a808298352bb', '502076e6-6fbb-4686-acc8-8a32e7af4ad2', 'VNPAY', 'PAID', 12078900.00, 0.00, 'VND', 'C5F585EDA1794A519A38137921C356EE', '15767100', 'NCB', 'VNP15767100', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261212095920\",\"vnp_TransactionNo\":\"15767100\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang C5F585EDA1794A519A38137921C356EE\",\"vnp_TxnRef\":\"C5F585EDA1794A519A38137921C356EE\",\"vnp_Amount\":\"1207890000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15767100\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-12 09:59:20', '2026-12-12 10:14:01', NULL, '2026-12-12 09:59:01', '2026-12-12 09:59:35', 'RETURN', NULL, NULL, NULL, '20261212095901');
INSERT INTO `payments` VALUES ('4143e93b-35de-44c3-bf5b-e243dea55eb7', 'c0267a53-b4ce-44ca-bb13-de5505cac3b1', 'VNPAY', 'PENDING', 3881400.00, 0.00, 'VND', '5A252B2B242E4AC7A8AB38EBFE6648BD', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:35:11', NULL, '2026-12-01 03:20:11', '2026-12-01 03:20:11', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('4384c5bf-2d41-417d-8b72-4a58031b6b5a', '4f6409e6-f5c6-49c8-9ae9-e220173a94e9', 'VNPAY', 'PENDING', 4757300.00, 0.00, 'VND', '7F499FDA11144E6C83A98B31A7662FC0', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:53:10', NULL, '2026-12-01 02:38:10', '2026-12-01 02:38:10', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('60605a4f-5e37-475d-a884-d6fedf1ca5ba', 'b89fa637-d8e9-4e52-a41e-7e277a37fb50', 'VNPAY', 'PENDING', 2562000.00, 0.00, 'VND', '1A603ED448874660A844E07D11C9FE20', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 11:13:03', NULL, '2026-12-01 10:58:03', '2026-12-01 10:58:03', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('61846d07-09d4-4193-a65d-0917837dd473', 'afeda528-7d9f-4503-8228-c731689ebf87', 'COD', 'PAID', 15198900.00, 0.00, 'VND', '09F3ADBADC9B4CEE80D0A14DB9AAE025', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-04 00:22:41', NULL, NULL, '2026-12-02 03:36:29', '2026-12-04 00:22:41', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('685bd1f9-49a0-4de9-a62d-971fbe3ca1a6', 'aa86488f-f3d1-4115-b231-d2ac6f2e96a4', 'VNPAY', 'PAID', 9893200.00, 0.00, 'VND', '5AACDFC0DA3545498D67B5B083C68925', '15763485', 'NCB', 'VNP15763485', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261209044005\",\"vnp_TransactionNo\":\"15763485\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 5AACDFC0DA3545498D67B5B083C68925\",\"vnp_TxnRef\":\"5AACDFC0DA3545498D67B5B083C68925\",\"vnp_Amount\":\"989320000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15763485\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-09 04:40:05', '2026-12-09 04:54:45', NULL, '2026-12-09 04:39:45', '2026-12-09 04:40:11', 'RETURN', NULL, NULL, NULL, '20261209043945');
INSERT INTO `payments` VALUES ('6d6b9200-37b6-41b3-ae1f-55cb40cdd715', '19d54526-e442-43cc-8927-bf75a7277fb5', 'VNPAY', 'PENDING', 5075450.00, 0.00, 'VND', 'B646C56A204C49548744AAD3F1113ECC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 10:55:56', NULL, '2026-12-01 10:40:56', '2026-12-01 10:40:56', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('6f85aaf2-0f0f-4770-9794-82c678ade913', '6ae8a89f-49a0-4a16-91b7-42a8e48898f9', 'VNPAY', 'PENDING', 8493200.00, 0.00, 'VND', '0A9599CD5F9D49A997FCA30D1C81A150', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-09 04:51:26', NULL, '2026-12-09 04:36:26', '2026-12-09 04:36:26', NULL, NULL, NULL, NULL, '20261209043626');
INSERT INTO `payments` VALUES ('74f0cc74-f7aa-48e8-951d-56bfe58fa647', '91fc9ee6-ea55-4126-87df-ea269715bbaa', 'VNPAY', 'REFUND_PENDING', 4576400.00, 0.00, 'VND', '52EA357D7E2B40E4A6B7905164866E45', '15760798', 'NCB', 'VNP15760798', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206191012\",\"vnp_TransactionNo\":\"15760798\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 52EA357D7E2B40E4A6B7905164866E45\",\"vnp_TxnRef\":\"52EA357D7E2B40E4A6B7905164866E45\",\"vnp_Amount\":\"457640000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760798\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 19:10:12', '2026-12-06 19:29:19', NULL, '2026-12-06 19:14:19', '2026-12-06 19:15:50', 'RETURN', NULL, NULL, NULL, '20261206191419');
INSERT INTO `payments` VALUES ('7eaedd12-0cb8-4073-b5d2-6554ddaef088', '4ef627ec-a656-43f2-b019-ac532c4f22a5', 'COD', 'PENDING', 5075450.00, 0.00, 'VND', '55FB98BB67D54E36BFA8C34E86B6C7AE', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:09:09', '2026-12-01 02:09:09', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('8d99ae52-1b54-40be-981f-869cc88b6435', '433b8cd4-ecca-461a-86db-248f7784af4f', 'VNPAY', 'PENDING', 9855500.00, 0.00, 'VND', 'C1380D81A22843FE9BB3262ADE4CBCC7', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 03:44:56', NULL, '2026-12-01 03:29:56', '2026-12-01 03:29:56', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('a49f51ac-222a-47e4-ad5b-0b1bc9bef124', 'ca23dd5d-48cb-4ee6-a1e9-379b5f54a32e', 'VNPAY', 'REFUND_PENDING', 3869450.00, 0.00, 'VND', 'DBABBF228FE2487D932893C4A1EC9793', '15754825', 'NCB', 'VNP15754825', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261201113945\",\"vnp_TransactionNo\":\"15754825\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang DBABBF228FE2487D932893C4A1EC9793\",\"vnp_TxnRef\":\"DBABBF228FE2487D932893C4A1EC9793\",\"vnp_Amount\":\"386945000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15754825\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-01 11:39:45', '2026-12-01 11:58:32', NULL, '2026-12-01 11:43:32', '2026-12-01 23:18:43', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('a6ff4bfb-74f4-45a1-b387-62a810c6fec7', '3a172527-9c20-4f0a-918d-c8b008a0a46b', 'VNPAY', 'REFUND_PENDING', 1037500.00, 0.00, 'VND', '6688F68D80B44CD1B3AF7FB2C2C2A226', '15760800', 'NCB', 'VNP15760800', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206191946\",\"vnp_TransactionNo\":\"15760800\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 6688F68D80B44CD1B3AF7FB2C2C2A226\",\"vnp_TxnRef\":\"6688F68D80B44CD1B3AF7FB2C2C2A226\",\"vnp_Amount\":\"103750000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760800\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 19:19:46', '2026-12-06 19:34:26', NULL, '2026-12-06 19:19:26', '2026-12-06 19:20:22', 'RETURN', NULL, NULL, NULL, '20261206191926');
INSERT INTO `payments` VALUES ('a72bf3a6-6260-449b-a455-364f19336fc2', 'cc208338-bf5c-4b68-a8ed-f85e9dcf7ca7', 'COD', 'CANCELLED', 12107500.00, 0.00, 'VND', 'D2E9599ABA514E169DC283C00217C2B5', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-07 02:52:32', '2026-12-07 02:52:59', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('b7481527-43a4-4a05-b1c4-f132efe05d01', '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'COD', 'PAID', 8927500.00, 0.00, 'VND', 'FB16E69D4DAF4AD5B6697655A43DF3E4', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06 13:52:19', NULL, NULL, '2026-12-06 13:22:42', '2026-12-06 13:52:20', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('bca92b8b-6ad1-4e8c-9b83-494b412b8dee', '938478a1-58fd-4796-958e-d65c5d54c41a', 'COD', 'UNPAID', 1216250.00, 0.00, 'VND', 'C85EE5AE7FD2493AADE54FBCDE80D52E', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06 15:05:31', '2026-12-06 15:05:31', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('c2115fff-df64-4c1f-acb8-bc0b5a63e3cc', 'f976bb2c-3a26-4bf0-9b1e-3457c25f0a2f', 'VNPAY', 'REFUND_PENDING', 1344890.00, 0.00, 'VND', '19F1801F32EE4D96B43D317A65A70AF2', '15760747', 'NCB', 'VNP15760747', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206171047\",\"vnp_TransactionNo\":\"15760747\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 19F1801F32EE4D96B43D317A65A70AF2\",\"vnp_TxnRef\":\"19F1801F32EE4D96B43D317A65A70AF2\",\"vnp_Amount\":\"134489000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760747\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 17:10:47', '2026-12-06 17:29:54', NULL, '2026-12-06 17:14:54', '2026-12-06 18:52:17', 'RETURN', NULL, NULL, NULL, '20261206171454');
INSERT INTO `payments` VALUES ('c96c9bac-85d8-416f-8c2a-4cd48971cdb3', '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'COD', 'PAID', 1338290.00, 0.00, 'VND', 'F214D83373714F7B90F40449D34C552B', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06 13:11:42', NULL, NULL, '2026-12-06 12:55:47', '2026-12-06 13:11:42', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('d50e3447-0e6c-4bd9-8547-258803a236b2', 'fdfdcb5a-a18a-4ee8-901e-7663b82a9b36', 'COD', 'CANCELLED', 4583000.00, 0.00, 'VND', 'A2F34842B05046AAA66C6518152F9DE0', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 23:09:42', '2026-12-01 23:16:15', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('ded926fa-4eee-48a3-b7cc-5cbe7074e5e9', '1ed04d34-2830-42cd-9e1c-3b6c701ac0cd', 'COD', 'PENDING', 3829850.00, 0.00, 'VND', 'PAY-ff3c9d59-42e5-467a-bfb5-508e7ff25b92', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-30 16:25:28', '2026-11-30 16:25:28', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('e1353709-92ff-452d-a49a-0b75ad6b5b92', 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'VNPAY', 'REFUND_PENDING', 1950850.00, 0.00, 'VND', '869CE0E5460046DC8A3BF19CD6986BCE', '15760709', 'NCB', 'VNP15760709', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206162859\",\"vnp_TransactionNo\":\"15760709\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 869CE0E5460046DC8A3BF19CD6986BCE\",\"vnp_TxnRef\":\"869CE0E5460046DC8A3BF19CD6986BCE\",\"vnp_Amount\":\"195085000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760709\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 16:28:59', '2026-12-06 16:48:02', NULL, '2026-12-06 16:33:02', '2026-12-09 02:35:42', 'RETURN', NULL, NULL, NULL, NULL);
INSERT INTO `payments` VALUES ('e4af8330-58db-45de-afd7-0af4b4f4c432', 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'VNPAY', 'PAID', 1908750.00, 0.00, 'VND', 'A71A302140E74A5698B9C496E966237D', '15760812', 'NCB', 'VNP15760812', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261206200637\",\"vnp_TransactionNo\":\"15760812\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang A71A302140E74A5698B9C496E966237D\",\"vnp_TxnRef\":\"A71A302140E74A5698B9C496E966237D\",\"vnp_Amount\":\"190875000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760812\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-06 20:06:37', '2026-12-06 20:21:17', NULL, '2026-12-06 20:06:17', '2026-12-06 20:06:42', 'RETURN', NULL, NULL, NULL, '20261206200617');
INSERT INTO `payments` VALUES ('f89edb7a-d76f-41bc-9b99-65697ef0a1b0', '286164f0-0227-4f4a-9114-05e8bc0d2f1e', 'VNPAY', 'REFUND_PENDING', 4274900.00, 0.00, 'VND', '33696AB1A03D438DB359B24EC9AB7905', '15760972', 'NCB', 'VNP15760972', '00', '00', '{\"vnp_BankCode\":\"NCB\",\"vnp_PayDate\":\"20261207025538\",\"vnp_TransactionNo\":\"15760972\",\"vnp_TmnCode\":\"FBNJMVXH\",\"vnp_OrderInfo\":\"Thanh toan don hang 33696AB1A03D438DB359B24EC9AB7905\",\"vnp_TxnRef\":\"33696AB1A03D438DB359B24EC9AB7905\",\"vnp_Amount\":\"427490000\",\"vnp_CardType\":\"ATM\",\"vnp_TransactionStatus\":\"00\",\"vnp_BankTranNo\":\"VNP15760972\",\"vnp_ResponseCode\":\"00\"}', NULL, '2026-12-07 02:55:38', '2026-12-07 03:10:12', NULL, '2026-12-07 02:55:12', '2026-12-07 02:56:43', 'RETURN', NULL, NULL, NULL, '20261207025512');
INSERT INTO `payments` VALUES ('f9f7068d-bc50-4619-843e-a953b7f51d2a', 'd1d05939-118c-4f16-a75a-cddc65bfd3d9', 'VNPAY', 'PENDING', 2562000.00, 0.00, 'VND', '249A715C07254B3397A487DCB44BBE77', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-01 02:49:56', NULL, '2026-12-01 02:34:56', '2026-12-01 02:34:56', NULL, NULL, NULL, NULL, NULL);

-- ----------------------------
-- Table structure for permissions
-- ----------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_permissions_name`(`name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 20 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of permissions
-- ----------------------------
INSERT INTO `permissions` VALUES (1, 'DASHBOARD_READ', 'Xem Dashboard', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (2, 'CUSTOMER_READ', 'Xem danh sách và chi tiết khách hàng', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (3, 'CUSTOMER_MANAGE', 'Thêm, sửa, xóa, khóa và mở khóa khách hàng', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (4, 'PRODUCT_READ', 'Xem danh sách và chi tiết sản phẩm', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (5, 'PRODUCT_MANAGE', 'Thêm, sửa và xóa sản phẩm', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (6, 'BRAND_READ', 'Xem danh sách và chi tiết thương hiệu', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (7, 'BRAND_MANAGE', 'Thêm, sửa và xóa thương hiệu', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (8, 'ORDER_READ', 'Xem danh sách, chi tiết và tìm kiếm đơn hàng', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (9, 'ORDER_MANAGE', 'Xác nhận, cập nhật trạng thái và hủy đơn hàng', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (10, 'INVENTORY_READ', 'Xem thông tin tồn kho', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (11, 'INVENTORY_MANAGE', 'Điều chỉnh, nhập và xuất kho', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (12, 'BANNER_READ', 'Xem danh sách và chi tiết banner', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (13, 'BANNER_MANAGE', 'Thêm, sửa, xóa và bật/tắt banner', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (14, 'SUPPLIER_READ', 'Xem danh sách và chi tiết nhà cung cấp', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (15, 'SUPPLIER_MANAGE', 'Thêm, sửa và xóa nhà cung cấp', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (16, 'REPORT_READ', 'Xem các báo cáo hệ thống', '2026-11-15 23:35:52');
INSERT INTO `permissions` VALUES (17, 'CUSTOMER_SUPPORT', 'Tiếp nhận và hỗ trợ khách hàng qua chat realtime', '2026-11-24 13:42:27');
INSERT INTO `permissions` VALUES (19, 'CUSTOMER_SUPPORT_MANAGE', 'Giám sát, phân công, đóng và mở lại hội thoại hỗ trợ khách hàng', '2026-12-12 04:53:23');

-- ----------------------------
-- Table structure for product_categories
-- ----------------------------
DROP TABLE IF EXISTS `product_categories`;
CREATE TABLE `product_categories`  (
  `product_id` bigint NOT NULL,
  `category_id` bigint NOT NULL,
  PRIMARY KEY (`product_id`, `category_id`) USING BTREE,
  INDEX `fk_product_categories_category`(`category_id` ASC) USING BTREE,
  CONSTRAINT `fk_product_categories_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_product_categories_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_categories
-- ----------------------------
INSERT INTO `product_categories` VALUES (1, 3);
INSERT INTO `product_categories` VALUES (1, 4);
INSERT INTO `product_categories` VALUES (1, 6);
INSERT INTO `product_categories` VALUES (2, 3);
INSERT INTO `product_categories` VALUES (2, 4);
INSERT INTO `product_categories` VALUES (2, 6);
INSERT INTO `product_categories` VALUES (3, 1);
INSERT INTO `product_categories` VALUES (3, 5);
INSERT INTO `product_categories` VALUES (3, 6);
INSERT INTO `product_categories` VALUES (4, 3);
INSERT INTO `product_categories` VALUES (4, 4);
INSERT INTO `product_categories` VALUES (5, 3);
INSERT INTO `product_categories` VALUES (5, 4);
INSERT INTO `product_categories` VALUES (5, 6);
INSERT INTO `product_categories` VALUES (6, 1);
INSERT INTO `product_categories` VALUES (6, 5);
INSERT INTO `product_categories` VALUES (7, 2);
INSERT INTO `product_categories` VALUES (7, 5);
INSERT INTO `product_categories` VALUES (8, 1);
INSERT INTO `product_categories` VALUES (8, 5);
INSERT INTO `product_categories` VALUES (8, 6);
INSERT INTO `product_categories` VALUES (9, 1);
INSERT INTO `product_categories` VALUES (9, 5);
INSERT INTO `product_categories` VALUES (10, 1);
INSERT INTO `product_categories` VALUES (10, 5);
INSERT INTO `product_categories` VALUES (11, 1);
INSERT INTO `product_categories` VALUES (11, 5);
INSERT INTO `product_categories` VALUES (11, 6);
INSERT INTO `product_categories` VALUES (12, 2);
INSERT INTO `product_categories` VALUES (12, 5);
INSERT INTO `product_categories` VALUES (13, 1);
INSERT INTO `product_categories` VALUES (13, 5);
INSERT INTO `product_categories` VALUES (13, 6);
INSERT INTO `product_categories` VALUES (14, 3);
INSERT INTO `product_categories` VALUES (14, 5);
INSERT INTO `product_categories` VALUES (15, 1);
INSERT INTO `product_categories` VALUES (15, 5);
INSERT INTO `product_categories` VALUES (16, 1);
INSERT INTO `product_categories` VALUES (16, 5);
INSERT INTO `product_categories` VALUES (17, 1);
INSERT INTO `product_categories` VALUES (17, 5);
INSERT INTO `product_categories` VALUES (17, 6);
INSERT INTO `product_categories` VALUES (18, 1);
INSERT INTO `product_categories` VALUES (18, 5);
INSERT INTO `product_categories` VALUES (18, 6);
INSERT INTO `product_categories` VALUES (19, 1);
INSERT INTO `product_categories` VALUES (19, 5);
INSERT INTO `product_categories` VALUES (19, 6);
INSERT INTO `product_categories` VALUES (20, 1);
INSERT INTO `product_categories` VALUES (20, 5);
INSERT INTO `product_categories` VALUES (21, 1);
INSERT INTO `product_categories` VALUES (21, 5);
INSERT INTO `product_categories` VALUES (22, 1);
INSERT INTO `product_categories` VALUES (22, 5);
INSERT INTO `product_categories` VALUES (23, 1);
INSERT INTO `product_categories` VALUES (23, 5);
INSERT INTO `product_categories` VALUES (23, 6);
INSERT INTO `product_categories` VALUES (24, 1);
INSERT INTO `product_categories` VALUES (24, 5);
INSERT INTO `product_categories` VALUES (25, 2);
INSERT INTO `product_categories` VALUES (25, 5);
INSERT INTO `product_categories` VALUES (26, 1);
INSERT INTO `product_categories` VALUES (26, 5);
INSERT INTO `product_categories` VALUES (27, 1);
INSERT INTO `product_categories` VALUES (27, 5);
INSERT INTO `product_categories` VALUES (28, 1);
INSERT INTO `product_categories` VALUES (28, 5);
INSERT INTO `product_categories` VALUES (28, 6);
INSERT INTO `product_categories` VALUES (29, 1);
INSERT INTO `product_categories` VALUES (29, 5);
INSERT INTO `product_categories` VALUES (31, 3);
INSERT INTO `product_categories` VALUES (31, 5);
INSERT INTO `product_categories` VALUES (32, 2);
INSERT INTO `product_categories` VALUES (33, 2);

-- ----------------------------
-- Table structure for product_images
-- ----------------------------
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `variant_id` bigint NULL DEFAULT NULL,
  `url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DETAIL',
  `sort_order` int NOT NULL DEFAULT 0,
  `public_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_product_images_variant`(`variant_id` ASC, `product_id` ASC) USING BTREE,
  INDEX `idx_images_product_variant`(`product_id` ASC, `variant_id` ASC) USING BTREE,
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_product_images_variant` FOREIGN KEY (`variant_id`, `product_id`) REFERENCES `product_variants` (`id`, `product_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 153 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_images
-- ----------------------------
INSERT INTO `product_images` VALUES (1, 1, NULL, 'https://cdn.hstatic.net/products/1000122386/gmw-bz5000d-1_193105f84d2c4e31904666ad5434ffe8_master.png', 'MAIN', 0, '');
INSERT INTO `product_images` VALUES (2, 2, NULL, 'https://product.hstatic.net/1000122386/product/ga-v01-1a_front_181fbe122c394f06a039099c5ee25614_master.jpg', 'MAIN', 0, NULL);
INSERT INTO `product_images` VALUES (3, 3, NULL, 'https://cdn.casio-vietnam.vn/wp-content/uploads/2025/06/EFK-100D-2A.jpg', 'MAIN', 0, NULL);
INSERT INTO `product_images` VALUES (4, 4, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ--lBIn8fCbzK_8q6yat_-EMKvyRIo-8GiR9mMJ_sV8g&s', 'MAIN', 0, NULL);
INSERT INTO `product_images` VALUES (5, 5, NULL, 'https://product.hstatic.net/1000122386/product/dw-5600bbn-1.png', 'MAIN', 0, NULL);
INSERT INTO `product_images` VALUES (6, 1, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAuqWRX3Wz12Yn_Bjl3XNEWuIyE7RBcMOA-4vzsV1yWFHW8C6nSwM-y2y_&s=10', 'DETAIL', 1, '');
INSERT INTO `product_images` VALUES (7, 1, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgsIdRvJh83F_ZxHRNzwxt_Ivqy6mzp2zo4ErxWpNt2Kx66SZ8Xe3gA2t-&s=10', 'DETAIL', 2, '');
INSERT INTO `product_images` VALUES (8, 1, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXU2WjA1VInplvlYZPvPxSBqtFy156wy2ZlL7HFw6fZZ8ujGbk6fBKyHw9&s=10', 'DETAIL', 3, '');
INSERT INTO `product_images` VALUES (9, 1, NULL, 'https://cdn.hstatic.net/products/1000122386/gmw-bz5000d-1_04_c66f1581afa34214b30e0ac4d6dc3590_master.jpg', 'DETAIL', 4, '');
INSERT INTO `product_images` VALUES (10, 2, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4GnRb5Nq2LE4991zYIDAC8mEWcVZiBgs96WE0JtSKHQ&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (11, 2, NULL, 'https://i.ebayimg.com/images/g/aRwAAeSwuVdpCLQ2/s-l1200.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (12, 2, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSly2_plPgF9BdFvd4a92R1YZS4PnTIwnHwq0D4On5mRg&s', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (13, 3, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRK6TcGB2C9kQQ7CkapQLAPFdR1B1G4YbFTJFpRdU6nhQ&s', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (14, 3, NULL, 'https://cdn.casio-vietnam.vn/wp-content/uploads/2025/06/z6716657762670_034dde992192c5a39618ca0399090dd6.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (15, 3, NULL, 'https://cdn.casio-vietnam.vn/wp-content/uploads/2025/06/z6716653008888_bb023ee75287aa7df6ec29f1c48bc9ab.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (16, 4, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvz1EM5Y5Q_Iwv9sw6-Lw7x_FCexhRUkDepO6s9Pf57GjEuSXDjxwiv2ZW&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (17, 4, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF3YyGiXCDwdAItgEXUjjnZ6OyIdT0yy35osnC2OWkbPjPNFchmj1KZMUr&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (18, 4, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYRIlGmufVfCWRvzfa98RtFZdju2fALjXjjndejHc2tg&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (19, 5, NULL, 'https://img.chrono24.com/images/uhren/43339554-82n7mofqau66j8dkbgy3ftze-ExtraLarge.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (20, 5, NULL, 'https://dynamic.zacdn.com/SOPafmN0yKsjTLe_qCBAkdOfptU=/filters:quality(70):format(webp)/https://static-sg.zacdn.com/p/g-shock-1805-8150734-4.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (21, 5, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0DUbyI2WueM7AJe32XoXd64pK-A8b_swlbzSqor5fDg&s', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (22, 6, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4GnRb5Nq2LE4991zYIDAC8mEWcVZiBgs96WE0JtSKHQ&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (23, 6, NULL, 'https://product.hstatic.net/200000054906/product/d232ee8b-172b-47fc-aa47-d23f4b8b8cc1_0821f848b3cb4d2ab3d79dcd03a86382_master.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (24, 6, NULL, 'https://m.media-amazon.com/images/I/612MUt83WyL._AC_UY900_.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (25, 6, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTulRfxj-1UDNNjQcETkb1B2zFibYNbYxFm8Cq4UXN-7sJPpSnHnDrPn94&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (26, 6, NULL, 'https://montres-outlet.com/_next/image?url=https%3A%2F%2Fimages.montres-outlet.com%2Fproducts%2Fdaniel-wellington-montre-daniel-wellington-classic-sheffield-36-mm-dw00100036--dw00100036-vue-4-v1778586657891.webp&w=1200&q=85', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (27, 6, NULL, 'https://www.danielwellington.com/cdn/shop/files/interchangeable-straps-black-classic.png?v=1751893545&width=1500', 'DETAIL', 6, NULL);
INSERT INTO `product_images` VALUES (28, 7, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBWUsIU3dsDgpRCznxbxsmLZivsBlCBEpIoh6L2NnBBw&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (29, 7, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7rxwKaeadaPiSsosttQ11hcjzXUpwVkIB0zxTAYGDpQ&s', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (30, 7, NULL, 'https://uk.danielwellington.com/cdn/shop/products/d965a25ddf4dca38d130d8c8e6efb05a451659c2.png?v=1742308342&width=780', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (31, 7, NULL, 'https://vn.danielwellington.com/cdn/shop/files/2818b3f3f1cc10b7b3e899271383c54bb4d702ac_b56a2313-3dde-40c4-887e-7554828cca27.png?v=1749707420&width=1500', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (32, 7, NULL, 'https://vn.danielwellington.com/cdn/shop/files/b0943ba1c97c9f8e1a8ea4905c644914f4241ab8_fb6e6ab5-b1be-40cb-8287-424ee4d89eab.png?v=1749707420&width=1500', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (33, 7, NULL, 'https://vn.danielwellington.com/cdn/shop/files/0700e9b57226d587f7e58e88fc945f51a662b857_8df7c618-7123-4d80-bce7-1cc79c9aaeba.png?v=1749707420&width=1500', 'DETAIL', 6, NULL);
INSERT INTO `product_images` VALUES (34, 8, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgOmqgTMs4r-LY3GQhTPPLD-j-BnIcmbNRhRuo6Z9dlBL_ekW5VcvD5q4&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (35, 8, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOtVdwPna9eDoWIyIrn1N0iIbS3-CGXgx8HcZF7Yytl1y4UaVvg0S4ms0&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (36, 8, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTdc80JGYjOC0pQj_cOoMyDqGDdY7ctsWRzBkx1QY4fw&s', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (37, 8, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsoZxVSyUq13ndtk52SFvNASXIkbKKiw4qvi062EdoxnMzjVijiu0I4ic&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (38, 8, 11, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTO2RyulJGDm23SikkMDR82-cVNoc0Mj7JSrZ0IYDD1zFK_7Az2qmYt34s&s=10', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (39, 9, 12, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQns57g-ZHvQbgjHrhXyAyHYeg_f3JgKwf4_d9YXSGGTsVgXnoWYyY7GPA&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (40, 9, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSjXsXClkPkdfdywf-Ywshfv7LXR2tG1Xr4t1zSUxLqnDsceFoOK6LahO5&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (41, 9, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNc1wFEpuiozNdumwc_LOgSESHgtJsTd_otF4DA1M_FETtHT61SETWl6w&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (42, 9, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAsL0OgXQSWGo5judG9luUAdjymEU1pSHCRGCuZJAwjFlq46AhU8IvDLo&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (43, 9, 13, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQguvmYsGtL9r2Ervwy-e0SqGPXTvLhc__PqdXGwNDxuQ&s=10', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (44, 10, 14, 'https://cdn.vuahanghieu.com/unsafe/0x900/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/product/2023/04/dong-ho-nam-citizen-bm7100-59e-mau-bac-64488a00dbdea-26042023091840.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (45, 10, 14, 'https://cdn.vuahanghieu.com/unsafe/0x900/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/product/2023/04/dong-ho-nam-citizen-bm7100-59e-mau-bac-64488a00d3525-26042023091840.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (46, 10, 14, 'https://cdn.vuahanghieu.com/unsafe/0x900/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/product/2023/04/dong-ho-nam-citizen-bm7100-59e-mau-bac-64488a00d830d-26042023091840.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (47, 10, 15, 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/nh8350-08e-2-53aafad9-c242-4e1b-838f-27d17c8ab902.jpg?v=1752918989383', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (48, 10, NULL, 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/nen-6-nh8350-08e-3.jpg?v=1763446349147', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (49, 11, 16, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwEIIdLjHhfwhh4euYGNqUTTtDZKhjiKPVbG5aAwJedhxYbuZwT9kVBdc&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (50, 11, 16, 'https://watchclick.com/cdn/shop/files/NY0040-09E_2_CITIZEN.jpg?v=1751531564&width=1445', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (51, 11, 16, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDyGHjhfQfADwJUD8OKotfpoH2cO05kzqHFTICpaTvqLW0M-LnBEBVQl0&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (52, 11, 17, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGCx_yUwAoOMKa7Hhcp90Atieh1KZdQeuN042y5DBH0Q&s', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (53, 12, 18, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUbNrApS965l4xOU9wnPmThmdrzUImpPy8YQ-Nq5Pg0zNA2605LV-jztPT&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (54, 12, 18, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGKrKgGmPCAvcGzyiNtGwMHDq9U-laZbmAlpNYXSf_D1TRGpeHAxtbVooD&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (55, 12, 18, 'https://trangdongho.vn/wp-content/uploads/2019/07/dong-ho-citizen-FE1081-59E-chinh-hang-2-2.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (56, 12, NULL, 'https://donghotantan.vn/images/products/2018/02/11/original/dong-ho-citizen-fe1081-59e-4-.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (57, 13, 19, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgdTHurnuVXV3btLzra2NyTuANz9SkXx8uBr5C0nIM2w&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (58, 13, 19, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4MrJEFaVIkdnJJpa5bE8UrtK_e0U1w5bBTlGmZmVMwiw0WxIsDUTm_7I&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (59, 13, 20, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHxK2KhAbtBvy9Rgc9rRcJe5niu0Oh3ne-QxEj1cI_3XOxFm-ZYKI6XJnB&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (60, 13, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRTc6HhaONzCEPv7UFMDTYb72QmTE_PCmdsAmYDqOm1kmYPMtt4jpDhp4&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (61, 13, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS2syPzdfLaE6HgPJAB-WWJyMFJWriCMjw3llT6gpRm_d-wS3KvsiBgAn5&s=10', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (62, 14, 21, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAJuuoUwvqsYcGB3n6yfJ9iXZmJC8H_29M0chMQ49tEGSb7-gevYYKap1m&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (63, 14, 21, 'https://watchzonebd.com/product/tissot-prx-powermatic-80-35mm-green-dial-watch-t1372071109100', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (64, 14, 22, 'https://toptenco.com.vn/vnt_upload/product/04_2024/T1372101111100_1.png', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (65, 14, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQad-00iw5OX2vOOWpxfGXVQ5HFj0dbKaSvqNcR6yJVoVa7eY-C3tCnh8Q&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (66, 15, 23, 'https://donghotantan.vn/images/products/2017/03/11/large/dong-ho-tissot-t006-428-11-038-02-.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (67, 15, 23, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdYlJZ6oHQ_0ZMeY7GY2DJypd2vg4cNZZzAqKo-U_9ZINqieTCOLr0-Xmy&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (68, 15, 23, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ14L_qky1ZuTRf_BZJn1snNbHb1BF2K3A0eg2Qf3BQ-ijfgb7IGN7Ox9k&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (69, 15, NULL, 'https://donghotantan.vn/images/products/2017/03/11/original/dong-ho-tissot-t006-428-11-038-02-3-.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (70, 16, 24, 'https://tse2.mm.bing.net/th/id/OIP.VldKKbO80aS7BVYIqBA9OQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (71, 16, 24, 'https://tse3.mm.bing.net/th/id/OIP.tHbTJL-cYJ07FUtsLhEYuAHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (72, 16, 25, 'https://donghoduyanh.com/images/products/2020/03/17/large/dong_ho_orient_bambino_2nd_generation_version_3_fac0000db0.jpg.webp', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (73, 16, NULL, 'https://orient-watch.vn/wp-content/uploads/2024/05/Orient-Bambino-8.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (74, 17, 26, 'https://product.hstatic.net/1000043302/product/dong-ho-chinh-hang-orient-mako-faa02002d9_grande.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (75, 17, 26, 'https://tse2.mm.bing.net/th/id/OIP.vRf2lPs6v3_aVts6Ue2NwwHaFi?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (76, 17, 26, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9tMzVWzB180jqzJO0VVprj48R5sC4hmeMX11aP9Lc-LoYWUWMc3CHof2N&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (77, 17, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTk_Ds431yheLbhFWag91VFktGl0dQTkcDC3eXcekhjaU5iFQuSwUqzYqRg&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (78, 17, NULL, 'https://image.donghohaitrieu.com/wp-content/uploads/2026/07/dong-ho-mako-2.jpg', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (79, 18, 27, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVjhWbdsUKDpXKh1_j7ubZSAi4BsEGdwyOmo-EkJPz1B1J_lQXRvVbdSc&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (80, 18, 27, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_QnRwRVbCE1_Qz5YZ0I5enbqvWXGzdcEgsusBuBcKlHRgAvFi33Zwjjpi&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (81, 18, 27, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-71ZFklfcXRST8RUgKkOUWi04LydMHij2HblaWX59leFeGZjIfViTlCk&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (82, 18, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvarOcmGYAtxKlxxkITYNvNMoR_brEzk1oARFWndR7BP79JT4q0WNQfoA&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (83, 19, 28, 'https://donghoduyanh.com/images/products/2026/06/05/resized/h82415130_1780637991.jpg.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (84, 19, 28, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1nWvOfAQNETVv11tM0Czz6pLLv9qQEzCyga3Gh68EwOrHQLnA4xEIZ9k&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (86, 19, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkrgGn6tJLBDcKJeM9hfFiAtJBVo4O0CqjyAMPhNpKuw&s', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (87, 20, 29, 'https://swissvina.com/files/sanpham/24890/1/jpg/dong-ho-grand-seiko-heritage-collection-sbgr255.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (88, 20, 29, 'https://hpauthentic.vn/wp-content/uploads/2023/11/Grand-Seiko-Heritage-Collection-SBGA211.webp', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (89, 20, 29, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRLIgDNx7-e6oMPtuMmtma-DIuYMG7XlusNj6D08fstsV93bfQwiQMp1Y&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (90, 20, 29, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1NBRzO3c74yXFk3J2uWqg3CbQ6WR--47NItAFrr-qeQ&s', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (91, 20, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXMUxqtyGYk-8QIJVmbNB-RHKPbvcJ3yJdrCeFF4PvVi42fRoQBn4r8bJq&s=10', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (92, 21, 30, 'https://am-s3-bucket-assets.s3.eu-west-2.amazonaws.com/roseberys/prod/lot_images/xlarge/3a29a345-8d9e-ed11-b835-d4548b6f1f2f/c53f5ecd-08a0-ed11-9a88-00224842e92f.jpeg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (93, 21, 30, 'https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcT_aFbrZXBUYNoUBL9SYGmhqFLclwmCeduSEKpp6VIjg7_kS7qK', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (94, 21, 30, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkKPj2Fa3Q9KS5Nc69iHHndSAvrm9sVPiM75hxQGIZRCR6Bb9OOL3Zvkje&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (95, 21, NULL, 'https://img.chrono24.com/images/uhren/dms7ay0pip6d-qmpjm9ptaid19ifsgo50pxsv-ExtraLarge.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (96, 22, 31, 'https://donghoduyanh.com/images/products/2022/05/16/large/ra-ak0007s10b_1652676616.jpg.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (97, 22, 31, 'https://viostore.vn/wp-content/uploads/2022/10/650efb088332446c1d23.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (98, 22, 31, 'https://image.donghohaitrieu.com/wp-content/uploads/2024/10/1-orient-sun-and-moon-ra-ak0801s30b.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (99, 22, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLS9b1ZVDwqNC8u2vV6wMJSjCWiQnkc7qwdSzqKxr3BItsUEfvKZdeGlY&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (100, 23, 32, 'https://cdn.casio-vietnam.vn/wp-content/uploads/2025/04/EFS-S570D-1A.png', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (101, 23, 32, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBWI2gc5-3SFRumOoTPdS86v-c4GslqNwxL_dH0BXXzIOlnmK8RBZgGkGb&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (102, 23, 32, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVu2RBN22PJdahjCzDTVuuDBN6zOFrUE4r9W-W-OmyywF7Em0tRbnvWLVd&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (103, 23, NULL, 'https://cdn.casio-vietnam.vn/wp-content/uploads/2020/10/z2952923464928_5951137777ffdc116d861506cf682298.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (104, 24, 33, 'https://donghotantan.vn/images/products/2026/03/06/large/citizen-ny4060-51l-1_1772797033.jpg.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (105, 24, 33, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeauqaqK4-yKxlXBblOoLPCv9SgX9VfYdSAFU-FHRKY27XHfaGmy65GdY&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (106, 24, 33, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2gU5tOraRt7w7OE6hRd47PAcrgWgnzIdFCZGeyctL5GwRBbieHylecN15&s=10', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (107, 24, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfOrLG4tX_sHnBQGatLWCMeTMa60wTfuMdgttN1iDjoFcRnvCP-sb8ymqY&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (108, 25, 34, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSz5___QZuIg-09OlD304zANNg2kaMyuVihKuSbUSf_cw&s=10', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (109, 25, 34, 'https://cdn.vuahanghieu.com/unsafe/0x0/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/news/content/2026/06/dong-ho-tissot-bellissima-t126-010-36-013-00-small-watch-26mm-mau-nau-vang-hong-3-jpg-1781751450-18062026095730.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (110, 25, 34, 'https://images.officialwatches.com/tis-bellissima-strap.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (111, 25, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTFv5h-Iefa3vSnKWyHSWRokib9ew712_tVwosV58uFZY5WRUMExVxvfk&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (112, 26, 35, 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style60-s-crown-chronograph-sary267.jpg.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (113, 26, 35, 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style-60-s-crown-chronograph-60th-anniversary-limited-edition-srpk61j1-1.webp', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (114, 26, 35, 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style-60-s-crown-chronograph-60th-anniversary-limited-edition-srpk61j1-8-1.webp', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (115, 26, NULL, 'https://sudospaces.com/sudo-donghoquanglam/uploads/2025/09/seiko-presage-style-60-s-crown-chronograph-60th-anniversary-limited-edition-srpk61j1-9-1.webp', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (116, 27, NULL, 'https://www.gregoryjewellers.com.au/wp-content/uploads/2025/10/SRPL71J_2.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (117, 27, NULL, 'https://bdtwatch.com/images/dong-ho-orient-star-retrograde-sde00002w0-1-1548243595-63854.webp', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (118, 27, 36, 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/re-av0137s00b-re-av0137s-2.jpg?v=1789463826003', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (119, 27, 36, 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/re-av0137s00b-re-av0137s-4.jpg?v=1789463828850', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (120, 27, NULL, 'https://bizweb.dktcdn.net/thumb/grande/100/423/012/products/re-av0137s00b-re-av0137s-3.jpg?v=1789463828017', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (121, 28, 37, 'https://donghotantan.vn/images/products/2019/04/11/large/citizen-bn0190-82e-.jpg.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (122, 28, 37, 'https://product.hstatic.net/1000223154/product/z2898990370436_0cc437f7433a72f9ffd252048d12fbe0_e97e3daa0db844d09530b7ebf2a80528_master.jpg', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (123, 28, 37, 'https://donghotantan.vn/images/products/2022/07/06/small/citizen-ca0030-61e-gioi-thieu-va-danh-gia-san-pham-1_1657082135.jpg', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (124, 28, NULL, 'https://donghotantan.vn/images/products/2022/07/06/small/1513492434_gallery14693_ca0030-61e-3_1657082135.jpg', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (125, 29, 38, 'https://hpauthentic.vn/wp-content/uploads/2024/04/Grand-Seiko-Elegance-Collection-SBGW301-6.webp', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (126, 29, 38, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHjjHJ_eXuH5m9nSvOaMqs-2Chm5uZFTcTfRZB3-EkcUywoW2eFZv_o0O4&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (127, 29, 38, 'https://hpauthentic.vn/wp-content/uploads/2024/04/Grand-Seiko-Elegance-Collection-SBGW301-4-247x247.webp', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (128, 29, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWFGPwP85KZTeosTGfeFa6n0OUgnI3yrFlHeibCemlBLRrjKq2trcm6EE&s=10', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (129, 31, NULL, 'https://danielwellingtons.com.vn/wp-content/uploads/2021/10/4af66966493e8b60d22f.jpg', 'MAIN', 1, NULL);
INSERT INTO `product_images` VALUES (130, 31, NULL, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKbsk7I0lcz4RK1j29xlntsXBA7oyNBM7ytpmDXKuEWc5knA4fwvXHEDw&s=10', 'DETAIL', 2, NULL);
INSERT INTO `product_images` VALUES (131, 31, NULL, 'https://vn.danielwellington.com/cdn/shop/files/96bdfba522aeadeeafade1e73f844d7f7aa3d4f5_66109a2d-f8c9-42ea-8db5-6d45bb64624a.png?v=1768463091&width=1500', 'DETAIL', 3, NULL);
INSERT INTO `product_images` VALUES (132, 31, NULL, 'https://vn.danielwellington.com/cdn/shop/files/fb41eb18d9d283b37c00e8c67554558bb4f82e16_bd69399f-4ca3-4f81-80ed-61d731e94510.png?v=1749707420&width=1500', 'DETAIL', 4, NULL);
INSERT INTO `product_images` VALUES (133, 31, 39, 'https://image.donghohaitrieu.com/wp-content/uploads/2023/09/DW00100007-4.jpg', 'DETAIL', 5, NULL);
INSERT INTO `product_images` VALUES (134, 31, 40, 'https://cdn-images.farfetch-contents.com/18/71/37/51/18713751_40596649_600.jpg', 'DETAIL', 6, NULL);
INSERT INTO `product_images` VALUES (135, 31, 41, 'https://image.donghohaitrieu.com/wp-content/uploads/2023/09/daniel-wellington-0107dw-nam-quartz-pin-day-da-8.jpg', 'DETAIL', 7, NULL);
INSERT INTO `product_images` VALUES (136, 31, 42, 'https://image.donghohaitrieu.com/wp-content/uploads/2023/09/DW00100039-1-2.jpg', 'DETAIL', 8, NULL);
INSERT INTO `product_images` VALUES (137, 32, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281219/watch/products/dd093d72-9a22-4c94-911f-cd7a06b53ea9.jpg', 'MAIN', 0, 'watch/products/dd093d72-9a22-4c94-911f-cd7a06b53ea9');
INSERT INTO `product_images` VALUES (138, 32, 45, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281225/watch/products/89822e11-d4da-48a0-bfbe-99a63aee51c0.png', 'DETAIL', 1, 'watch/products/89822e11-d4da-48a0-bfbe-99a63aee51c0');
INSERT INTO `product_images` VALUES (139, 32, 44, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281254/watch/products/68b676c2-411e-4158-b6b9-f177c66d4c2b.png', 'DETAIL', 5, 'watch/products/68b676c2-411e-4158-b6b9-f177c66d4c2b');
INSERT INTO `product_images` VALUES (140, 32, 43, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281263/watch/products/feba4ac7-cd8d-4061-978f-2ec0a53a7dc5.png', 'DETAIL', 6, 'watch/products/feba4ac7-cd8d-4061-978f-2ec0a53a7dc5');
INSERT INTO `product_images` VALUES (141, 32, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281237/watch/products/04155334-3f1c-45e5-ad27-375227233f7c.jpg', 'DETAIL', 2, 'watch/products/04155334-3f1c-45e5-ad27-375227233f7c');
INSERT INTO `product_images` VALUES (142, 32, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281243/watch/products/e9793165-d8cc-4cca-956c-bbfcb6bcd2e9.jpg', 'DETAIL', 4, 'watch/products/e9793165-d8cc-4cca-956c-bbfcb6bcd2e9');
INSERT INTO `product_images` VALUES (143, 32, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281239/watch/products/933a1542-aa5e-4396-b040-137f2c29839e.webp', 'DETAIL', 3, 'watch/products/933a1542-aa5e-4396-b040-137f2c29839e');
INSERT INTO `product_images` VALUES (144, 32, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795281272/watch/products/8fc587b9-93b1-4609-9ab5-9d65dea0c0a9.webp', 'DETAIL', 7, 'watch/products/8fc587b9-93b1-4609-9ab5-9d65dea0c0a9');
INSERT INTO `product_images` VALUES (145, 33, 46, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795339022/watch/products/11e6dfe9-51ec-4950-bf90-97dbe9d4d835.jpg', 'DETAIL', 6, 'watch/products/11e6dfe9-51ec-4950-bf90-97dbe9d4d835');
INSERT INTO `product_images` VALUES (146, 33, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795339011/watch/products/f4bdd0a2-dd8a-4b20-950e-69d96d31b1cd.webp', 'DETAIL', 5, 'watch/products/f4bdd0a2-dd8a-4b20-950e-69d96d31b1cd');
INSERT INTO `product_images` VALUES (147, 33, 47, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795338991/watch/products/12c7eab9-387c-4eea-9cd6-8405cdcc9115.webp', 'DETAIL', 3, 'watch/products/12c7eab9-387c-4eea-9cd6-8405cdcc9115');
INSERT INTO `product_images` VALUES (148, 33, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795338954/watch/products/b37b4068-0a29-4ae7-8e46-ac99954fac26.jpg', 'MAIN', 0, 'watch/products/b37b4068-0a29-4ae7-8e46-ac99954fac26');
INSERT INTO `product_images` VALUES (149, 33, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795338973/watch/products/8d1d3788-5057-4b42-a174-a1d24ea613ab.jpg', 'DETAIL', 1, 'watch/products/8d1d3788-5057-4b42-a174-a1d24ea613ab');
INSERT INTO `product_images` VALUES (150, 33, 48, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795338975/watch/products/fe43d1f2-66e7-4512-8443-94c2c39ecbb9.jpg', 'DETAIL', 2, 'watch/products/fe43d1f2-66e7-4512-8443-94c2c39ecbb9');
INSERT INTO `product_images` VALUES (151, 33, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795339001/watch/products/f03df336-48a5-4949-bc00-e3f89ff3ba40.jpg', 'DETAIL', 4, 'watch/products/f03df336-48a5-4949-bc00-e3f89ff3ba40');
INSERT INTO `product_images` VALUES (152, 33, NULL, 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1795339468/watch/products/a7ab229f-36a0-43db-9ab4-3ca2e9345ee2.webp', 'DETAIL', 7, 'watch/products/a7ab229f-36a0-43db-9ab4-3ca2e9345ee2');

-- ----------------------------
-- Table structure for product_reviews
-- ----------------------------
DROP TABLE IF EXISTS `product_reviews`;
CREATE TABLE `product_reviews`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_item_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `author_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `rating` int NOT NULL,
  `comment` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_product_reviews_order_item`(`order_item_id` ASC) USING BTREE,
  INDEX `fk_product_reviews_user`(`user_id` ASC) USING BTREE,
  INDEX `idx_product_reviews_product_date`(`product_id` ASC, `created_at` ASC, `id` ASC) USING BTREE,
  CONSTRAINT `fk_product_reviews_order_item` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_product_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_product_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_product_reviews_rating` CHECK (`rating` between 1 and 5)
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_reviews
-- ----------------------------
INSERT INTO `product_reviews` VALUES (1, 20, 24, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'Khách hàng', 5, 'Sản phẩm chất lượng, đẹp, sẽ ủng hộ thêm', '2026-12-09 03:41:31');

-- ----------------------------
-- Table structure for product_specification_values
-- ----------------------------
DROP TABLE IF EXISTS `product_specification_values`;
CREATE TABLE `product_specification_values`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `specification_id` bigint NOT NULL,
  `value_text` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `value_number` decimal(15, 2) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_product_specification`(`product_id` ASC, `specification_id` ASC) USING BTREE,
  INDEX `idx_psv_spec_number`(`specification_id` ASC, `value_number` ASC, `product_id` ASC) USING BTREE,
  INDEX `idx_psv_spec_text`(`specification_id` ASC, `value_text` ASC, `product_id` ASC) USING BTREE,
  CONSTRAINT `fk_psv_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_psv_specification` FOREIGN KEY (`specification_id`) REFERENCES `specifications` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_psv_value` CHECK (`value_text` is not null and `value_number` is null or `value_text` is null and `value_number` is not null)
) ENGINE = InnoDB AUTO_INCREMENT = 672 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_specification_values
-- ----------------------------
INSERT INTO `product_specification_values` VALUES (1, 1, 1, 'LCD MIP', NULL);
INSERT INTO `product_specification_values` VALUES (2, 1, 2, 'Khoảng 6 tháng sau khi sạc đầy; tùy điều kiện sử dụng', NULL);
INSERT INTO `product_specification_values` VALUES (3, 1, 3, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (4, 1, 4, '[\"Bluetooth\", \"Multi Band 6\", \"Tough Solar\", \"Giờ thế giới\", \"Bấm giờ\", \"Đếm ngược\", \"Báo thức\"]', NULL);
INSERT INTO `product_specification_values` VALUES (5, 1, 5, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (6, 1, 6, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (7, 2, 1, 'LCD lớn; kết hợp kim và số', NULL);
INSERT INTO `product_specification_values` VALUES (8, 2, 2, 'Khoảng 10 năm theo thông số Casio', NULL);
INSERT INTO `product_specification_values` VALUES (9, 2, 3, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (10, 2, 4, '[\"Giờ thế giới\", \"Bấm giờ\", \"Đếm ngược\", \"Báo thức\", \"Đèn LED kép\"]', NULL);
INSERT INTO `product_specification_values` VALUES (11, 2, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (12, 2, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (13, 3, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (14, 3, 2, 'Tùy mã và cấu hình bộ máy', NULL);
INSERT INTO `product_specification_values` VALUES (15, 3, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (16, 3, 4, '[\"Bộ máy cơ tự động\", \"Mặt số forged carbon\"]', NULL);
INSERT INTO `product_specification_values` VALUES (17, 3, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (18, 3, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (19, 4, 1, 'Màn hình điện tử', NULL);
INSERT INTO `product_specification_values` VALUES (20, 4, 2, 'Tùy mã sản phẩm', NULL);
INSERT INTO `product_specification_values` VALUES (21, 4, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (22, 4, 4, '[\"Hiển thị thời gian\", \"Lịch\", \"Các chức năng tiện ích tùy phiên bản\"]', NULL);
INSERT INTO `product_specification_values` VALUES (23, 4, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (24, 4, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (25, 5, 1, 'LCD 6 chữ số', NULL);
INSERT INTO `product_specification_values` VALUES (26, 5, 2, 'Khoảng 2 năm với pin SR621SW', NULL);
INSERT INTO `product_specification_values` VALUES (27, 5, 3, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (28, 5, 4, '[\"Giờ kép\", \"Bấm giờ\", \"Lịch\", \"Đèn LED\"]', NULL);
INSERT INTO `product_specification_values` VALUES (29, 5, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (30, 5, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (31, 6, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (32, 6, 2, 'Theo thông số của phiên bản bộ máy cụ thể', NULL);
INSERT INTO `product_specification_values` VALUES (33, 6, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (34, 6, 4, '[\"Hiển thị giờ\", \"Hiển thị phút\"]', NULL);
INSERT INTO `product_specification_values` VALUES (35, 6, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (36, 6, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (37, 7, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (38, 7, 2, 'Theo thông số của phiên bản bộ máy cụ thể', NULL);
INSERT INTO `product_specification_values` VALUES (39, 7, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (40, 7, 4, '[\"Hiển thị giờ\", \"Hiển thị phút\"]', NULL);
INSERT INTO `product_specification_values` VALUES (41, 7, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (42, 7, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (43, 8, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (44, 8, 2, 'Bộ máy cơ tự động, không sử dụng pin thông thường', NULL);
INSERT INTO `product_specification_values` VALUES (45, 8, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (46, 8, 4, '[\"Hiển thị giờ\", \"Hiển thị phút\", \"Hiển thị giây\", \"Lịch ngày\"]', NULL);
INSERT INTO `product_specification_values` VALUES (47, 8, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (48, 8, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (49, 9, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (50, 9, 2, 'Bộ máy cơ tự động, không sử dụng pin thông thường', NULL);
INSERT INTO `product_specification_values` VALUES (51, 9, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (52, 9, 4, '[\"Hiển thị giờ\", \"Hiển thị phút\", \"Hiển thị giây\", \"Lịch ngày\"]', NULL);
INSERT INTO `product_specification_values` VALUES (53, 9, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (54, 9, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (55, 10, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (56, 10, 2, 'Năng lượng ánh sáng Eco-Drive không thay pin', NULL);
INSERT INTO `product_specification_values` VALUES (57, 10, 5, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (58, 10, 6, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (59, 11, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (60, 11, 2, 'Bộ máy cơ tự động', NULL);
INSERT INTO `product_specification_values` VALUES (61, 11, 3, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (62, 11, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (63, 13, 1, 'Mặt số kim Tapisserie', NULL);
INSERT INTO `product_specification_values` VALUES (64, 13, 2, 'Trữ cót 80 giờ', NULL);
INSERT INTO `product_specification_values` VALUES (65, 13, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (66, 13, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (67, 18, 1, 'Mặt số 24h quân đội', NULL);
INSERT INTO `product_specification_values` VALUES (68, 18, 2, 'Lên dây tay - Trữ cót 80 giờ', NULL);
INSERT INTO `product_specification_values` VALUES (69, 18, 3, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (70, 18, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (71, 20, 1, 'Mặt số Snowflake', NULL);
INSERT INTO `product_specification_values` VALUES (72, 20, 2, 'Trữ cót 72 giờ', NULL);
INSERT INTO `product_specification_values` VALUES (73, 20, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (74, 20, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (75, 21, 1, 'Mặt số kim', NULL);
INSERT INTO `product_specification_values` VALUES (76, 21, 2, 'Tích trữ năng lượng bằng cơ học Kinetic', NULL);
INSERT INTO `product_specification_values` VALUES (77, 21, 3, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (78, 21, 6, 'false', NULL);
INSERT INTO `product_specification_values` VALUES (79, 28, 1, 'Mặt số đa chức năng', NULL);
INSERT INTO `product_specification_values` VALUES (80, 28, 2, 'Eco-Drive sạc ánh sáng', NULL);
INSERT INTO `product_specification_values` VALUES (81, 28, 4, '[\"Radio-Controlled\", \"Lịch vạn niên\", \"Bấm giờ\"]', NULL);
INSERT INTO `product_specification_values` VALUES (82, 28, 6, 'true', NULL);
INSERT INTO `product_specification_values` VALUES (83, 1, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (84, 1, 8, NULL, 49.30);
INSERT INTO `product_specification_values` VALUES (85, 1, 9, NULL, 13.00);
INSERT INTO `product_specification_values` VALUES (86, 1, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (87, 1, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (88, 1, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (89, 1, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (90, 1, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (91, 1, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (92, 2, 7, 'Resin', NULL);
INSERT INTO `product_specification_values` VALUES (93, 2, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (94, 2, 11, 'Resin', NULL);
INSERT INTO `product_specification_values` VALUES (95, 2, 12, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (96, 2, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (97, 2, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (98, 2, 15, 'Khóa thường', NULL);
INSERT INTO `product_specification_values` VALUES (99, 3, 7, 'Forged carbon và thép', NULL);
INSERT INTO `product_specification_values` VALUES (100, 3, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (101, 3, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (102, 3, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (103, 3, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (104, 4, 7, 'Resin', NULL);
INSERT INTO `product_specification_values` VALUES (105, 4, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (106, 4, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (107, 4, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (108, 4, 13, 'Kính nhựa', NULL);
INSERT INTO `product_specification_values` VALUES (109, 4, 15, 'Khóa thường', NULL);
INSERT INTO `product_specification_values` VALUES (110, 5, 7, 'Resin', NULL);
INSERT INTO `product_specification_values` VALUES (111, 5, 8, NULL, 23.40);
INSERT INTO `product_specification_values` VALUES (112, 5, 9, NULL, 7.50);
INSERT INTO `product_specification_values` VALUES (113, 5, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (114, 5, 11, 'Resin', NULL);
INSERT INTO `product_specification_values` VALUES (115, 5, 12, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (116, 5, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (117, 5, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (118, 5, 15, 'Khóa thường', NULL);
INSERT INTO `product_specification_values` VALUES (119, 6, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (120, 6, 8, NULL, 40.00);
INSERT INTO `product_specification_values` VALUES (121, 6, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (122, 6, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (123, 6, 12, 'Đen hoặc nâu', NULL);
INSERT INTO `product_specification_values` VALUES (124, 6, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (125, 6, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (126, 7, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (127, 7, 8, NULL, 28.00);
INSERT INTO `product_specification_values` VALUES (128, 7, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (129, 7, 11, 'Thép không gỉ dạng lưới', NULL);
INSERT INTO `product_specification_values` VALUES (130, 7, 12, 'Bạc hoặc Rose Gold', NULL);
INSERT INTO `product_specification_values` VALUES (131, 7, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (132, 7, 15, 'Khóa điều chỉnh dây lưới', NULL);
INSERT INTO `product_specification_values` VALUES (133, 8, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (134, 8, 8, NULL, 42.50);
INSERT INTO `product_specification_values` VALUES (135, 8, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (136, 8, 11, 'Thép không gỉ hoặc silicone', NULL);
INSERT INTO `product_specification_values` VALUES (137, 8, 12, 'Bạc hoặc đen', NULL);
INSERT INTO `product_specification_values` VALUES (138, 8, 13, 'Kính Hardlex', NULL);
INSERT INTO `product_specification_values` VALUES (139, 8, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (140, 9, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (141, 9, 8, NULL, 40.50);
INSERT INTO `product_specification_values` VALUES (142, 9, 10, 'Xanh', NULL);
INSERT INTO `product_specification_values` VALUES (143, 9, 11, 'Thép không gỉ hoặc dây da', NULL);
INSERT INTO `product_specification_values` VALUES (144, 9, 12, 'Bạc hoặc nâu', NULL);
INSERT INTO `product_specification_values` VALUES (145, 9, 13, 'Kính Hardlex', NULL);
INSERT INTO `product_specification_values` VALUES (146, 9, 15, 'Khóa gập hoặc khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (147, 10, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (148, 10, 8, NULL, 42.00);
INSERT INTO `product_specification_values` VALUES (149, 10, 9, NULL, 10.00);
INSERT INTO `product_specification_values` VALUES (150, 10, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (151, 10, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (152, 10, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (153, 10, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (154, 10, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (155, 10, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (156, 11, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (157, 11, 8, NULL, 42.00);
INSERT INTO `product_specification_values` VALUES (158, 11, 9, NULL, 12.00);
INSERT INTO `product_specification_values` VALUES (159, 11, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (160, 11, 11, 'Cao su', NULL);
INSERT INTO `product_specification_values` VALUES (161, 11, 12, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (162, 11, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (163, 11, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (164, 11, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (165, 12, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (166, 12, 8, NULL, 29.00);
INSERT INTO `product_specification_values` VALUES (167, 12, 9, NULL, 8.00);
INSERT INTO `product_specification_values` VALUES (168, 12, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (169, 12, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (170, 12, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (171, 12, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (172, 12, 14, NULL, 50.00);
INSERT INTO `product_specification_values` VALUES (173, 12, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (174, 13, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (175, 13, 8, NULL, 40.00);
INSERT INTO `product_specification_values` VALUES (176, 13, 9, NULL, 10.90);
INSERT INTO `product_specification_values` VALUES (177, 13, 10, 'Xanh dương', NULL);
INSERT INTO `product_specification_values` VALUES (178, 13, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (179, 13, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (180, 13, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (181, 13, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (182, 13, 15, 'Khóa gập bướm', NULL);
INSERT INTO `product_specification_values` VALUES (183, 14, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (184, 14, 8, NULL, 35.00);
INSERT INTO `product_specification_values` VALUES (185, 14, 9, NULL, 9.60);
INSERT INTO `product_specification_values` VALUES (186, 14, 10, 'Xanh lá', NULL);
INSERT INTO `product_specification_values` VALUES (187, 14, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (188, 14, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (189, 14, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (190, 14, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (191, 14, 15, 'Khóa gập bướm', NULL);
INSERT INTO `product_specification_values` VALUES (192, 15, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (193, 15, 8, NULL, 39.30);
INSERT INTO `product_specification_values` VALUES (194, 15, 9, NULL, 9.80);
INSERT INTO `product_specification_values` VALUES (195, 15, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (196, 15, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (197, 15, 12, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (198, 15, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (199, 15, 14, NULL, 30.00);
INSERT INTO `product_specification_values` VALUES (200, 15, 15, 'Khóa gập bướm', NULL);
INSERT INTO `product_specification_values` VALUES (201, 16, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (202, 16, 8, NULL, 40.50);
INSERT INTO `product_specification_values` VALUES (203, 16, 9, NULL, 11.80);
INSERT INTO `product_specification_values` VALUES (204, 16, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (205, 16, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (206, 16, 12, 'Nâu', NULL);
INSERT INTO `product_specification_values` VALUES (207, 16, 13, 'Kính cong Mineral', NULL);
INSERT INTO `product_specification_values` VALUES (208, 16, 14, NULL, 30.00);
INSERT INTO `product_specification_values` VALUES (209, 16, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (210, 17, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (211, 17, 8, NULL, 41.50);
INSERT INTO `product_specification_values` VALUES (212, 17, 9, NULL, 13.00);
INSERT INTO `product_specification_values` VALUES (213, 17, 10, 'Xanh dương', NULL);
INSERT INTO `product_specification_values` VALUES (214, 17, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (215, 17, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (216, 17, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (217, 17, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (218, 17, 15, 'Khóa gập an toàn', NULL);
INSERT INTO `product_specification_values` VALUES (219, 18, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (220, 18, 8, NULL, 38.00);
INSERT INTO `product_specification_values` VALUES (221, 18, 9, NULL, 9.50);
INSERT INTO `product_specification_values` VALUES (222, 18, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (223, 18, 11, 'Vải NATO', NULL);
INSERT INTO `product_specification_values` VALUES (224, 18, 12, 'Xanh rêu', NULL);
INSERT INTO `product_specification_values` VALUES (225, 18, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (226, 18, 14, NULL, 50.00);
INSERT INTO `product_specification_values` VALUES (227, 18, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (228, 19, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (229, 19, 8, NULL, 40.00);
INSERT INTO `product_specification_values` VALUES (230, 19, 9, NULL, 12.90);
INSERT INTO `product_specification_values` VALUES (231, 19, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (232, 19, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (233, 19, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (234, 19, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (235, 19, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (236, 19, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (237, 20, 7, 'Titanium', NULL);
INSERT INTO `product_specification_values` VALUES (238, 20, 8, NULL, 41.00);
INSERT INTO `product_specification_values` VALUES (239, 20, 9, NULL, 12.50);
INSERT INTO `product_specification_values` VALUES (240, 20, 10, 'Trắng Snowflake', NULL);
INSERT INTO `product_specification_values` VALUES (241, 20, 11, 'Titanium', NULL);
INSERT INTO `product_specification_values` VALUES (242, 20, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (243, 20, 13, 'Kính Sapphire chống chói', NULL);
INSERT INTO `product_specification_values` VALUES (244, 20, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (245, 20, 15, 'Khóa gập ba fold', NULL);
INSERT INTO `product_specification_values` VALUES (246, 21, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (247, 21, 8, NULL, 40.00);
INSERT INTO `product_specification_values` VALUES (248, 21, 9, NULL, 11.00);
INSERT INTO `product_specification_values` VALUES (249, 21, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (250, 21, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (251, 21, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (252, 21, 13, 'Kính Hardlex', NULL);
INSERT INTO `product_specification_values` VALUES (253, 21, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (254, 21, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (255, 22, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (256, 22, 8, NULL, 42.50);
INSERT INTO `product_specification_values` VALUES (257, 22, 9, NULL, 14.00);
INSERT INTO `product_specification_values` VALUES (258, 22, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (259, 22, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (260, 22, 12, 'Nâu', NULL);
INSERT INTO `product_specification_values` VALUES (261, 22, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (262, 22, 14, NULL, 50.00);
INSERT INTO `product_specification_values` VALUES (263, 22, 15, 'Khóa gập bướm', NULL);
INSERT INTO `product_specification_values` VALUES (264, 23, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (265, 23, 8, NULL, 39.50);
INSERT INTO `product_specification_values` VALUES (266, 23, 9, NULL, 9.70);
INSERT INTO `product_specification_values` VALUES (267, 23, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (268, 23, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (269, 23, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (270, 23, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (271, 23, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (272, 23, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (273, 24, 7, 'Super Titanium', NULL);
INSERT INTO `product_specification_values` VALUES (274, 24, 8, NULL, 41.00);
INSERT INTO `product_specification_values` VALUES (275, 24, 9, NULL, 10.00);
INSERT INTO `product_specification_values` VALUES (276, 24, 10, 'Xanh dương', NULL);
INSERT INTO `product_specification_values` VALUES (277, 24, 11, 'Super Titanium', NULL);
INSERT INTO `product_specification_values` VALUES (278, 24, 12, 'Bạc Titanium', NULL);
INSERT INTO `product_specification_values` VALUES (279, 24, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (280, 24, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (281, 24, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (282, 25, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (283, 25, 8, NULL, 26.00);
INSERT INTO `product_specification_values` VALUES (284, 25, 9, NULL, 8.50);
INSERT INTO `product_specification_values` VALUES (285, 25, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (286, 25, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (287, 25, 12, 'Nâu', NULL);
INSERT INTO `product_specification_values` VALUES (288, 25, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (289, 25, 14, NULL, 50.00);
INSERT INTO `product_specification_values` VALUES (290, 25, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (291, 26, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (292, 26, 8, NULL, 40.80);
INSERT INTO `product_specification_values` VALUES (293, 26, 9, NULL, 12.00);
INSERT INTO `product_specification_values` VALUES (294, 26, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (295, 26, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (296, 26, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (297, 26, 13, 'Kính Hardlex cong', NULL);
INSERT INTO `product_specification_values` VALUES (298, 26, 14, NULL, 50.00);
INSERT INTO `product_specification_values` VALUES (299, 26, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (300, 27, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (301, 27, 8, NULL, 39.50);
INSERT INTO `product_specification_values` VALUES (302, 27, 9, NULL, 14.20);
INSERT INTO `product_specification_values` VALUES (303, 27, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (304, 27, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (305, 27, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (306, 27, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (307, 27, 14, NULL, 100.00);
INSERT INTO `product_specification_values` VALUES (308, 27, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (309, 28, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (310, 28, 8, NULL, 43.00);
INSERT INTO `product_specification_values` VALUES (311, 28, 9, NULL, 12.50);
INSERT INTO `product_specification_values` VALUES (312, 28, 10, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (313, 28, 11, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (314, 28, 12, 'Bạc', NULL);
INSERT INTO `product_specification_values` VALUES (315, 28, 13, 'Kính Sapphire', NULL);
INSERT INTO `product_specification_values` VALUES (316, 28, 14, NULL, 200.00);
INSERT INTO `product_specification_values` VALUES (317, 28, 15, 'Khóa gập', NULL);
INSERT INTO `product_specification_values` VALUES (318, 29, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (319, 29, 8, NULL, 37.30);
INSERT INTO `product_specification_values` VALUES (320, 29, 9, NULL, 11.60);
INSERT INTO `product_specification_values` VALUES (321, 29, 10, 'Kem', NULL);
INSERT INTO `product_specification_values` VALUES (322, 29, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (323, 29, 12, 'Đen', NULL);
INSERT INTO `product_specification_values` VALUES (324, 29, 13, 'Kính Sapphire cong', NULL);
INSERT INTO `product_specification_values` VALUES (325, 29, 14, NULL, 30.00);
INSERT INTO `product_specification_values` VALUES (326, 29, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (653, 31, 7, 'Thép không gỉ', NULL);
INSERT INTO `product_specification_values` VALUES (654, 31, 10, 'Trắng', NULL);
INSERT INTO `product_specification_values` VALUES (655, 31, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (656, 31, 12, 'Đen hoặc nâu tùy variant', NULL);
INSERT INTO `product_specification_values` VALUES (657, 31, 13, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (658, 31, 15, 'Khóa gài', NULL);
INSERT INTO `product_specification_values` VALUES (659, 32, 7, 'Vỏ Thép không gỉ 316L', NULL);
INSERT INTO `product_specification_values` VALUES (660, 32, 20, 'Dạ quang, Lịch thứ, Lịch ngày, Giờ, phút, giây', NULL);
INSERT INTO `product_specification_values` VALUES (661, 32, 16, ' Pin / Quartz', NULL);
INSERT INTO `product_specification_values` VALUES (662, 32, 17, 'Kính khoáng', NULL);
INSERT INTO `product_specification_values` VALUES (663, 32, 18, ' 3 ATM', NULL);
INSERT INTO `product_specification_values` VALUES (664, 32, 19, 'Nhật Bản', NULL);
INSERT INTO `product_specification_values` VALUES (665, 32, 11, 'Dây da', NULL);
INSERT INTO `product_specification_values` VALUES (666, 33, 11, 'Thép không gỉ 316L mạ vàng công nghệ PVD', NULL);
INSERT INTO `product_specification_values` VALUES (668, 33, 22, 'Quartz (Máy pin - điện tử)', NULL);
INSERT INTO `product_specification_values` VALUES (669, 33, 13, 'Mặt kính cứng', NULL);
INSERT INTO `product_specification_values` VALUES (670, 33, 21, '3 năm quốc tế', NULL);
INSERT INTO `product_specification_values` VALUES (671, 33, 23, 'vỏ đính đá swarovski', NULL);

-- ----------------------------
-- Table structure for product_variant_attributes
-- ----------------------------
DROP TABLE IF EXISTS `product_variant_attributes`;
CREATE TABLE `product_variant_attributes`  (
  `product_id` bigint NOT NULL,
  `attribute_id` bigint NOT NULL,
  PRIMARY KEY (`product_id`, `attribute_id`) USING BTREE,
  INDEX `fk_pva_attribute`(`attribute_id` ASC) USING BTREE,
  CONSTRAINT `fk_pva_attribute` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_pva_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_variant_attributes
-- ----------------------------
INSERT INTO `product_variant_attributes` VALUES (1, 1);
INSERT INTO `product_variant_attributes` VALUES (1, 2);
INSERT INTO `product_variant_attributes` VALUES (1, 3);
INSERT INTO `product_variant_attributes` VALUES (2, 1);
INSERT INTO `product_variant_attributes` VALUES (2, 2);
INSERT INTO `product_variant_attributes` VALUES (2, 3);
INSERT INTO `product_variant_attributes` VALUES (3, 1);
INSERT INTO `product_variant_attributes` VALUES (3, 2);
INSERT INTO `product_variant_attributes` VALUES (3, 3);
INSERT INTO `product_variant_attributes` VALUES (4, 1);
INSERT INTO `product_variant_attributes` VALUES (4, 2);
INSERT INTO `product_variant_attributes` VALUES (4, 3);
INSERT INTO `product_variant_attributes` VALUES (5, 1);
INSERT INTO `product_variant_attributes` VALUES (5, 2);
INSERT INTO `product_variant_attributes` VALUES (5, 3);
INSERT INTO `product_variant_attributes` VALUES (6, 1);
INSERT INTO `product_variant_attributes` VALUES (6, 2);
INSERT INTO `product_variant_attributes` VALUES (6, 3);
INSERT INTO `product_variant_attributes` VALUES (7, 1);
INSERT INTO `product_variant_attributes` VALUES (7, 2);
INSERT INTO `product_variant_attributes` VALUES (7, 3);
INSERT INTO `product_variant_attributes` VALUES (8, 1);
INSERT INTO `product_variant_attributes` VALUES (8, 2);
INSERT INTO `product_variant_attributes` VALUES (8, 3);
INSERT INTO `product_variant_attributes` VALUES (9, 1);
INSERT INTO `product_variant_attributes` VALUES (9, 2);
INSERT INTO `product_variant_attributes` VALUES (9, 3);
INSERT INTO `product_variant_attributes` VALUES (10, 1);
INSERT INTO `product_variant_attributes` VALUES (10, 2);
INSERT INTO `product_variant_attributes` VALUES (10, 3);
INSERT INTO `product_variant_attributes` VALUES (11, 1);
INSERT INTO `product_variant_attributes` VALUES (11, 2);
INSERT INTO `product_variant_attributes` VALUES (11, 3);
INSERT INTO `product_variant_attributes` VALUES (12, 1);
INSERT INTO `product_variant_attributes` VALUES (12, 2);
INSERT INTO `product_variant_attributes` VALUES (12, 3);
INSERT INTO `product_variant_attributes` VALUES (13, 1);
INSERT INTO `product_variant_attributes` VALUES (13, 2);
INSERT INTO `product_variant_attributes` VALUES (13, 3);
INSERT INTO `product_variant_attributes` VALUES (14, 1);
INSERT INTO `product_variant_attributes` VALUES (14, 2);
INSERT INTO `product_variant_attributes` VALUES (14, 3);
INSERT INTO `product_variant_attributes` VALUES (15, 1);
INSERT INTO `product_variant_attributes` VALUES (15, 2);
INSERT INTO `product_variant_attributes` VALUES (15, 3);
INSERT INTO `product_variant_attributes` VALUES (16, 1);
INSERT INTO `product_variant_attributes` VALUES (16, 2);
INSERT INTO `product_variant_attributes` VALUES (16, 3);
INSERT INTO `product_variant_attributes` VALUES (17, 1);
INSERT INTO `product_variant_attributes` VALUES (17, 2);
INSERT INTO `product_variant_attributes` VALUES (17, 3);
INSERT INTO `product_variant_attributes` VALUES (18, 1);
INSERT INTO `product_variant_attributes` VALUES (18, 2);
INSERT INTO `product_variant_attributes` VALUES (18, 3);
INSERT INTO `product_variant_attributes` VALUES (19, 1);
INSERT INTO `product_variant_attributes` VALUES (19, 2);
INSERT INTO `product_variant_attributes` VALUES (19, 3);
INSERT INTO `product_variant_attributes` VALUES (20, 1);
INSERT INTO `product_variant_attributes` VALUES (20, 2);
INSERT INTO `product_variant_attributes` VALUES (20, 3);
INSERT INTO `product_variant_attributes` VALUES (21, 1);
INSERT INTO `product_variant_attributes` VALUES (21, 2);
INSERT INTO `product_variant_attributes` VALUES (21, 3);
INSERT INTO `product_variant_attributes` VALUES (22, 1);
INSERT INTO `product_variant_attributes` VALUES (22, 2);
INSERT INTO `product_variant_attributes` VALUES (22, 3);
INSERT INTO `product_variant_attributes` VALUES (23, 1);
INSERT INTO `product_variant_attributes` VALUES (23, 2);
INSERT INTO `product_variant_attributes` VALUES (23, 3);
INSERT INTO `product_variant_attributes` VALUES (24, 1);
INSERT INTO `product_variant_attributes` VALUES (24, 2);
INSERT INTO `product_variant_attributes` VALUES (24, 3);
INSERT INTO `product_variant_attributes` VALUES (25, 1);
INSERT INTO `product_variant_attributes` VALUES (25, 2);
INSERT INTO `product_variant_attributes` VALUES (25, 3);
INSERT INTO `product_variant_attributes` VALUES (26, 1);
INSERT INTO `product_variant_attributes` VALUES (26, 2);
INSERT INTO `product_variant_attributes` VALUES (26, 3);
INSERT INTO `product_variant_attributes` VALUES (27, 1);
INSERT INTO `product_variant_attributes` VALUES (27, 2);
INSERT INTO `product_variant_attributes` VALUES (27, 3);
INSERT INTO `product_variant_attributes` VALUES (28, 1);
INSERT INTO `product_variant_attributes` VALUES (28, 2);
INSERT INTO `product_variant_attributes` VALUES (28, 3);
INSERT INTO `product_variant_attributes` VALUES (29, 1);
INSERT INTO `product_variant_attributes` VALUES (29, 2);
INSERT INTO `product_variant_attributes` VALUES (29, 3);
INSERT INTO `product_variant_attributes` VALUES (31, 1);
INSERT INTO `product_variant_attributes` VALUES (31, 2);
INSERT INTO `product_variant_attributes` VALUES (31, 3);
INSERT INTO `product_variant_attributes` VALUES (31, 4);
INSERT INTO `product_variant_attributes` VALUES (32, 2);
INSERT INTO `product_variant_attributes` VALUES (32, 3);
INSERT INTO `product_variant_attributes` VALUES (33, 1);
INSERT INTO `product_variant_attributes` VALUES (33, 3);

-- ----------------------------
-- Table structure for product_variants
-- ----------------------------
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `sku` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `combination_key` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_price` decimal(15, 2) NOT NULL,
  `sale_price` decimal(15, 2) NULL DEFAULT NULL,
  `stock_quantity` int NOT NULL DEFAULT 0,
  `reserved_quantity` int NOT NULL DEFAULT 0,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `min_stock` int NOT NULL DEFAULT 5,
  `location` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `average_cost` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `version` bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `sku`(`sku` ASC) USING BTREE,
  UNIQUE INDEX `uq_variant_combination`(`product_id` ASC, `combination_key` ASC) USING BTREE,
  UNIQUE INDEX `uq_variant_product`(`id` ASC, `product_id` ASC) USING BTREE,
  INDEX `idx_variants_product`(`product_id` ASC) USING BTREE,
  INDEX `idx_variants_status`(`status` ASC) USING BTREE,
  CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_variants_price` CHECK (`original_price` >= 0 and (`sale_price` is null or `sale_price` >= 0)),
  CONSTRAINT `chk_variants_sale_price` CHECK (`sale_price` is null or `sale_price` <= `original_price`),
  CONSTRAINT `chk_variants_stock` CHECK (`stock_quantity` >= 0 and `reserved_quantity` >= 0 and `reserved_quantity` <= `stock_quantity`),
  CONSTRAINT `chk_variant_stock_nonnegative` CHECK (`stock_quantity` >= 0),
  CONSTRAINT `chk_variant_reserved_nonnegative` CHECK (`reserved_quantity` >= 0),
  CONSTRAINT `chk_variant_reserved_stock` CHECK (`reserved_quantity` <= `stock_quantity`),
  CONSTRAINT `chk_variant_min_stock` CHECK (`min_stock` >= 0),
  CONSTRAINT `chk_variant_average_cost` CHECK (`average_cost` >= 0)
) ENGINE = InnoDB AUTO_INCREMENT = 49 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of product_variants
-- ----------------------------
INSERT INTO `product_variants` VALUES (1, 1, 'CAS-GMW-BZ5000D-1', '1:2|2:5|3:7', 1800000.00, 1690000.00, 8, 0, 'ACTIVE', '2026-11-02 00:10:22', '2026-12-06 12:52:45', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (2, 2, 'CAS-GA-V01-1A', '1:1|2:4|3:7', 5200000.00, 4990000.00, 12, 2, 'ACTIVE', '2026-11-02 00:10:22', '2026-12-01 10:40:56', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (3, 3, 'CAS-EFK-100', '1:2|2:5|3:8', 1200000.00, 1150000.00, 5, 0, 'ACTIVE', '2026-11-02 00:10:22', '2026-12-06 19:01:38', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (4, 4, 'CAS-A130', '1:2|2:5|3:7', 2500000.00, NULL, 20, 2, 'ACTIVE', '2026-11-02 00:10:22', '2026-12-01 10:58:03', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (5, 5, 'CAS-DWN-5600-1', '1:1|2:4|3:7', 4500000.00, NULL, 6, 0, 'ACTIVE', '2026-11-02 00:10:22', '2026-12-06 19:15:50', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (6, 6, 'DW-CLASSIC-SHEFFIELD-40-BLACK', '1:2|2:10|3:9', 4500000.00, 3990000.00, 10, 0, 'ACTIVE', '2026-11-02 00:10:29', '2026-11-02 00:10:29', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (7, 6, 'DW-CLASSIC-SHEFFIELD-40-BROWN', '1:2|2:11|3:9', 4500000.00, 4100000.00, 8, 0, 'ACTIVE', '2026-11-02 00:10:29', '2026-11-02 00:10:29', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (8, 7, 'DW-PETITE-MELROSE-28-ROSEGOLD', '1:12|2:14|3:9', 4200000.00, 3790000.00, 12, 2, 'ACTIVE', '2026-11-02 00:10:29', '2026-12-12 01:53:30', 5, NULL, 0.00, 4);
INSERT INTO `product_variants` VALUES (9, 7, 'DW-PETITE-MELROSE-28-SILVER', '1:2|2:13|3:9', 4200000.00, 3890000.00, 9, 0, 'ACTIVE', '2026-11-02 00:10:29', '2026-12-01 23:15:35', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (10, 8, 'SEIKO-5-SRPD55K1-BRACELET', '1:2|2:15|3:17', 8500000.00, 7990000.00, 10, 0, 'ACTIVE', '2026-11-02 00:10:32', '2026-11-02 00:10:32', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (11, 8, 'SEIKO-5-SRPD55K1-SILICONE', '1:2|2:16|3:17', 8200000.00, 7690000.00, 8, 0, 'ACTIVE', '2026-11-02 00:10:32', '2026-11-02 00:10:32', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (12, 9, 'SEIKO-PRESAGE-SRPB43J1-BLUE-STEEL', '1:2|2:15|3:18', 1250000.00, 1190000.00, 6, 0, 'ACTIVE', '2026-11-02 00:10:32', '2026-12-06 12:53:02', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (13, 9, 'SEIKO-PRESAGE-SRPB43J1-BLUE-LEATHER', '1:2|2:11|3:18', 1220000.00, 1150000.00, 5, 0, 'ACTIVE', '2026-11-02 00:10:32', '2026-12-06 12:53:08', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (14, 10, 'CIT-BM7100-STEEL', '1:2|2:5|3:7', 5200000.00, 4680000.00, 15, 1, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-01 02:38:10', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (15, 10, 'CIT-BM7100-LEATHER', '1:2|2:10|3:7', 4900000.00, NULL, 8, 2, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-09 04:39:45', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (16, 11, 'CIT-NY0040-BLACK-RUBBER', '1:1|2:4|3:7', 7500000.00, 6750000.00, 10, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (17, 11, 'CIT-NY0040-BLUE-RUBBER', '1:1|2:22|3:8', 7500000.00, 6750000.00, 6, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (18, 12, 'CIT-FE1081-STEEL', '1:2|2:5|3:7', 4200000.00, 3780000.00, 12, 1, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-01 03:20:11', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (19, 13, 'TIS-PRX-AUTO-BLUE', '1:2|2:5|3:8', 1980000.00, 1850000.00, 19, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-09 00:58:55', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (20, 13, 'TIS-PRX-AUTO-GREEN', '1:2|2:5|3:24', 1980000.00, 1850000.00, 14, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:27', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (21, 14, 'TIS-PRX-QZ-35-GREEN', '1:2|2:5|3:24', 1120000.00, 1050000.00, 10, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:32', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (22, 14, 'TIS-PRX-QZ-35-SILVER', '1:2|2:5|3:9', 1120000.00, NULL, 7, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:38', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (23, 15, 'TIS-LELOCLE-WHITE-LEATHER', '1:2|2:10|3:9', 1650000.00, 1480000.00, 9, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:43', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (24, 16, 'ORI-BAMBINO-V2-WHITE', '1:2|2:11|3:9', 6200000.00, 5270000.00, 25, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (25, 16, 'ORI-BAMBINO-V2-BLACK', '1:2|2:10|3:7', 6200000.00, 5270000.00, 18, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (26, 17, 'ORI-MAKO2-BLUE', '1:2|2:5|3:8', 7800000.00, 6630000.00, 15, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (27, 18, 'HAM-KHAKI-MANUAL-NATO', '1:2|2:4|3:7', 1580000.00, 1450000.00, 8, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:52', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (28, 19, 'HAM-KHAKI-SCUBA-STEEL', '1:2|2:5|3:7', 2150000.00, 1980000.00, 5, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:53:57', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (29, 20, 'GS-SNOWFLAKE-TITANIUM', '1:20|2:23|3:26', 1500000.00, 1490000.00, 2, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:51:53', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (30, 21, 'SEI-KINETIC-SMA033', '1:2|2:5|3:9', 8900000.00, 7900000.00, 5, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (31, 22, 'ORI-SUNMOON-GEN3-WHITE', '1:19|2:11|3:9', 1150000.00, 977000.00, 13, 2, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-09 06:17:00', 5, NULL, 0.00, 10);
INSERT INTO `product_variants` VALUES (32, 23, 'CAS-EDIFICE-SOLAR-STEEL', '1:2|2:5|3:7', 5800000.00, 5200000.00, 14, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-11-02 00:59:00', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (33, 24, 'CIT-TITANIUM-BLUE', '1:20|2:23|3:8', 9800000.00, 8820000.00, 6, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 13:36:42', 5, NULL, 0.00, 4);
INSERT INTO `product_variants` VALUES (34, 25, 'TIS-BELLISSIMA-LADY', '1:2|2:10|3:9', 1280000.00, 1150000.00, 6, 1, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 15:05:31', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (35, 26, 'SEI-PRESAGE-60S-WHITE', '1:2|2:5|3:9', 1420000.00, 1278000.00, 8, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 18:52:17', 5, NULL, 0.00, 6);
INSERT INTO `product_variants` VALUES (36, 27, 'ORI-STAR-RETROGRADE', '1:2|2:5|3:9', 2200000.00, 1870000.00, 4, 1, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-09 02:35:42', 5, NULL, 0.00, 4);
INSERT INTO `product_variants` VALUES (37, 28, 'CIT-PROMASTER-LAND-RADIO', '1:1|2:5|3:7', 1680000.00, 1512000.00, 4, 0, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-06 12:54:32', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (38, 29, 'GS-ELEGANCE-MANUAL', '1:2|2:11|3:9', 12000000.00, NULL, 2, 1, 'ACTIVE', '2026-11-02 00:59:00', '2026-12-12 09:59:01', 5, NULL, 0.00, 3);
INSERT INTO `product_variants` VALUES (39, 31, 'DW-CLASSIC-36-BLACK', '1:2|2:10|3:9|4:29', 4500000.00, 4200000.00, 10, 0, 'ACTIVE', '2026-11-16 01:38:57', '2026-12-07 02:56:43', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (40, 31, 'DW-CLASSIC-36-BROWN', '1:2|2:11|3:9|4:29', 4500000.00, 4200000.00, 8, 2, 'ACTIVE', '2026-11-16 01:38:57', '2026-12-09 04:36:26', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (41, 31, 'DW-CLASSIC-40-BLACK', '1:2|2:10|3:9|4:30', 4800000.00, 4500000.00, 12, 0, 'ACTIVE', '2026-11-16 01:38:57', '2026-12-01 23:16:15', 5, NULL, 0.00, 2);
INSERT INTO `product_variants` VALUES (42, 31, 'DW-CLASSIC-40-BROWN', '1:2|2:11|3:9|4:30', 4800000.00, 4500000.00, 9, 0, 'ACTIVE', '2026-11-16 01:38:57', '2026-11-16 01:38:57', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (43, 32, 'ORIENT-30MM-NU-RF-QA0008S10B-DAY-DA-DEN-TRANG', '2:10|3:9', 2310000.00, NULL, 0, 0, 'ACTIVE', '2026-11-21 17:21:13', '2026-11-21 17:21:13', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (44, 32, 'ORIENT-30MM-NU-RF-QA0008S10B-DAY-DA-NAU-TRANG', '2:11|3:9', 2310000.00, NULL, 2, 0, 'ACTIVE', '2026-11-21 17:21:13', '2026-12-09 06:17:00', 5, NULL, 0.00, 1);
INSERT INTO `product_variants` VALUES (45, 32, 'ORIENT-30MM-NU-RF-QA0008S10B-DAY-DA-DEN-XANH', '2:10|3:8', 2100000.00, NULL, 0, 0, 'ACTIVE', '2026-11-21 17:21:13', '2026-11-21 17:21:13', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (46, 33, 'DONG-HO-NU-CITIZEN-ER0210-55Y-BAC-HONG', '1:2|3:45', 2380000.00, NULL, 0, 0, 'ACTIVE', '2026-11-22 09:25:14', '2026-11-22 09:29:20', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (47, 33, 'DONG-HO-NU-CITIZEN-ER0210-55Y-VANG-HONG-ROSE-GOLD-VANG', '1:19|3:46', 2360000.00, NULL, 0, 0, 'ACTIVE', '2026-11-22 09:25:14', '2026-11-22 09:25:14', 5, NULL, 0.00, 0);
INSERT INTO `product_variants` VALUES (48, 33, 'DONG-HO-NU-CITIZEN-ER0210-55Y-VANG-HONG-ROSE-GOLD-XANH-NAVY', '1:19|3:44', 1992000.00, NULL, 0, 0, 'ACTIVE', '2026-11-22 09:25:14', '2026-11-22 09:25:14', 5, NULL, 0.00, 0);

-- ----------------------------
-- Table structure for products
-- ----------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand_id` bigint NOT NULL,
  `collection_id` bigint NULL DEFAULT NULL,
  `movement_id` bigint NULL DEFAULT NULL,
  `gender` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNISEX',
  `short_description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `slug`(`slug` ASC) USING BTREE,
  INDEX `fk_products_collection`(`collection_id` ASC) USING BTREE,
  INDEX `fk_products_movement`(`movement_id` ASC) USING BTREE,
  INDEX `idx_products_brand`(`brand_id` ASC) USING BTREE,
  INDEX `idx_products_status`(`status` ASC) USING BTREE,
  INDEX `idx_products_created_at`(`created_at` ASC) USING BTREE,
  CONSTRAINT `fk_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_products_collection` FOREIGN KEY (`collection_id`) REFERENCES `collections` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_products_movement` FOREIGN KEY (`movement_id`) REFERENCES `movements` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 34 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of products
-- ----------------------------
INSERT INTO `products` VALUES (1, 'Casio G-SHOCK GMW-BZ5000D-1', 'casio-g-shock-gmw-bz5000d-1', 1, 1, 1, 'UNISEX', 'Mẫu đồng hồ thuộc dòng G-SHOCK Full Metal 5000, kế thừa kiểu dáng vuông đặc trưng của chiếc G-SHOCK đầu tiên và phát triển theo hướng hiện đại với cấu trúc vỏ kim loại mới. ', 'Casio G-SHOCK GMW-BZ5000D-1 là mẫu đồng hồ thuộc dòng G-SHOCK Full Metal 5000, kế thừa kiểu dáng vuông đặc trưng của chiếc G-SHOCK đầu tiên và phát triển theo hướng hiện đại với cấu trúc vỏ kim loại mới. Sản phẩm sở hữu thiết kế thép không gỉ mạnh mẽ, kết hợp màn hình LCD MIP có độ tương phản cao giúp hiển thị thông tin rõ ràng trong nhiều điều kiện ánh sáng. Đồng hồ hỗ trợ kết nối Bluetooth với điện thoại thông minh, hiệu chỉnh thời gian bằng sóng vô tuyến Multi Band 6 và sử dụng công nghệ Tough Solar. Đây là lựa chọn dành cho người yêu thích đồng hồ điện tử cao cấp, thiết kế kim loại và các tính năng tiện ích hiện đại.', 'INACTIVE', '2026-11-03 05:56:54', '2026-11-24 07:44:36');
INSERT INTO `products` VALUES (2, 'Casio G-SHOCK GA-V01-1A', 'casio-g-shock-ga-v01-1a', 1, 1, 1, 'UNISEX', NULL, 'Casio G-SHOCK GA-V01-1A gây ấn tượng với thiết kế ngoại hình mới lạ, các đường nét mạnh mẽ và màn hình hiển thị lớn. Mẫu đồng hồ kết hợp hiển thị kim và số, tạo nên phong cách khác biệt so với những thiết kế G-SHOCK truyền thống. Cấu trúc chống va đập được phát triển cùng các chi tiết bảo vệ bên ngoài giúp sản phẩm duy trì tinh thần bền bỉ đặc trưng của G-SHOCK. Đồng hồ còn có các chức năng hữu ích như giờ thế giới, bấm giờ, đếm ngược, báo thức và đèn LED kép. Thiết kế này phù hợp với người yêu phong cách thể thao, cá tính và muốn sở hữu một mẫu đồng hồ nổi bật khi sử dụng hằng ngày.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (3, 'Casio EDIFICE EFK-100', 'casio-edifice-efk-100', 1, 2, 4, 'MEN', NULL, 'Casio EDIFICE EFK-100 là mẫu đồng hồ thuộc dòng EDIFICE, nổi bật với việc ứng dụng vật liệu forged carbon trong thiết kế. Phong cách của sản phẩm hướng đến sự kết hợp giữa cảm hứng thể thao, kỹ thuật chế tác và vẻ ngoài hiện đại. Thiết kế mặt số tạo điểm nhấn cho tổng thể đồng hồ, phù hợp khi phối hợp cùng trang phục công sở hoặc phong cách thường ngày. EDIFICE là dòng sản phẩm dành cho người yêu đồng hồ kim có diện mạo mạnh mẽ nhưng vẫn giữ được sự chỉn chu và tinh tế. Vui lòng chọn đúng mã phiên bản để đối chiếu bộ máy, kích thước và thông số chi tiết.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (4, 'Casio Vintage A130', 'casio-vintage-a130', 1, 3, 1, 'UNISEX', NULL, 'Casio Vintage A130 mang phong cách cổ điển với thiết kế đồng hồ điện tử gọn gàng, tạo điểm nhấn bằng hình dáng và cách bố trí mặt hiển thị đặc trưng. Dòng CASIO Vintage phù hợp với người yêu phong cách retro, tối giản và những thiết kế có tính ứng dụng cao. Đồng hồ điện tử Casio thường được yêu thích nhờ khả năng xem giờ nhanh, kiểu dáng dễ phối trang phục và những chức năng thời gian tiện lợi. Sản phẩm phù hợp sử dụng trong sinh hoạt hằng ngày, đi học, đi làm hoặc kết hợp cùng trang phục mang hơi hướng thời trang cổ điển.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (5, 'Casio G-SHOCK DWN-5600-1', 'casio-g-shock-dwn-5600-1', 1, 1, 1, 'UNISEX', NULL, 'Casio G-SHOCK DWN-5600-1 là mẫu đồng hồ G-SHOCK có kích thước dạng nhẫn, lấy cảm hứng từ thiết kế vuông đặc trưng của dòng 5600. Mặc dù có kích thước nhỏ gọn, sản phẩm vẫn tích hợp màn hình LCD hiển thị thời gian và các chức năng cơ bản như lịch, đèn LED, bấm giờ và giờ kép. Cấu trúc chống va đập và khả năng chống nước ở độ sâu 200 mét được công bố cho mẫu sản phẩm này. Thiết kế độc đáo khiến DWN-5600 trở thành lựa chọn thú vị cho người sưu tầm và người yêu các sản phẩm đồng hồ có hình dáng khác biệt.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (6, 'Daniel Wellington Classic Sheffield 40mm', 'daniel-wellington-classic-sheffield-40mm', 2, 6, 2, 'MEN', NULL, 'Daniel Wellington Classic Sheffield 40mm là mẫu đồng hồ mang phong cách tối giản đặc trưng của thương hiệu. Thiết kế mặt số thanh lịch kết hợp vỏ đồng hồ màu bạc và dây da đen tạo nên tổng thể cân đối, dễ phối hợp với trang phục công sở, trang phục thường ngày hoặc những dịp cần sự chỉn chu. Mặt số có bố cục rõ ràng, tập trung vào khả năng hiển thị thời gian với vẻ ngoài tinh tế. Dòng Classic Sheffield hướng đến người yêu thích đồng hồ kim có thiết kế đơn giản, không quá cầu kỳ nhưng vẫn tạo điểm nhấn trong phong cách cá nhân. Sản phẩm có các biến thể dây đeo để người dùng lựa chọn theo sở thích.', 'INACTIVE', '2026-11-03 05:54:19', '2026-11-16 17:03:06');
INSERT INTO `products` VALUES (7, 'Daniel Wellington Petite Melrose 28mm', 'daniel-wellington-petite-melrose-28mm', 2, 7, 2, 'WOMEN', NULL, 'Daniel Wellington Petite Melrose 28mm là mẫu đồng hồ có thiết kế nhỏ gọn với phong cách tối giản và thanh lịch. Mặt số được kết hợp cùng dây đeo kim loại dạng lưới, tạo nên diện mạo nhẹ nhàng nhưng vẫn nổi bật khi sử dụng. Thiết kế hướng đến sự linh hoạt trong phối đồ, phù hợp với trang phục thường ngày, môi trường công sở hoặc những dịp cần vẻ ngoài tinh tế. Các phiên bản màu sắc khác nhau giúp người dùng lựa chọn phong cách phù hợp với sở thích cá nhân.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (8, 'Seiko 5 Sports SRPD55K1', 'seiko-5-sports-srpd55k1', 3, 8, 4, 'MEN', NULL, 'Seiko 5 Sports SRPD55K1 là mẫu đồng hồ cơ tự động mang phong cách thể thao đặc trưng của Seiko. Thiết kế tổng thể tạo cảm giác mạnh mẽ với vỏ kim loại, mặt số đen và vòng bezel nổi bật. Các cọc số và kim được bố trí rõ ràng, hỗ trợ việc quan sát thời gian trong nhiều điều kiện sử dụng thường ngày. Mặt số có phong cách tương phản, kết hợp với phần vỏ và dây đeo tạo nên diện mạo khỏe khoắn, phù hợp với trang phục casual, streetwear hoặc phong cách công sở hiện đại. Bộ máy cơ tự động giúp đồng hồ vận hành thông qua chuyển động của cổ tay khi sử dụng. Đây là lựa chọn dành cho người muốn trải nghiệm đồng hồ cơ với thiết kế thể thao, dễ phối đồ và có nhận diện thương hiệu rõ ràng. Sản phẩm có các biến thể dây đeo để người dùng lựa chọn theo nhu cầu và sở thích cá nhân. Thông số chi tiết cần được đối chiếu với đúng phiên bản phân phối trước khi đưa vào thông tin bán hàng.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (9, 'Seiko Presage Cocktail Time SRPB43J1', 'seiko-presage-cocktail-time-srpb43j1', 3, 9, 4, 'MEN', NULL, 'Seiko Presage Cocktail Time SRPB43J1 là mẫu đồng hồ cơ tự động theo đuổi phong cách thanh lịch, nổi bật với mặt số xanh và các chi tiết hoàn thiện mang tính trang trí. Thiết kế được xây dựng theo hướng cổ điển, với mặt số có hiệu ứng ánh sáng tạo chiều sâu khi thay đổi góc nhìn. Kim và cọc số được bố trí cân đối, giúp tổng thể đồng hồ giữ được vẻ tinh tế mà không quá cầu kỳ. Phần vỏ kim loại kết hợp cùng dây đeo tạo nên phong cách phù hợp với trang phục công sở, áo sơ mi hoặc những dịp cần diện mạo chỉn chu. Bộ máy cơ tự động đem lại trải nghiệm sử dụng đặc trưng của đồng hồ cơ. Presage Cocktail Time phù hợp với người yêu thích mặt số có điểm nhấn thẩm mỹ, thiết kế trang nhã và phong cách đồng hồ truyền thống. Thông số kỹ thuật và phụ kiện đi kèm cần được xác nhận theo đúng phiên bản sản phẩm.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (10, 'Citizen Eco-Drive BM7100-59E', 'citizen-eco-drive-bm7100-59e', 4, 10, 8, 'MEN', NULL, 'Đồng hồ nam Citizen Eco-Drive thanh lịch với kính Sapphire, chạy bằng năng lượng ánh sáng.', 'ACTIVE', '2026-11-03 05:54:19', '2026-11-03 05:54:19');
INSERT INTO `products` VALUES (11, 'Citizen Promaster Marine NY0040-09E', 'citizen-promaster-ny0040-09e', 4, 11, 4, 'MEN', NULL, 'Đồng hồ lặn đạt chuẩn ISO 6425, thiết kế chống nước 200m bền bỉ.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (12, 'Citizen Eco-Drive Corso FE1081-59E', 'citizen-eco-drive-fe1081-59e', 4, 10, 8, 'WOMEN', NULL, 'Mẫu đồng hồ nữ thiết kế tối giản, hiện đại và không lo hết pin.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (13, 'Tissot PRX Powermatic 80 T137.407.11.041.00', 'tissot-prx-powermatic-80-blue', 5, 12, 9, 'MEN', NULL, 'Mẫu đồng hồ hot nhất dòng PRX với mặt số họa tiết Tapisserie xanh dương và trữ cót 80h.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (14, 'Tissot PRX Quartz 35mm T137.210.11.081.00', 'tissot-prx-quartz-35mm-green', 5, 12, 2, 'UNISEX', NULL, 'Thiết kế PRX size 35mm phù hợp cho cả nam và nữ thích phong cách retro.', 'INACTIVE', '2026-11-02 00:58:53', '2026-11-22 10:36:56');
INSERT INTO `products` VALUES (15, 'Tissot Le Locle Automatic T006.407.16.031.00', 'tissot-le-locle-t0064071603100', 5, 13, 9, 'MEN', NULL, 'Đồng hồ cơ chuẩn Thụy Sĩ cổ điển với vân Guilloche sang trọng.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (16, 'Orient Bambino Gen 2 Version 2 FAC00009W0', 'orient-bambino-gen-2-fac00009w0', 6, 14, 4, 'MEN', NULL, 'Mẫu Bambino kinh điển với kim xanh nổi bật trên nền mặt số trắng và kính cong vòm.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (17, 'Orient Mako II FAA02002D9', 'orient-mako-ii-faa02002d9', 6, 15, 4, 'MEN', NULL, 'Đồng hồ lặn cơ học chống nước 200m bán chạy hàng đầu của Orient.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (18, 'Hamilton Khaki Field Mechanical H69439931', 'hamilton-khaki-field-mechanical', 7, 16, 5, 'MEN', NULL, 'Mẫu đồng hồ quân đội lên dây bằng tay (Manual) trữ cót 80 giờ chuẩn phong cách Vintage.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (19, 'Hamilton Khaki Navy Scuba Auto H82335131', 'hamilton-khaki-navy-scuba', 7, 16, 9, 'MEN', NULL, 'Đồng hồ phong cách thể thao thể hiện sự khỏe khoắn và đa năng.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (20, 'Grand Seiko Heritage Snowflake SBGA211', 'grand-seiko-heritage-snowflake-sbga211', 8, 17, 7, 'MEN', NULL, 'Tuyệt tác mặt số tuyết rơi Snowflake cùng bộ máy Spring Drive lướt êm tuyệt đối.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (21, 'Seiko Kinetic Auto Relay SMA033', 'seiko-kinetic-auto-relay-sma033', 3, 8, 6, 'MEN', NULL, 'Sử dụng bộ máy Kinetic độc đáo của Seiko - kết hợp nạp pin bằng chuyển động cơ học.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (22, 'Orient Sun & Moon Gen 3 FAK00002S0', 'orient-sun-and-moon-gen-3-fak00002s0', 6, 14, 4, 'MEN', NULL, 'Mẫu đồng hồ hiển thị chu kỳ Ngày/Đêm độc đáo vô cùng ăn khách.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (23, 'Casio EDIFICE EIF-S570D-1A', 'casio-edifice-efs-570d-1a', 1, 2, 3, 'MEN', NULL, 'Đồng hồ thể thao siêu mỏng tích hợp công nghệ sạc pin năng lượng mặt trời.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (24, 'Citizen Super Titanium AW1240-57L', 'citizen-super-titanium-aw1240-57l', 4, 10, 8, 'MEN', NULL, 'Vỏ và dây làm bằng chất liệu Titanium siêu nhẹ, chống xước gấp 5 lần thép.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (25, 'Tissot Bellissima Small Lady T126.010.16.013.00', 'tissot-bellissima-small-lady', 5, 13, 2, 'WOMEN', NULL, 'Mẫu đồng hồ nữ Thụy Sĩ sang trọng, thiết kế núm vặn đính đá ceramic.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (26, 'Seiko Presage Style 60s SRPH93J1', 'seiko-presage-style-60s-srph93j1', 3, 9, 4, 'MEN', NULL, 'Lấy cảm hứng từ mẫu đồng hồ Crown Chronograph ra mắt năm 1964.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (27, 'Orient Star Retrograde SDE00002W0', 'orient-star-retrograde-sde00002w0', 6, 14, 4, 'MEN', NULL, 'Thuộc phân khúc cao cấp Orient Star với cơ chế kim nhảy Retrograde độc đáo.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (28, 'Citizen Promaster Land CB5034-82E', 'citizen-promaster-land-cb5034-82e', 4, 11, 8, 'MEN', NULL, 'Tích hợp sóng Radio-Controlled tự động chỉnh giờ và năng lượng Eco-Drive.', 'ACTIVE', '2026-11-02 00:58:53', '2026-11-02 00:58:53');
INSERT INTO `products` VALUES (29, 'Grand Seiko Elegance Manual SBGW231', 'grand-seiko-elegance-sbgw231', 8, 17, 5, 'MEN', NULL, 'Đồng hồ cơ lên dây thủ công với thiết kế đơn giản, độ hoàn thiện tối thượng.', 'ACTIVE', '2026-11-03 05:56:54', '2026-11-03 05:56:54');
INSERT INTO `products` VALUES (31, 'Daniel Wellington Classic Customizable', 'daniel-wellington-classic-customizable', 2, 6, 2, 'UNISEX', 'Đồng hồ Daniel Wellington Classic với nhiều lựa chọn kích thước mặt và dây đeo.', '## Daniel Wellington Classic Customizable – Vẻ đẹp tối giản, dấu ấn riêng\r\n\r\nDaniel Wellington Classic Customizable là sự kết hợp hài hòa giữa phong cách thiết kế Scandinavian tối giản và nét thanh lịch vượt thời gian. Với kiểu dáng tinh tế, đường nét gọn gàng cùng khả năng tùy chỉnh màu sắc, chiếc đồng hồ mang đến lựa chọn linh hoạt cho những ai yêu thích sự khác biệt nhưng vẫn đề cao vẻ đẹp cổ điển.\r\n\r\n![Daniel Wellington Classic Customizable – Thiết kế tổng thể](https://beewatch.vn/wp-content/uploads/2020/05/125873644_2746399512269241_8414624108508284698_n.jpg)\r\n\r\n## Thiết kế cổ điển trong diện mạo hiện đại\r\n\r\nMặt đồng hồ được thiết kế theo tinh thần tối giản, tập trung vào khả năng hiển thị thời gian rõ ràng và vẻ đẹp thanh lịch. Những chi tiết được tiết chế vừa đủ, tạo nên tổng thể hài hòa, phù hợp với nhiều phong cách thời trang khác nhau.\r\n\r\nVỏ đồng hồ mang đường nét thanh mảnh, kết hợp cùng mặt số tinh tế, tạo cảm giác nhẹ nhàng khi đeo. Đây là lựa chọn phù hợp cho cả môi trường công sở, những buổi gặp gỡ hay các hoạt động thường ngày.\r\n\r\n![Đồng hồ phong cách tối giản](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4vT5zEfeICC605Dz_Ph1a6IhDHnKIuGDKJp5oU7IjeA&s=10)\r\n\r\n## Cá nhân hóa phong cách với nhiều lựa chọn\r\n\r\nĐiểm đặc biệt của phiên bản Classic Customizable nằm ở khả năng kết hợp các tùy chọn màu sắc khác nhau. Người dùng có thể lựa chọn cấu hình phù hợp với sở thích cá nhân, từ gam màu trung tính thanh lịch đến những sắc thái tạo điểm nhấn riêng.\r\n\r\n- **Màu mặt số:** Lựa chọn theo cấu hình sản phẩm.\r\n- **Màu dây đeo:** Linh hoạt thay đổi phong cách.\r\n- **Màu vỏ:** Tạo sự hài hòa với tổng thể thiết kế.\r\n- **Kích thước mặt:** Lựa chọn theo phiên bản có sẵn.\r\n\r\n![Phong cách đồng hồ Daniel Wellington](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSt9OkIyuOGyLIeZ5ext3kR-TDiWvWGTDNXasNjxKeT1aEaNzRbJbCXmIW&s=10)\r\n\r\n## Linh hoạt trong mọi phong cách\r\n\r\nClassic Customizable dễ dàng kết hợp cùng trang phục công sở, trang phục thường ngày hoặc những bộ trang phục mang phong cách thanh lịch. Thiết kế không quá cầu kỳ giúp chiếc đồng hồ giữ được vẻ đẹp lâu dài, không bị giới hạn bởi những xu hướng nhất thời.\r\n\r\nDù xuất hiện trong một buổi gặp gỡ quan trọng hay đồng hành trong nhịp sống thường nhật, sản phẩm vẫn tạo nên điểm nhấn tinh tế trên cổ tay.\r\n\r\n## Lựa chọn dành cho phong cách riêng\r\n\r\nDaniel Wellington Classic Customizable không chỉ là phụ kiện xem giờ mà còn là cách thể hiện gu thẩm mỹ cá nhân. Sự tối giản trong thiết kế kết hợp với khả năng tùy chỉnh mang đến trải nghiệm lựa chọn thú vị, giúp mỗi người tìm thấy phiên bản phù hợp với phong cách của mình.\r\n\r\n**Daniel Wellington Classic Customizable – Đơn giản trong thiết kế, khác biệt trong dấu ấn cá nhân.**', 'ACTIVE', '2026-11-16 01:38:57', '2026-11-16 15:54:53');
INSERT INTO `products` VALUES (32, 'Orient 30mm Nữ RF-QA0008S10B', 'orient-30mm-nu-rf-qa0008s10b', 6, NULL, 1, 'WOMEN', 'Đồng hồ nữ Orient Contemporary Classic mang phong cách tối giản, thanh lịch chuẩn Nhật Bản với đường kính mặt nhỏ gọn 30mm vừa vặn cổ tay phái đẹp và dễ dàng phối hợp từ trang phục công sở đến dạo phố hằng ngày.\n', '### Vẻ đẹp tối giản, thanh lịch vượt thời gian\n\nThuộc bộ sưu tập **Contemporary** nổi tiếng của thương hiệu Nhật Bản Orient, dòng đồng hồ nữ `RF-QA00` chinh phục phái đẹp nhờ thiết kế tinh giản nhưng không kém phần sang trọng. Với kích thước mặt số **30mm** và độ mỏng chỉ khoảng **7mm**, đồng hồ ôm gọn cổ tay thanh mảnh, tạo cảm giác nhẹ nhàng, thoải mái suốt cả ngày dài.\n\n![Đồng hồ nữ Orient Contemporary Classic RF-QA0008S10B mặt trắng](https://media.shopdongho.com/2023/08/dong-ho-orient-rf-qa0008s10b-nu-quartz-day-da-05-2023-03.jpg)\n\n### Đa dạng biến thể – Tùy chọn theo phong cách cá nhân\n\nBộ sưu tập mang đến nhiều sự kết hợp màu sắc và chất liệu để bạn tự do lựa chọn theo gu thẩm mỹ:\n\n* **Màu mặt số đa sắc thái:** Mặt trắng cọc số La Mã cổ điển, mặt xanh navy chiều sâu cuốn hút hoặc mặt vàng sâm panh thời thượng.\n* **Tùy chọn dây đeo linh hoạt:** Phiên bản dây da vân cá sấu trẻ trung, ôm tay hoặc phiên bản dây thép không gỉ 316L sáng bóng, bền bỉ theo thời gian.\n* **Chất liệu vỏ cao cấp:** Thép không gỉ nguyên bản hoặc mạ vàng công nghệ PVD bền màu, kết hợp mặt kính khoáng cứng chịu lực tốt.\n\n![Đồng hồ nữ Orient Contemporary Classic RF-QA0005L10B mặt xanh](https://galle.vn/images/products/2025/04/29/large/rf-qa0005l10b-3-_1745893561.webp)\n\n### Bộ máy Quartz Nhật Bản chuẩn xác, dễ sử dụng\n\nTrái tim của đồng hồ là bộ máy pin **Caliber VL321** sản xuất theo tiêu chuẩn Nhật Bản, nổi tiếng với độ ổn định cao và mức sai số thấp (chỉ khoảng ±20 giây/tháng). Tích hợp ô lịch ngày gọn gàng tại góc 3 giờ cùng khả năng chống nước **3 ATM**, sản phẩm đáp ứng trọn vẹn nhu cầu rửa tay, đi mưa nhẹ trong sinh hoạt thường nhật mà không cần chỉnh giờ phức tạp.\n', 'DRAFT', '2026-11-21 17:21:13', '2026-11-21 17:21:13');
INSERT INTO `products` VALUES (33, 'Đồng Hồ Nữ Citizen ER0210-55Y', 'dong-ho-nu-citizen-er0210-55y', 4, NULL, 10, 'WOMEN', 'Đồng hồ nữ Citizen Quartz Lady (ER021) gây ấn tượng với thiết kế mặt tròn 30mm mỏng nhẹ cùng phần viền đính đá pha lê lấp lánh đầy nữ tính. Trang bị bộ máy Quartz Nhật Bản Cal.G011 chuẩn xác, khả năng chống nước 5 ATM và đa dạng tùy chọn phối màu vỏ bạc, mạ vàng hồng PVD cùng các tông mặt hồng, xanh navy, sâm panh sang trọng.', '### Thiết kế xà cừ hồng cuốn hút, niềng đính pha lê Swarovski sang trọng\n\n**Đồng hồ nữ Citizen ER0210-55Y** mang dấu ấn thanh lịch, tối giản đặc trưng của thương hiệu Citizen Nhật Bản, được thiết kế dành riêng cho các cô nàng công sở yêu thích sự tinh tế nhưng vẫn nổi bật. Điểm nhấn đắt giá nằm ở mặt số **khảm xà cừ hồng** ngọt ngào, kết hợp cùng phần niềng bezel đính **pha lê Swarovski** lấp lánh xung quanh viền ngoài, tạo nên vẻ đẹp quý phái như một món trang sức cao cấp.\n\nVới đường kính mặt **30mm** và độ dày siêu mỏng chỉ **6.7mm**, đồng hồ ôm trọn cổ tay nữ giới một cách gọn gàng, cân đối nhất với chu vi cổ tay từ **15 – 16 cm**, mang lại cảm giác nhẹ nhàng khi đeo suốt cả ngày.\n\n![Đồng Hồ Nữ Citizen ER0210-55Y Quartz Dây Kim Loại Chính Hãng](https://www.dangquangwatch.vn/upload/img_big/1991650325_dong_ho_nu_ct_er0210_55y_8jpg_1632147812.jpg)\n\n### Chất liệu thép không gỉ 316L bền bỉ & Đa dạng phiên bản màu sắc\n\nKhung vỏ và dây đeo của đồng hồ đều được chế tác từ **thép không gỉ 316L** mạ trắng bóng (hoặc mạ vàng hồng PVD ở các phiên bản cùng dòng), giúp hạn chế oxy hóa, chống ăn mòn cao và dễ dàng vệ sinh trong quá trình sử dụng hằng ngày. Mặt kính khoáng cứng (Mineral Crystal) có khả năng chịu lực tốt, bảo vệ tối ưu mặt số trước các va chạm nhẹ.\n\nNgoài phiên bản vỏ thép bạc mặt xà cừ hồng (`ER0210-55Y`), bộ sưu tập còn mang đến nhiều tùy chọn phối màu đa dạng để bạn dễ dàng lựa chọn theo phong cách cá nhân:\n\n* **Phiên bản vỏ thép bạc (`ER0210-55Y`):** Mặt xà cừ hồng phấn trẻ trung, nữ tính.\n* **Phiên bản mạ vàng hồng PVD (`ER0213-57L`, `ER0213-57X`, `ER0213-50P`):** Công nghệ mạ PVD bền màu sang trọng, đi kèm các tùy chọn mặt xanh navy chiều sâu, mặt nâu ánh hồng quyến rũ hoặc mặt vàng sâm panh quý phái.\n\n![Chi tiết mặt số và dây kim loại Citizen ER0210-55Y](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS07SVVT1JEtrBxUgV_w4wTjqRzq82_vjygRyWpCMG1F-rlDdf4VNQcfIQ&s=10)\n\n### Bộ máy Quartz Nhật Bản chuẩn xác, kháng nước 5 ATM tiện lợi\n\nẨn sau diện mạo mềm mại là bộ máy pin **Quartz Caliber G011** sản xuất theo tiêu chuẩn khắt khe của Citizen Nhật Bản, nổi bật với độ chính xác cao, vận hành ổn định và ít cần bảo dưỡng (chỉ cần thay pin định kỳ khi hết).\n\nĐồng hồ sở hữu hệ số chống nước **5 ATM (50m)**, đáp ứng tốt các nhu cầu sinh hoạt hằng ngày như rửa tay, đi mưa hay tắm nhẹ. *(Lưu ý: Để giữ độ bền tốt nhất cho gioăng chống nước và mặt kính, không nên đeo đồng hồ khi bơi lặn, tắm nước nóng, xông hơi hoặc va quẹt mạnh vào vật cứng).*\n', 'INACTIVE', '2026-11-22 09:25:14', '2026-11-22 09:29:59');

-- ----------------------------
-- Table structure for refresh_tokens
-- ----------------------------
DROP TABLE IF EXISTS `refresh_tokens`;
CREATE TABLE `refresh_tokens`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `session_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token_family_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ACTIVE','USED','REVOKED','EXPIRED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `used_at` datetime NULL DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime NULL DEFAULT NULL,
  `replaced_by` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_refresh_token_hash`(`token_hash` ASC) USING BTREE,
  INDEX `idx_refresh_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_refresh_session_id`(`session_id` ASC) USING BTREE,
  INDEX `idx_refresh_family_id`(`token_family_id` ASC) USING BTREE,
  INDEX `idx_refresh_status`(`status` ASC) USING BTREE,
  INDEX `idx_refresh_expires_at`(`expires_at` ASC) USING BTREE,
  INDEX `fk_refresh_replaced_by`(`replaced_by` ASC) USING BTREE,
  CONSTRAINT `fk_refresh_replaced_by` FOREIGN KEY (`replaced_by`) REFERENCES `refresh_tokens` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_refresh_session` FOREIGN KEY (`session_id`) REFERENCES `user_sessions` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_refresh_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of refresh_tokens
-- ----------------------------
INSERT INTO `refresh_tokens` VALUES ('00a34cc4-78c0-425f-b829-f8ec5dba4b82', '1540e71d-4390-450e-885c-71921b6b9f3b', '353043b0-0551-4b25-a180-cda1f32cfd24', 'adb03103-3b20-4215-ab8b-993da928262d', 'a6b603aea2d21905015cbfd52697fa889daa102ad347e3e2e77567e4c7a92777', 'USED', '2026-11-22 10:08:10', '2026-11-22 10:09:04', '2026-11-29 10:08:10', NULL, 'b825fe57-2c7a-40da-9220-78408eaf4b4b');
INSERT INTO `refresh_tokens` VALUES ('01bc7555-c36d-4528-a1f7-4bd24627f1dd', '1540e71d-4390-450e-885c-71921b6b9f3b', '06d0ae44-f664-4eeb-bc0d-ede1bdce7070', '07c2683d-6d26-4ad8-9e5f-81bc20bb4dc3', '8af88d26c3242141cf8f87dd6cc283b17eca7fc6a756a21b819f3fe13e1c989c', 'REVOKED', '2026-11-23 18:13:55', NULL, '2026-11-30 18:13:55', '2026-11-23 18:13:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('0244e634-5b7c-4461-87d3-577a0837d430', '1540e71d-4390-450e-885c-71921b6b9f3b', '3968439c-deab-4efc-b6b7-d753e7411a71', 'cb089c8f-aeb6-4ff8-8af1-6ae39a9427b1', 'f515eb65f4b115082c19acc03d2fbc92e413aabd3976af3553a15cf964400c14', 'REVOKED', '2026-12-04 01:14:15', NULL, '2026-12-11 01:14:15', '2026-12-04 01:16:36', NULL);
INSERT INTO `refresh_tokens` VALUES ('02701586-f5b7-455e-9b84-bf212391e4f4', '1540e71d-4390-450e-885c-71921b6b9f3b', '09e10a4d-9571-400b-90eb-106609367e08', '22757251-fd27-410f-a5b6-7964b10803d7', '31e03d89fde2d5f87734bd5bdaa1b6884fb9d5c0dfdb7ebf53e1d58cd1b70968', 'ACTIVE', '2026-12-06 16:40:56', NULL, '2026-12-13 16:40:56', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('03b60062-112e-41b4-9a6b-60a5b0794b14', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'cdd31332fe3337e4535ce10c1918fde445d1cb25b65af2b4a20021a6c49c6782', 'USED', '2026-12-12 10:26:54', '2026-12-12 10:56:57', '2026-12-19 10:26:54', NULL, 'e7444160-8214-476c-8116-f2998cc34358');
INSERT INTO `refresh_tokens` VALUES ('04ad79b1-5230-48c4-91bd-f0c8f662eb34', '1540e71d-4390-450e-885c-71921b6b9f3b', '19578ddc-fe31-4772-8ccd-7a838947a52e', '7a1cc9b1-a1a0-484d-90ac-2ea886f5d9ca', '516f9f606c21a6366d340ceee1e3313ebe980a533bd0a527cda436804b7568a6', 'REVOKED', '2026-12-04 00:22:26', NULL, '2026-12-11 00:22:26', '2026-12-04 00:22:47', NULL);
INSERT INTO `refresh_tokens` VALUES ('0554a27a-9951-4165-81b0-75953dddeb97', '1540e71d-4390-450e-885c-71921b6b9f3b', '1619220b-b4e9-44ec-aae7-87601a1f1a47', 'a3850b9f-54d9-4acc-ac12-c5cbf2301941', 'a18a322a858a17c00f3a56909f2e6d57268681c8430847a36e1974365ae73d6f', 'ACTIVE', '2026-11-22 17:35:01', NULL, '2026-11-29 17:35:01', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('05e228b7-dc3d-4b9d-816f-54883ce864e7', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'b3db28381d2ce512a50ea7f55357d2388404a0b2517eeeea1053c925bbb6e586', 'USED', '2026-11-21 07:41:56', '2026-11-21 08:02:58', '2026-11-28 07:41:56', NULL, '958c93a6-4253-483e-bd02-cca794077031');
INSERT INTO `refresh_tokens` VALUES ('0677e17b-85b7-4ef9-ae59-fc938928be76', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '907fbf7945021847157cba29463bf937a4a465d34d4a2f3dc713df2ab165063e', 'USED', '2026-12-12 15:32:36', '2026-12-12 16:02:39', '2026-12-19 15:32:36', NULL, 'a4e6dc60-2a49-44d1-b12f-7bdb4f03908e');
INSERT INTO `refresh_tokens` VALUES ('06bd726a-7db3-4628-b224-43fe207a0455', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '4ebbac91-cfa1-4ef0-97b5-af71b9ab46dc', '40a4c29b-a989-4cbf-ab3d-ac2e33ed61b0', 'db3912444ea1073a2256d83e74af6cf226d3dfe0650ee17cc341187f63a2857a', 'REVOKED', '2026-12-01 23:06:03', NULL, '2026-12-08 23:06:03', '2026-12-01 23:15:12', NULL);
INSERT INTO `refresh_tokens` VALUES ('06cc8d03-7fc6-4c7c-a949-893dbe539389', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'cc01677e7879b1ae43e4255027223b1948f91cdb0de558d221894ebace76dad6', 'USED', '2026-12-12 05:38:12', '2026-12-12 09:56:50', '2026-12-19 05:38:12', NULL, '7046034d-f26b-4b60-8078-6597354f3b69');
INSERT INTO `refresh_tokens` VALUES ('074f8879-7359-42a5-a4a6-da616096f21a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e8ccffe6-79a2-4abe-b1ad-d59962099d74', '962f5c15-a2f8-4455-90c5-10f34e55ba9d', '2ffda202cd8b207dfabe4c6157c93b9dd10e31669c4f428209c89fa88204e4ae', 'USED', '2026-12-06 14:46:10', '2026-12-06 15:05:35', '2026-12-13 14:46:10', NULL, '758b3da3-1e29-4886-9eac-263b8553c68f');
INSERT INTO `refresh_tokens` VALUES ('08b0b780-e273-4aa3-8716-1f39ef07a5b3', '1540e71d-4390-450e-885c-71921b6b9f3b', '78b3fd1f-ffdd-4fea-abfa-fdc4918266ba', 'b8c7008f-aa01-49fd-9175-712947964e70', '53b447ada2b12f32ad5be54f706891dfcc2a63b9554035d4a4a755fee210161d', 'USED', '2026-12-09 22:55:26', '2026-12-09 23:11:23', '2026-12-16 22:55:26', NULL, 'e28ad8df-81db-4726-85b1-c4fa2d032337');
INSERT INTO `refresh_tokens` VALUES ('08f4cb38-f641-49c9-aa6e-0002670b6cc8', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b4a10c78-c797-4b0d-bfe9-7a6561da73e5', 'cb8dde09-015a-4f19-9f7c-c1cebf00a052', '73ff0b3d84b0ee34d637bf2549aca66cbf561da53d19908fb0e2bbc1bb353833', 'USED', '2026-11-22 11:56:40', '2026-11-22 18:53:55', '2026-11-29 11:56:40', NULL, 'fde91217-7831-4a84-8e80-6a7b7be953c6');
INSERT INTO `refresh_tokens` VALUES ('09fdcf9d-b4cd-44d5-955c-f68620595887', '1540e71d-4390-450e-885c-71921b6b9f3b', '2e4fd4bc-68f0-489b-96b4-d6d2d3c300e6', '8c213c99-46db-40f8-b56b-60a29137f5b1', '59084214f92b2fee1f0a8fa2452f753ced10f1b3ad1ecae4111ffc60d4b2e00b', 'REVOKED', '2026-12-06 16:34:05', NULL, '2026-12-13 16:34:05', '2026-12-06 18:51:47', NULL);
INSERT INTO `refresh_tokens` VALUES ('0a030449-b114-41a4-8dd5-59fbec9d2881', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '54b25c0e-5556-4ffa-953a-58297cfdd84e', '33ef45ff-f558-4990-b62c-fac55949c3b8', '7f081a1e1bdf6a77f7ecb4c1652d77ad9739a0a61120a6fb82fde5ea1c91ae8b', 'REVOKED', '2026-11-30 16:21:45', NULL, '2026-12-07 16:21:45', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('0a864bb4-8267-47ae-aa59-3e3f80387ab2', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd3307f9a-c533-4d2e-a63c-7e0fc0dacd9b', '4c1a80a7-e90f-47e5-ac65-b05cea422977', '342c167237e0c317aa90889595a89b5f9b132a3fa6c694426583322b0ae15dfb', 'REVOKED', '2026-12-10 02:07:22', NULL, '2026-12-17 02:07:22', '2026-12-10 02:07:27', NULL);
INSERT INTO `refresh_tokens` VALUES ('0a90fe7e-dee7-43e3-addd-924899e47ed4', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '3f27f539-1949-4fdb-b8ce-e91a9611f2b3', '971c369b-5e1a-4812-8a41-ced2d5c138d6', '69ce6c2cf88448c39bd0b02641c1c38bd329e2e8edf33c5493a4475a06478a8e', 'REVOKED', '2026-12-01 13:23:57', NULL, '2026-12-08 13:23:57', '2026-12-01 13:40:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('0b0499fb-cb45-450f-b1cb-a2e921f6c346', '1540e71d-4390-450e-885c-71921b6b9f3b', '57d1c219-551f-4e6f-86cd-3f5a9866d83a', '987d4b83-c308-426e-8dcc-bd7dd29d2949', '914785903dcf4b975d66ea0b0bd8df0b585c757ead60bebf65ca7d3812050909', 'REVOKED', '2026-12-04 01:21:55', NULL, '2026-12-11 01:21:55', '2026-12-04 01:23:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('0c3143d6-e90c-47a9-80b7-eb7ffa3da3ce', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1a6e6926-1275-4be2-b150-6b0ee01507ab', '2ae9a615-2853-4ed8-bcf4-eb3bab9a6082', '668d4f4f18b94d6a33f4510a419666743fdfcfa1c110c2756f9ac13e400206cb', 'REVOKED', '2026-11-28 19:04:43', NULL, '2026-12-05 19:04:43', '2026-11-28 19:04:53', NULL);
INSERT INTO `refresh_tokens` VALUES ('0cb4858a-850e-46e5-8d13-e6218a51525d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '8a710e0a-c3a2-4ca6-9ec4-ec4e3a0e42e3', '423e28e4-9dee-4582-9b6a-573236763245', '81a32a70bf925110cf41c46c65fe916268b1f063cf9dc64afb3b651b122a9bf1', 'REVOKED', '2026-11-30 15:19:42', NULL, '2026-12-07 15:19:42', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('0cd5c471-3ec2-4f10-a0f3-d601c2f25a18', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '2223c9ed20e583ef84f9c0b1d7f8c51bd5f89f43a2096db555915532dc5b5b95', 'USED', '2026-11-21 10:44:33', '2026-11-21 11:01:37', '2026-11-28 10:44:33', NULL, 'c7f80f93-4113-4653-9c77-feb09c0afb0a');
INSERT INTO `refresh_tokens` VALUES ('0df3723a-74f1-4747-b4a9-609a11ecf0de', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', 'fbce3fba-8a28-4c6d-abc8-fa196db0e0e7', '99bf13ad-ef56-49d4-b590-38126110e4a5', 'd2d588a26802db739bf518de62d96fa1c10e1a0c0b66b2d4fc2409cde1752599', 'ACTIVE', '2026-12-12 00:58:33', NULL, '2026-12-19 00:58:33', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('0e80bdb0-32bd-4527-8e6f-14af37454bb4', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '8c40947d0ca61115c1f5aea54b83f2ef54277f16a77654f2a5ebcb3010e875b0', 'USED', '2026-12-12 12:32:22', '2026-12-12 13:02:25', '2026-12-19 12:32:22', NULL, 'ff307ff2-f0f4-4586-aab7-5d28310d867f');
INSERT INTO `refresh_tokens` VALUES ('0eb5ffe4-a961-40d7-824b-77871da7b8e9', '1540e71d-4390-450e-885c-71921b6b9f3b', '860ebd70-4615-459c-8508-f86106793f24', 'c8f6c151-a143-4362-b30d-56e5f5d97a8f', '20da3d53731f87da6e04655dddad6301447c50470f2012e4e3af8ffc7e3ac594', 'ACTIVE', '2026-12-09 06:56:11', NULL, '2026-12-16 06:56:11', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('0f1b8a48-0b9c-4006-b0ad-076987514ba3', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '49a105a2-132c-4be2-a30b-6f5657f2c13f', '3cd927d7-3930-4195-bf5b-c3420c7fd209', 'a3c3283ca05da88989b0c59de048e02cb92ff3a8163a061d8aa94f5dabaf5d83', 'REVOKED', '2026-12-12 02:48:39', NULL, '2026-12-19 02:48:39', '2026-12-12 02:48:44', NULL);
INSERT INTO `refresh_tokens` VALUES ('107aa2b2-edd7-4716-950f-eb7ee23a9224', '1540e71d-4390-450e-885c-71921b6b9f3b', '27b00024-10e7-4059-812d-68dc401b7235', 'df63177c-a2ed-4f32-ac56-8f9e448cc3ca', '75c22d884590ad3d98c748b84fd28b81bc442075bff8518877c8754a3a492758', 'REVOKED', '2026-12-09 22:04:09', NULL, '2026-12-16 22:04:09', '2026-12-09 22:04:09', NULL);
INSERT INTO `refresh_tokens` VALUES ('10ba882a-d881-4ebd-93dc-30d6312eed10', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'f55d6271-fbac-4e11-9a6c-3d127022ec05', '419241c6-aced-4f61-a1b5-006fc3a5f3a1', '3f8da52dbbbe5666b49857c47ebdb1b9d5da29e60a1820015b90753b4f9d108c', 'REVOKED', '2026-12-06 18:51:55', NULL, '2026-12-13 18:51:55', '2026-12-06 18:59:06', NULL);
INSERT INTO `refresh_tokens` VALUES ('12287d90-c9d5-47c2-99b3-a3ddfa913895', '1540e71d-4390-450e-885c-71921b6b9f3b', '2232752d-3f8c-4d33-a391-1fc4f421a61b', 'c57b2359-c9ce-4609-bb44-ab222ab1304e', '5464734275f53d4dcbaf9ef2ea2d2909ad703bc1bf321a2fd56f1fe14841c391', 'USED', '2026-11-22 19:14:04', '2026-11-22 20:03:00', '2026-11-29 19:14:04', NULL, '3cc5ae75-3d54-4ed5-ad4a-8b5f3917c00e');
INSERT INTO `refresh_tokens` VALUES ('12f11714-3057-41cc-b5cd-77e07a2defc9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0b2320a0-3548-4af4-91c1-0f759575cd08', '5b7b73c1-4c6a-4d65-96d3-cee725c47e46', 'e2b427b43d07b3be993eb5f7c4d86352c0fa5f1ff17ab19608d37817b2251239', 'REVOKED', '2026-12-01 02:34:09', NULL, '2026-12-08 02:34:09', '2026-12-01 03:07:11', NULL);
INSERT INTO `refresh_tokens` VALUES ('13a9b182-dcdf-4c10-8d6f-eedb8c940fe7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '137e7177-4517-4daa-9b69-46110656a6cd', '1731430e-ac0b-4461-871b-05791060687b', '2397719fea02476858bc3eb5955505aa5fdccc954ec56e3de710b7c39a74dd11', 'REVOKED', '2026-12-06 19:01:25', NULL, '2026-12-13 19:01:25', '2026-12-06 19:13:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('14ecb452-6188-4ff2-be43-55645447296c', '25b5b383-b077-46af-bf9b-e4bd17258d31', '11d94468-c73a-48a4-b727-1d7e6fd1dd58', 'f9075a2f-2a07-4b9c-8f24-4ac4da0e5965', 'b4e9deda5aa7cdbd2be7b9f0fed86b7a5210079a30c5ac2d068b88f1355ce35c', 'REVOKED', '2026-12-12 09:54:56', NULL, '2026-12-19 09:54:56', '2026-12-12 09:55:10', NULL);
INSERT INTO `refresh_tokens` VALUES ('14f57de8-0ba0-4fa3-89a9-effe795a1157', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ade38ed8-5802-4799-9b99-2d84f182d0b5', '9379e7ed-1891-4f9a-8394-3a10fb64877b', 'aee58feaa07797653e8fb9e641aa1621cb9eecff8ce88bdb972415d129b62794', 'REVOKED', '2026-12-09 00:48:39', NULL, '2026-12-16 00:48:39', '2026-12-09 01:05:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('1505a93e-c182-41e1-abc8-08d1442230cf', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd23dbf3c-26dc-422f-98de-b1b0a9432602', 'dce00463-e651-42fe-b1ff-55e22505ee29', '5523bf3c412b7ba56cb6efba5b98c732c743f5b25e0f20fef5334f579267e14d', 'ACTIVE', '2026-11-22 17:33:07', NULL, '2026-11-29 17:33:07', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('15454da3-8296-4277-9044-4db0bdeef1a1', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '56506685-339b-42d4-9465-2dd12653849f', '72286532-c528-4028-b1f6-f17ebfa7b9ff', 'c62b385ffed4dc1e7c5c4f32266c8691dd56638ada7fc0f49b7abac7ccb94c30', 'REVOKED', '2026-12-01 02:05:23', NULL, '2026-12-08 02:05:23', '2026-12-01 02:33:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('158df2d3-ff20-4968-971d-6b97415b5fa9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '5e35baff-737e-4173-96e5-bcac7ae53c8b', '64a408e9-7f9b-49cb-b578-c7f28da6a864', '33a2bc75aba04737f4f8277e59cf0042c77ad28cb1df32e8ba68cfe30d40ddcb', 'USED', '2026-11-19 18:17:48', '2026-11-20 20:01:53', '2026-11-26 18:17:48', NULL, 'fdfffb1c-5a52-4847-84f1-2df2c44924b5');
INSERT INTO `refresh_tokens` VALUES ('16328145-28d3-45cd-9b84-37ec23c853ab', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9104febe-7320-4b21-bc2a-3f00a3f8796f', '0ca0cbf6-cc44-4288-b83c-61e0cade9d9e', '1f6ad02bc533767997708fc055e3901e2babfb2b47af41839a2e178ce1500dd1', 'REVOKED', '2026-12-09 01:05:12', NULL, '2026-12-16 01:05:12', '2026-12-09 01:22:48', NULL);
INSERT INTO `refresh_tokens` VALUES ('164f17eb-51cb-4236-93af-0a850470740f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd0feb4b9-7fe2-463e-b4a7-4a9cbe4920ca', 'fea08395-1d5d-4450-ab73-8c353ae977f4', '7cf2ddfbea15e1f051f959e96272fbf70007aa4b387098359d76940e3fe464d1', 'ACTIVE', '2026-11-17 14:58:55', NULL, '2026-11-24 14:58:55', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('16cbddbd-46b6-4be5-8cba-07872c7fa379', '1540e71d-4390-450e-885c-71921b6b9f3b', '8e1a8987-34b5-466f-8702-88ecc1f354f3', '1b2cb902-6b00-4679-aac8-08b42511bb08', '5a33befeed18a00b4aaef083ad955fb9ac966b0d3630bb26d70170b6087571ae', 'REVOKED', '2026-12-02 03:35:26', NULL, '2026-12-09 03:35:26', '2026-12-02 03:35:26', NULL);
INSERT INTO `refresh_tokens` VALUES ('17e20c46-ece1-40b0-9087-1ca5b79481be', '1540e71d-4390-450e-885c-71921b6b9f3b', 'db9a6b8d-c254-4ee4-8cf0-ce4b72abc612', 'b41b3358-b267-4336-a56c-be7ef6b2993d', '905b0113642d03a57cb3d293f0f8beed18a031b52aa7d3e171a703063ec7f73b', 'REVOKED', '2026-11-23 07:11:48', NULL, '2026-11-30 07:11:48', '2026-11-23 07:11:48', NULL);
INSERT INTO `refresh_tokens` VALUES ('193e80ba-88b5-4ad9-a1ca-60f683ef4dd4', '1540e71d-4390-450e-885c-71921b6b9f3b', '5feca370-371d-4a36-bb24-07beafe633c8', '0b314892-45b1-4997-b3c3-a5bb4aa0f067', 'ca8c50dd61c4d703784a17aa822a10913fd7924e44949eaa9b46723a52f6e3de', 'USED', '2026-11-23 16:29:25', '2026-11-23 16:45:39', '2026-11-30 16:29:25', NULL, '5eb560e8-5b66-47de-b66f-3233284c46a2');
INSERT INTO `refresh_tokens` VALUES ('1945de73-b5a2-487f-a87b-8644a6fe21bb', '1540e71d-4390-450e-885c-71921b6b9f3b', '9df83158-0d46-40e0-af5c-7179a200300e', 'd2c7a7d6-5e51-4d0c-83d8-3af63459c2bd', '4d6a1cc4b6f8a3e90b752a81ee9ebea4e5f2c27ea33fb5f1e494b4c6b6c73c26', 'USED', '2026-11-22 10:13:04', '2026-11-22 10:13:26', '2026-11-29 10:13:04', NULL, '7dcb72f0-631b-4566-ab77-086a4cc48986');
INSERT INTO `refresh_tokens` VALUES ('1955e930-53e2-47c2-b7a7-ef077a9e75be', '1540e71d-4390-450e-885c-71921b6b9f3b', '353043b0-0551-4b25-a180-cda1f32cfd24', 'adb03103-3b20-4215-ab8b-993da928262d', 'b5f8009760dc264a3ceecab8bf608a459a0bc5d7106e20439c100dec52b75ce6', 'ACTIVE', '2026-11-22 10:09:57', NULL, '2026-11-29 10:09:57', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('198fcb9b-80ef-49f3-8d90-7302b39c09fa', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b93d8b0d-1cc1-47a2-b654-c1e1df2050ba', 'ac147756-898f-4312-99f5-58511e7a6954', '8e854c58b0ee11c5b9c6542903857b64c625b7a231ec5fca3f65afd5c10efbda', 'REVOKED', '2026-12-09 02:54:01', NULL, '2026-12-16 02:54:01', '2026-12-09 03:17:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('19d72fee-a49b-406f-b425-a4eb25b3c660', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ee0a5536-556a-4c10-b4aa-e611eca7e2fb', '19fcc6a4-1bd5-4feb-a139-8db4371c971b', 'ee7d7d5196f27e458151643f1b1c4582020753db008a0086a99096bd5a0afc57', 'REVOKED', '2026-12-04 02:16:19', NULL, '2026-12-11 02:16:19', '2026-12-04 02:36:01', NULL);
INSERT INTO `refresh_tokens` VALUES ('1afa47a1-7041-4479-8f70-ee321467bb3a', '1540e71d-4390-450e-885c-71921b6b9f3b', '18b8bdd7-3b0d-4c58-b566-fe08eed7f0b8', 'b94c9d13-0dd3-46aa-95be-f32ad2de0d42', '8a8ac8cbe6a0c85b29823700b8567997644f50d68ebe2892949df3dc898d6b5f', 'USED', '2026-11-22 11:31:39', '2026-11-22 11:31:59', '2026-11-29 11:31:39', NULL, '74d6a293-6884-47ed-8a00-d6505d9f9497');
INSERT INTO `refresh_tokens` VALUES ('1ce924fe-b504-47c6-ac21-bec5f9f69ca1', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'd1e44152-3545-4b40-9826-f1167ef85581', '6c0bcce8-481b-4596-93fd-06923a25beef', '8891695898af83301033a2c14aaa097a1a3fd52cbd030b2543eaf56bc7370677', 'ACTIVE', '2026-11-24 07:47:19', NULL, '2026-12-01 07:47:19', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('1d286a2e-af70-48f4-9cb5-ec852f8d9a3b', '1540e71d-4390-450e-885c-71921b6b9f3b', '1a9d4102-00e9-4ff3-955d-9f95878d6109', 'db8c3535-5fd1-43f8-88a4-3fbb5cb11995', '4b0cceb6778fb4902b4a8c47a4aeb0af34a2de7211f645b845fffc08d9f872c2', 'ACTIVE', '2026-11-22 10:12:19', NULL, '2026-11-29 10:12:19', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('1eb9f785-fc57-4bc8-b9d1-8a868c94f022', '1540e71d-4390-450e-885c-71921b6b9f3b', '355745b8-dcd3-4502-ba8e-b95b087b5f63', '635f57d0-566d-4a3c-ac1f-77964ebbbd6a', 'b05213cff039c3efbcf2f4d4dc1b81e1d08d201aa94618b3d314768c1036c9f0', 'REVOKED', '2026-12-01 15:26:14', NULL, '2026-12-08 15:26:14', '2026-12-01 16:38:26', NULL);
INSERT INTO `refresh_tokens` VALUES ('1f32ee55-86d4-4961-a17f-ddf06d93bc76', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '537b6c194636779af5bd3e0c5ba9f0b13066adb6cf38edd12484c295e6c5a67b', 'USED', '2026-12-12 13:32:27', '2026-12-12 14:02:30', '2026-12-19 13:32:27', NULL, '229ea29d-35ac-4fc4-b099-4b15d45afd2d');
INSERT INTO `refresh_tokens` VALUES ('20716c43-a097-4fd3-883d-bc751b3879fd', '1540e71d-4390-450e-885c-71921b6b9f3b', '929e1702-5e4c-41f5-86db-f7411a623bdb', '601e3e1d-e9f7-48e3-863e-17f1615fcd4d', 'f811bfda693011683745493a83b196477b95dbb5d413383a8a1934681e998903', 'USED', '2026-12-02 03:37:12', '2026-12-02 08:38:41', '2026-12-09 03:37:12', NULL, 'bd7243df-93b5-44b2-93f8-ea906dc82f5c');
INSERT INTO `refresh_tokens` VALUES ('229ea29d-35ac-4fc4-b099-4b15d45afd2d', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'c8540a5b648a222b4f2d150468e274b6ac4f6aea3c34a8bf569ce7fa2f8ac5a5', 'USED', '2026-12-12 14:02:30', '2026-12-12 14:32:32', '2026-12-19 14:02:30', NULL, '515860bd-c6b3-4308-ac77-bd7308a70baf');
INSERT INTO `refresh_tokens` VALUES ('23f27d07-5d0b-4c74-9580-62f4d779857f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '90e8ce4d-6ad8-496b-9448-a359a4c6aca2', '7c9931fd-623b-4905-939e-f0c8901e96f6', '8197a73241e2d81b5fca3992a4bc471e0c71926777617aa983a096a0871ddec7', 'REVOKED', '2026-11-30 14:31:22', NULL, '2026-12-07 14:31:22', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('2525b3c6-86b4-41e1-833a-0333ad0b4dd3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1ac8d838-f56f-4204-981b-dc835cf6d5e7', '8defeea2-58d8-491b-af87-52ab865df8b5', '7ac7d0fd033dbf93b69b8825b66f1971ac566ffd88a8956529db296d42f12f74', 'REVOKED', '2026-11-24 07:48:23', NULL, '2026-12-01 07:48:23', '2026-11-24 08:06:56', NULL);
INSERT INTO `refresh_tokens` VALUES ('25cc6fba-131f-46b6-be73-fe48d5ccba0c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '18117435-5860-4c09-a02d-bfd9a03f2975', '191b3327-fc2f-4715-a577-3dd369e7889e', '5a36c1a9bc8ac0b938da2e1ab3bab4f7d2aba141f0c3c3db7994ba7d2b8ffdea', 'REVOKED', '2026-12-02 03:35:38', NULL, '2026-12-09 03:35:38', '2026-12-02 03:37:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('2624aec2-bde3-4412-bc77-ba77774c8ebe', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d5fc210-e93a-4dad-931d-fb2c0d991d14', '9dd3a016-e716-415c-a298-bf2c0519437a', '6d20bc366f597f7b0cc1966afecfbecc774cc0dd99dcc31a83a3b6a0a24a76e2', 'ACTIVE', '2026-11-16 10:02:37', NULL, '2026-11-23 10:02:37', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('27e49c20-d250-45de-89c4-982b959edd81', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', '949e4b33-d37d-4ebf-8cde-038de484854b', '27c3d79b-49cd-4ee0-82eb-be09e14fbb83', '6c4857b423e823197f237bfc5ecdd89bb0fc71726b45ddef1e57e1c8812d4ae1', 'REVOKED', '2026-11-17 17:12:44', NULL, '2026-11-24 17:12:44', '2026-11-23 18:41:21', NULL);
INSERT INTO `refresh_tokens` VALUES ('28e97371-9d9b-4803-bf51-cfe2e5495752', '1540e71d-4390-450e-885c-71921b6b9f3b', '19f9c16a-5757-485b-ae94-6fd5bb64777d', '353aaf3a-48c4-46ad-b1b5-d250f5da7328', 'f108993a73b2c92f867c2d0c5897a75ed7441d9a37e3e3c40d0ed02a6d69266b', 'USED', '2026-11-21 16:43:15', '2026-11-21 17:09:00', '2026-11-28 16:43:15', NULL, 'addec9a8-38fa-4733-8a1c-8fa00d381d34');
INSERT INTO `refresh_tokens` VALUES ('295492f6-3631-4ed9-b9bf-198aeade0cbb', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '9f92246926052c92a095721e97ae0a93126d4acf61bf00d36b98bbf32c5e318d', 'USED', '2026-11-21 09:54:22', '2026-11-21 10:09:38', '2026-11-28 09:54:22', NULL, 'ea5c11a3-d6fc-405d-a89b-ee9573c55475');
INSERT INTO `refresh_tokens` VALUES ('29631c19-5620-4d4b-a901-a33aa8c21b91', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2a79320d-195b-437d-a12a-e46368012d1a', '42dec016-40d5-4858-9519-506baace14bf', 'ca19ac0ec6b1aa9841115beab70b15307cf254385a366fc20544430130d21a66', 'REVOKED', '2026-12-09 04:20:32', NULL, '2026-12-16 04:20:32', '2026-12-09 04:43:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('29d1cd9a-f800-4271-bfa2-1aaea869292d', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '2425c7151b9b582c20ed704fb8b151b100d5bf9cd586196a12890235ddd16051', 'USED', '2026-12-12 11:29:03', '2026-12-12 13:05:33', '2026-12-19 11:29:03', NULL, '69ae3926-18c2-4549-8c51-fbf2fa4a98f0');
INSERT INTO `refresh_tokens` VALUES ('2aea4c48-8fee-472d-a62e-c7e037bda2af', '1540e71d-4390-450e-885c-71921b6b9f3b', '1cfe9673-5e37-457d-b481-09a989bb0733', '6482ad0d-21f9-4d7b-ae46-e75be72c597f', '48cc25fa19c12360e0269eb115f367865f1a7596b2dadd6f83beeaded2c1e4c5', 'ACTIVE', '2026-12-06 13:04:00', NULL, '2026-12-13 13:04:00', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('2b466c61-e0b5-4808-a139-f58f185df808', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ad45077e-f8d0-479d-91ad-915ae9b1ad17', '980a6ddf-4658-48ee-94c8-3f40a1041b33', '147b453081324f999c985efaa58998822bf5b65febf93f5eeaca0fd201760b25', 'REVOKED', '2026-12-12 00:34:54', NULL, '2026-12-19 00:34:54', '2026-12-12 00:35:58', NULL);
INSERT INTO `refresh_tokens` VALUES ('2d3e1292-776c-4203-908a-7011fba5d488', '1540e71d-4390-450e-885c-71921b6b9f3b', '38ac2ad8-4eaf-4dc9-af9e-6428b5874dd6', 'ca3eb9e8-83ee-4a35-b3a8-b81d3ff1d72e', '8d408164dcf2c6c092c130d73fc2c16d4c8ebef139a00a73ff1850eb5cef56c6', 'ACTIVE', '2026-11-16 17:40:35', NULL, '2026-11-23 17:40:35', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('2dfa80fa-09a4-4632-9279-bde954f83dee', '39411a71-7a66-4f03-9263-9db7245eb1d9', 'f7c9d787-1a53-4fa9-8cde-c6f195a23f5d', '6a6f4449-514e-4a5e-a3b4-f2cdc4cea68a', 'e229a15608af77f805edede6922188e74668291482b5c49096abd61c017f4445', 'REVOKED', '2026-12-12 01:51:49', NULL, '2026-12-19 01:51:49', '2026-12-12 01:52:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('2ebd4539-0985-490b-9457-6cfcc963b0fa', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2c35dd6c-62ae-4216-9c2e-8b0d22682547', 'a8906f88-1324-4b33-a360-25f963af05c6', 'cd2b2c2f6de12eade83a07c69d6f6e96f493be75c554717793afbf44c2be1fa0', 'REVOKED', '2026-12-09 03:55:35', NULL, '2026-12-16 03:55:35', '2026-12-09 04:10:11', NULL);
INSERT INTO `refresh_tokens` VALUES ('2f52e913-0cb0-434f-8ed0-e48f624da2d7', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a021ff56-db62-4601-b1bb-92e2368bf3a1', '765a17dc-6d61-474d-8d54-4d9820e21bfa', '23ac6885b91f0c4ad2d6abe0a2b2e45e32516ad882d1323f5d9e5b5a16610d83', 'USED', '2026-11-24 05:21:16', '2026-11-24 06:55:37', '2026-12-01 05:21:16', NULL, '52845a8d-378f-4d13-8c1a-3b2c1c0f69ff');
INSERT INTO `refresh_tokens` VALUES ('2fd22acc-7fdb-4b54-a041-c3147e26fdaa', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '97f8bca7-7055-430b-a1e8-dbac670967ab', '78d9d51b-1b16-4bd4-b217-f2108f6a06ec', '9a5d787ea8862f5dc55a66e9908b22299401d33f4285fcb2fbdb94504891edb9', 'USED', '2026-12-10 02:24:10', '2026-12-10 02:55:15', '2026-12-17 02:24:10', NULL, 'c2554c47-b3a7-470f-a20b-4a56e0ad02b1');
INSERT INTO `refresh_tokens` VALUES ('310e75ee-95c2-45a4-97e3-74e676846ff8', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'becc3106b1d40135bc33ba4ceb909e8d4a5490f4eee7c22aac18568573507ad5', 'USED', '2026-11-21 06:14:19', '2026-11-21 06:52:35', '2026-11-28 06:14:19', NULL, 'cd50f105-d5c4-4cd8-a461-058a57ab6ab6');
INSERT INTO `refresh_tokens` VALUES ('318651ef-96c1-425b-8064-383d6ec98eab', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'f9e7093c-7f72-4d10-951f-d2bc81b72af1', '9eb1fb47-9774-4c09-b251-23f8e4dd99ba', 'ab19a51fc1fec15147b68c8448242a4baaef74c53943af996d427da16afefe66', 'REVOKED', '2026-12-06 20:05:42', NULL, '2026-12-13 20:05:42', '2026-12-07 02:51:50', NULL);
INSERT INTO `refresh_tokens` VALUES ('31cda119-085a-484d-ae68-8d86a783ab19', '1540e71d-4390-450e-885c-71921b6b9f3b', '0d0bfd63-9e79-4f47-bb9e-ae262fdb663f', '372c39b0-bbd7-4a9e-b312-cd31b06c4e74', '809c0dc7dac96070e4486b78f43b1e99fdd0befc6d41bd1bbffb2f598e499190', 'REVOKED', '2026-12-09 06:19:40', NULL, '2026-12-16 06:19:40', '2026-12-09 06:19:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('32f67297-8e1f-4239-8314-ddb9432be498', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 'dee4cccb-818a-4af8-9336-ccea66d3f9f0', 'cf8fcbf4-998f-4547-961b-f81c47707f34', '353901604e452585ec115fee1ea93ce2ef5dca46aa8682ce15de28ea68e5534d', 'REVOKED', '2026-11-28 18:42:48', NULL, '2026-12-05 18:42:48', '2026-11-28 18:43:13', NULL);
INSERT INTO `refresh_tokens` VALUES ('3491faa8-8762-42b7-baec-ed2164b04fb2', '1540e71d-4390-450e-885c-71921b6b9f3b', '086e0f5d-f46e-456b-8bca-9d84dd03eac6', '58c3856a-a6e6-458a-8044-fbafac853c6c', '2aa1909d8bf6cac11851ba0ec38937d3908d2a722edc0d63d919527315f1ab62', 'REVOKED', '2026-11-22 10:00:15', '2026-11-22 10:00:59', '2026-11-29 10:00:15', '2026-11-22 10:04:19', '96780f5e-bd1b-4f2c-994e-ebd6a9ae1ba8');
INSERT INTO `refresh_tokens` VALUES ('34f5e1e5-f06e-4f6d-914f-1c476b4f641f', '1540e71d-4390-450e-885c-71921b6b9f3b', '9df83158-0d46-40e0-af5c-7179a200300e', 'd2c7a7d6-5e51-4d0c-83d8-3af63459c2bd', '9e03b98246feb3381108cea3a40c325dba9b8d9d3f36cda79098bdd82f6cf4c4', 'ACTIVE', '2026-11-22 10:13:38', NULL, '2026-11-29 10:13:38', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('36493428-4569-4021-84e0-97567d0d4eaf', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', '49ed01f8a6d8d420a71abbc28da4274368e0386725ec29751aab255d41de5e6d', 'USED', '2026-11-22 08:41:02', '2026-11-22 08:59:47', '2026-11-29 08:41:02', NULL, '92eaf876-a0ab-46d9-95e8-69ed5125aa95');
INSERT INTO `refresh_tokens` VALUES ('3674430c-9267-4d87-8a90-eac2b9aa8fd9', '1540e71d-4390-450e-885c-71921b6b9f3b', '31371e91-634c-4bbc-b236-a37b7b7e0d3e', '3ffebfc5-d6e4-4aaf-8a4c-e7cb0816ae62', 'd2c96f13db58caa764167fe26ed0259d6a664749381adcde980b186789ad211f', 'USED', '2026-12-09 06:20:09', '2026-12-09 06:35:24', '2026-12-16 06:20:09', NULL, '80514403-3ce9-45e2-b7c4-1b3f34e69455');
INSERT INTO `refresh_tokens` VALUES ('3a427717-22e1-47f3-a227-e3e08eba5be4', '25b5b383-b077-46af-bf9b-e4bd17258d31', '11d94468-c73a-48a4-b727-1d7e6fd1dd58', 'f9075a2f-2a07-4b9c-8f24-4ac4da0e5965', 'e8bbb6d23cc5eb04500d545a09fa34cb4118678b07370ea340109220cb561b39', 'USED', '2026-12-12 05:06:22', '2026-12-12 05:36:25', '2026-12-19 05:06:22', NULL, '8825d53f-9313-4040-9475-a411d95190c8');
INSERT INTO `refresh_tokens` VALUES ('3ad77144-29b2-45aa-86ec-c1e6cc5469cf', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a7a74e35-c6bd-4eda-a82e-aca6af8e659f', '8e38dcdb-b8b8-42b9-89a3-4e0f680d9aec', 'bd3ef3a9f76a09d44b7172176cdd461b269177e4fd0f5130da0ef37adf764211', 'REVOKED', '2026-12-06 14:06:26', NULL, '2026-12-13 14:06:26', '2026-12-06 14:46:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('3ba1fddb-543f-4c19-b1b0-2bbdf69a3d49', '1540e71d-4390-450e-885c-71921b6b9f3b', '5acbd727-7644-4a76-a63d-ea46ee847ea5', 'addb938b-3d42-4487-a9b0-f1e41fa07f13', '6009d12d2d07b01c2fee98d128eda32db515988a49ddefb007be01426035bb49', 'USED', '2026-12-09 06:35:57', '2026-12-09 06:51:23', '2026-12-16 06:35:57', NULL, '3cbb12da-7a0d-4a43-bc92-1db3c1d59331');
INSERT INTO `refresh_tokens` VALUES ('3c39da46-92f4-4a88-b22a-570bcf9731a4', '1540e71d-4390-450e-885c-71921b6b9f3b', '890efbbd-e7e4-45ff-83de-5bcaf70af7d2', '3b820471-5929-426b-9d5b-7806c609509c', 'e20507a85623311a916498b304fc11a49906ec9b08fbd36eb0771cacf38673ec', 'REVOKED', '2026-12-01 17:45:09', NULL, '2026-12-08 17:45:09', '2026-12-01 17:45:09', NULL);
INSERT INTO `refresh_tokens` VALUES ('3cbb12da-7a0d-4a43-bc92-1db3c1d59331', '1540e71d-4390-450e-885c-71921b6b9f3b', '5acbd727-7644-4a76-a63d-ea46ee847ea5', 'addb938b-3d42-4487-a9b0-f1e41fa07f13', '0e4f5c1e2834d2da78aad2728a81610a69b32433d28ccd615786311273392ad9', 'REVOKED', '2026-12-09 06:51:23', NULL, '2026-12-16 06:51:23', '2026-12-09 06:51:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('3cc5ae75-3d54-4ed5-ad4a-8b5f3917c00e', '1540e71d-4390-450e-885c-71921b6b9f3b', '2232752d-3f8c-4d33-a391-1fc4f421a61b', 'c57b2359-c9ce-4609-bb44-ab222ab1304e', 'aae8be5ae4fd43c147096d9066a8f5eacbcded74601c9835066a91cf1273b6ba', 'REVOKED', '2026-11-22 20:03:00', NULL, '2026-11-29 20:03:00', '2026-11-22 20:03:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('3e618db2-b175-4d4b-a72d-b72c0d8cc79c', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '3d80c068fd118409a4fa773f76a9166f0de0dc94c55edfaecbb10d05ba09d1a7', 'USED', '2026-12-12 10:59:00', '2026-12-12 11:29:03', '2026-12-19 10:59:00', NULL, '29d1cd9a-f800-4271-bfa2-1aaea869292d');
INSERT INTO `refresh_tokens` VALUES ('3e7d4577-2acd-4948-930d-eb8681148d4f', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '93366a88-94af-479d-991f-b551bcb7ae9a', '74c63be3-d478-4138-ac70-f3fbe8844c94', '3b5d30078fdbc03c30bb9a816b65db94ebd890820d2d4f45c106970df98cf12b', 'USED', '2026-12-12 05:05:14', '2026-12-12 05:35:17', '2026-12-19 05:05:14', NULL, '3eea1d11-ac2c-4aa6-adb3-e7986f873140');
INSERT INTO `refresh_tokens` VALUES ('3ec84116-2591-4aba-a150-67a5ef7bc9b6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fa9c6894-dae9-4067-a984-7ea3f7458dfe', '4e3ca74a-d58c-43aa-af17-6f2fddc02ce9', '31e4000a2299a458bc3023a8adc1dec6adc80364c966c701be76d2e291a77a2d', 'USED', '2026-11-22 10:05:45', '2026-11-22 10:06:34', '2026-11-29 10:05:45', NULL, '51609b74-6ed3-44b7-ad4c-9207c186753a');
INSERT INTO `refresh_tokens` VALUES ('3eea1d11-ac2c-4aa6-adb3-e7986f873140', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '93366a88-94af-479d-991f-b551bcb7ae9a', '74c63be3-d478-4138-ac70-f3fbe8844c94', '44fac39f783b007284a9b907f6f163f25a2573d1c3729bdd6c6c068549412093', 'USED', '2026-12-12 05:35:17', '2026-12-12 09:53:58', '2026-12-19 05:35:17', NULL, '49538069-03f1-4e92-861a-35f0aec86df7');
INSERT INTO `refresh_tokens` VALUES ('3f6a153f-9a2f-4dcf-8a26-be2c3c2d50a1', '1540e71d-4390-450e-885c-71921b6b9f3b', '187fe014-fc85-478a-b25b-912a5ead6d9a', 'd4ca59c0-32ab-4aee-ba90-478ce709b2bb', '89942308648ef6d3433767b445a91ca98c0c3a1c8c643694e26cef852d1ba49f', 'USED', '2026-11-23 07:21:51', '2026-11-23 08:39:13', '2026-11-30 07:21:51', NULL, 'c4fad3bf-c256-4d5e-8c6e-a57a6e0e5088');
INSERT INTO `refresh_tokens` VALUES ('41072e42-6c46-40be-85b2-d9cd05b8a976', '1540e71d-4390-450e-885c-71921b6b9f3b', 'de88f0d5-1c75-4aac-b195-5252a78c1a81', '268484a6-4f20-4234-9d18-916c09645723', '4475ab28fbd4f2800ac97963104ff1221313aca2c1c5a722ee7537fd34d0e5c5', 'REVOKED', '2026-12-02 08:39:10', NULL, '2026-12-09 08:39:10', '2026-12-02 08:43:29', NULL);
INSERT INTO `refresh_tokens` VALUES ('423e4618-8251-41d6-80e2-410cadcab34f', '1540e71d-4390-450e-885c-71921b6b9f3b', '9046a6e7-3d04-4de0-aab5-f23c41d9bb3c', '5a83a931-608b-4ff3-ae1f-32e008bbefb0', '82be290ab31baca539cd8e7c739fe04d692838710d243e245dca6bd35636d72e', 'REVOKED', '2026-12-04 01:12:54', NULL, '2026-12-11 01:12:54', '2026-12-04 01:12:54', NULL);
INSERT INTO `refresh_tokens` VALUES ('4248cdc0-5b98-4fbc-88f4-3c5f7c8e694d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', 'e1938fb324de89399da47975a7409bcace65193677880489e79aaf8419c961d4', 'USED', '2026-11-22 10:44:42', '2026-11-22 10:45:33', '2026-11-29 10:44:42', NULL, 'fb802cf8-8e9f-42ff-b456-65afac2f5d7a');
INSERT INTO `refresh_tokens` VALUES ('44f3c806-561f-4290-9c85-a42dd7054035', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f4fec4f7-1ad6-4948-ba1d-f6090e8e5486', '79a4cdda-ec3a-474c-bd83-c13fd30fcf17', '228882eb254fe550f4ec371e61e202fdec8a70149a9bb092a146b62aba3a49f1', 'USED', '2026-11-23 18:31:35', '2026-11-24 03:51:49', '2026-11-30 18:31:35', NULL, 'b1443cf0-24e0-4c86-adfa-20ec277e29f1');
INSERT INTO `refresh_tokens` VALUES ('4569505a-b8fb-4faa-9d46-31c7a9def62c', '1540e71d-4390-450e-885c-71921b6b9f3b', '1f8d89a5-4243-489c-9e09-248c7e6d79bc', '0903f55a-25b4-40c4-8083-b43c418cc250', 'a78195bb00aa748004a97e505f574f6d722e93f6189028ed9b17be2f0acc4e68', 'REVOKED', '2026-12-09 22:55:19', NULL, '2026-12-16 22:55:19', '2026-12-09 22:55:19', NULL);
INSERT INTO `refresh_tokens` VALUES ('458f3ca8-6102-45e5-a821-1279d137a3cb', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e0507720-5046-4568-88d6-3b408084f469', 'ad341798-0ef6-4225-856b-a3f428148231', '6f6bf8b083d2b85c6dd96bfe05502a3d18827703a8624f3bc759c96d32d1daee', 'REVOKED', '2026-11-24 05:21:03', NULL, '2026-12-01 05:21:03', '2026-11-24 05:21:03', NULL);
INSERT INTO `refresh_tokens` VALUES ('459ff072-6d15-4b1c-8438-ff46dd9a7c92', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e93bf459-dc94-49bb-a7ec-0737094fb724', 'b6799267-b081-487c-90e3-381ae3cdb856', '2246fa5d1bdcb6dd95fd3479a61535c08417927f456048b52ceb314f59f181d3', 'USED', '2026-12-01 15:05:12', '2026-12-01 15:26:02', '2026-12-08 15:05:12', NULL, 'e34bd033-050e-4957-82c3-fbff420e9a76');
INSERT INTO `refresh_tokens` VALUES ('45d1df53-0e2c-4719-b1f3-45bbea8cfbee', '1540e71d-4390-450e-885c-71921b6b9f3b', '06d30787-b38c-43ab-a581-0c869cb9956d', 'fc6f3256-5b23-41f0-837a-f5f5a723a90a', 'cd1699fe6d20342da5054f2bef73b8cf5cc8dd03bbf3e33bfa05ffb7c27627e5', 'USED', '2026-11-23 08:54:55', '2026-11-23 10:40:10', '2026-11-30 08:54:55', NULL, 'ee13333a-a15f-4a6b-ad2b-b6944152fe04');
INSERT INTO `refresh_tokens` VALUES ('483ab354-1642-4565-852f-4715bcea9d76', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c51bc938-3398-4e87-924b-588bea3e50e4', '9bf5851a-768b-48bf-9347-cdf936bfa6b9', 'fbd538a992660abc961a4de657d20836ba4167ecf3cf9936fa3b130a8e770269', 'USED', '2026-12-09 22:24:52', '2026-12-09 22:39:55', '2026-12-16 22:24:52', NULL, '5a57ac11-c261-4cec-91f7-b429943ee371');
INSERT INTO `refresh_tokens` VALUES ('49538069-03f1-4e92-861a-35f0aec86df7', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '93366a88-94af-479d-991f-b551bcb7ae9a', '74c63be3-d478-4138-ac70-f3fbe8844c94', 'af4e478a2b2937cce5b7045ae60d8ca3c7cf37eacce8ba3add3107b16210c03e', 'ACTIVE', '2026-12-12 09:53:58', NULL, '2026-12-19 09:53:58', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('49a7ba00-7633-41db-b3b4-18beead07327', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '97f8bca7-7055-430b-a1e8-dbac670967ab', '78d9d51b-1b16-4bd4-b217-f2108f6a06ec', 'c99e9247969921bb11dd7780717d1880ee1142ad910ce6b8421d6826b8d051f6', 'USED', '2026-12-10 02:23:48', '2026-12-10 02:24:10', '2026-12-17 02:23:48', NULL, '2fd22acc-7fdb-4b54-a041-c3147e26fdaa');
INSERT INTO `refresh_tokens` VALUES ('4a2c9b6d-5c77-4ea6-af51-d496675c1e81', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '22ae5e79-a855-44ab-913c-5eba3f9d15bc', 'e8f59dda-f804-477d-81c4-49a95da36fba', '2a4655e249beb31d08ff9de83c6a5e86448639daf570b18f5aa01e0f941c8986', 'REVOKED', '2026-12-06 15:04:53', NULL, '2026-12-13 15:04:53', '2026-12-06 16:33:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('4c1b55fa-f700-456c-a593-1c0f741c289a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e216de91-6401-48fc-bd54-691e12a926eb', 'f3a5362d-7cc8-4560-81a9-e026f6ea2763', 'bdeb0a42c4f62aaff2b5a64e958fd4d3f97651745ac5dd6541a5c884b7b755ee', 'REVOKED', '2026-12-09 23:29:37', NULL, '2026-12-16 23:29:37', '2026-12-09 23:29:37', NULL);
INSERT INTO `refresh_tokens` VALUES ('4ca55b72-44a8-4a9b-8399-ec241b766a0c', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '631ccaa7bee84b41edfcd9207b4bd852b985e4ec0a0c9ede8518e64d53417977', 'USED', '2026-12-12 16:05:04', '2026-12-13 03:16:41', '2026-12-19 16:05:04', NULL, '85b9dc69-9054-4035-9792-cbfbd4975881');
INSERT INTO `refresh_tokens` VALUES ('4cb8df39-1298-490c-b20c-e2c93d7f33cb', '1540e71d-4390-450e-885c-71921b6b9f3b', '7f8669c5-5c49-41c1-8862-66a54a2e0b27', '6c0aae80-06cb-449d-b426-e311e1b47bc9', 'ac19661775094145c21720b152ed6a25073336666941264610d3f4178373bbb4', 'USED', '2026-12-09 01:09:00', '2026-12-09 01:24:26', '2026-12-16 01:09:00', NULL, '9354e9c9-4b41-4532-869e-69860168f28a');
INSERT INTO `refresh_tokens` VALUES ('4d2537a8-4526-4a21-be67-0e4de5d49e52', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', '36df3267-eaa7-4b2f-bd3d-53a2e1507029', '9807a4aa-a555-4a73-b078-c40235ed200b', '121e84d165455cb592a2e4f6763ad1f21b53218e9c55921b4c5bbe0de8b482b1', 'REVOKED', '2026-11-24 06:57:25', NULL, '2026-12-01 06:57:25', '2026-11-24 06:59:56', NULL);
INSERT INTO `refresh_tokens` VALUES ('4daa940b-43ab-489f-8aee-8bb40864d8ea', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a3a080f3-6b65-4ca7-8ade-5e7af95adf0b', '096304f8-be06-4dfd-9431-c213612a46ad', '7d42eed34b39390f9c615debf1cd27a489c6338c488b1b93f79432a3ade2743a', 'REVOKED', '2026-12-01 01:52:17', NULL, '2026-12-08 01:52:17', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('506cde44-1472-4c97-b9de-a4c9b1907600', '1540e71d-4390-450e-885c-71921b6b9f3b', '34ca31a9-e4dd-428b-965c-febec22305d5', 'e990f099-322f-4776-8c13-a2aad8c49493', 'b56d40119d0e6a82b8d420d6cc4fb0de17e7b9468f0db6f282f054a5d86ef840', 'ACTIVE', '2026-11-24 07:00:07', NULL, '2026-12-01 07:00:07', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('50d9c5b3-ab49-41a8-a646-4e0a6dd0f7b8', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b7e9b3b3-87cd-4da3-b813-27457eb20b2f', 'cbe73b0e-f08a-445c-9472-10e01aa133df', '3437c6326318bf5f6645577aac5ca9ca8bf8eff1f42e67acc6fb4bf51a872e6d', 'ACTIVE', '2026-11-16 18:02:06', NULL, '2026-11-23 18:02:06', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('515860bd-c6b3-4308-ac77-bd7308a70baf', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '62c35483e615edc405c198f5c2c7a4df7a39817dce5254c19b452be094ff78f5', 'USED', '2026-12-12 14:32:32', '2026-12-12 15:02:34', '2026-12-19 14:32:32', NULL, 'b7289f5f-4174-4998-9e93-903987f35f30');
INSERT INTO `refresh_tokens` VALUES ('51609b74-6ed3-44b7-ad4c-9207c186753a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fa9c6894-dae9-4067-a984-7ea3f7458dfe', '4e3ca74a-d58c-43aa-af17-6f2fddc02ce9', '581f17dbbecf842e80e5dac39dbbe7f71cd2aec51874ca0d9d75795b6ca66a5f', 'ACTIVE', '2026-11-22 10:06:34', NULL, '2026-11-29 10:06:34', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('5274fe58-a2f9-4eb2-a59e-af6cabbdbf5e', '1540e71d-4390-450e-885c-71921b6b9f3b', '0caaaa57-b786-4f2a-ba96-c408eb5b76eb', '73767dfa-4a8f-48e8-bef1-932d6c409d35', '2c435c810f0470c20be219bfc5498e9c2f9901ea2e691d503df783d9511a39a2', 'ACTIVE', '2026-11-16 16:12:50', NULL, '2026-11-23 16:12:50', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('52845a8d-378f-4d13-8c1a-3b2c1c0f69ff', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a021ff56-db62-4601-b1bb-92e2368bf3a1', '765a17dc-6d61-474d-8d54-4d9820e21bfa', 'db9531a6965cdce6edf224fd49822267665f2e4816589af2195e31ef19362de6', 'REVOKED', '2026-11-24 06:55:37', NULL, '2026-12-01 06:55:37', '2026-11-24 06:55:37', NULL);
INSERT INTO `refresh_tokens` VALUES ('53d48774-fb94-4a15-9b36-27f5d0a248c4', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'cc88cdcad7608a3c84b01fc4cfd77551a8524ecd9faa2321168f00ffb9ed2a9b', 'USED', '2026-12-12 11:02:14', '2026-12-12 11:32:17', '2026-12-19 11:02:14', NULL, '687e2da8-ac1c-4a32-9f6a-b08273b85b68');
INSERT INTO `refresh_tokens` VALUES ('54f87017-eec2-471f-856f-f6e2ede1571b', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'fbb5d8194adf0075bf2dcacb64c42399185f1bb6d6cea3c35a60f463dd952ef5', 'ACTIVE', '2026-12-12 15:34:49', NULL, '2026-12-19 15:34:49', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('55ecf23b-7052-44fa-84ae-f879155e8c35', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '293c0c073e08072e225feb52cb1aec9e21e26a55e8309fe158cefcc578906c42', 'USED', '2026-11-21 09:29:37', '2026-11-21 09:54:22', '2026-11-28 09:29:37', NULL, '295492f6-3631-4ed9-b9bf-198aeade0cbb');
INSERT INTO `refresh_tokens` VALUES ('56f0955f-0822-4265-b75f-1ebbdcdf6011', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '56429f86-85e3-4aa7-983a-8f6e09f8aced', '7c63973a-96d8-4e0e-beab-5c00b96964f1', '9036cbcd0eee30208156ac260c2ec766c2acdad570942243bbb5298c5960b7eb', 'REVOKED', '2026-12-02 01:12:25', NULL, '2026-12-09 01:12:25', '2026-12-02 01:13:20', NULL);
INSERT INTO `refresh_tokens` VALUES ('5791203c-692e-4cb3-8644-06b6789c0932', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '03adca22-59a1-4651-8768-e79f659fc1ea', '7aa4d358-d9df-493a-baa6-3a8a1d0d5287', '6083bf16a6cc989593e2fcc1511ca8993e2d752916459e4d125f45778f16f169', 'REVOKED', '2026-12-01 23:47:29', NULL, '2026-12-08 23:47:29', '2026-12-02 01:10:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('584afd0a-b66f-40e4-8f0a-d3e3c02f1644', '1540e71d-4390-450e-885c-71921b6b9f3b', '962c26fe-a1d0-4ac2-89b8-5ae7a187808b', 'd7758cdb-d948-47ed-b913-12bcf9782028', '90940dc3a5cc9fc4c3583851546b68dfb206b5f1992bcbeb970589d227d29185', 'USED', '2026-12-04 02:34:11', '2026-12-04 03:44:43', '2026-12-11 02:34:11', NULL, 'eb8a738b-906b-4415-859b-79497789df87');
INSERT INTO `refresh_tokens` VALUES ('58856ef0-1d24-48dd-a830-6d2fa92e0beb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cca5526c-c86b-4716-8e7a-e592d7d429bd', '9ae98191-9be1-4ff8-b762-b43a845e4bf2', '7653c2e9af2e3ac603f7638a0748bb3e9368f15dcd4f27cf9c9bf230de2738de', 'REVOKED', '2026-11-24 08:07:07', NULL, '2026-12-01 08:07:07', '2026-11-28 18:42:36', NULL);
INSERT INTO `refresh_tokens` VALUES ('58bfd886-7396-4842-ade5-92b9e5a91fd0', '1540e71d-4390-450e-885c-71921b6b9f3b', '4a7c345c-517e-47c7-a784-ec61c4e6a6f4', '362ceab4-1185-4224-86ff-a953539f2e63', '3782f41b81b96c4394764be089518bcc8607b403d649e924854daf6a9dcbbb6b', 'ACTIVE', '2026-11-24 03:40:35', NULL, '2026-12-01 03:40:35', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('590f76b9-7b71-4558-b3cb-6c1a36445367', '1540e71d-4390-450e-885c-71921b6b9f3b', 'aa2518fc-5346-4158-8238-e2f9d89335a2', '010ed59a-3e69-43cd-ad83-56db1cb08415', '7b07dd198ee8de0fceec25057f6c185421e61594d04532c7873b638828775902', 'ACTIVE', '2026-12-06 19:16:47', NULL, '2026-12-13 19:16:47', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('59b076c9-fbc1-4b04-94ec-30b0adadfc4a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '12d8bcd1-67da-496f-bc0f-75ef16c54036', 'ca1006f2-9864-4dc5-ab28-861265778a46', '4fd1b133de361e20fa1251d7c8dfdc345162ae792b91a2694037f07d0d22389d', 'REVOKED', '2026-12-04 01:13:36', NULL, '2026-12-11 01:13:36', '2026-12-04 01:14:08', NULL);
INSERT INTO `refresh_tokens` VALUES ('5a57ac11-c261-4cec-91f7-b429943ee371', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c51bc938-3398-4e87-924b-588bea3e50e4', '9bf5851a-768b-48bf-9347-cdf936bfa6b9', '07c5b51e4863bfdbe5cf563e3e8a21bbf443c0214b38689b482d702e67b7e441', 'REVOKED', '2026-12-09 22:39:55', NULL, '2026-12-16 22:39:55', '2026-12-09 22:39:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('5a772a2e-35a1-4dac-88ad-fd76ed46b338', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'e54113cfa8f14054fa85325e9875d559771b61d302ec834ecc68e2a9fa126692', 'USED', '2026-12-12 09:56:51', '2026-12-12 10:26:54', '2026-12-19 09:56:51', NULL, '03b60062-112e-41b4-9a6b-60a5b0794b14');
INSERT INTO `refresh_tokens` VALUES ('5ac12219-db5f-4668-ae57-47107c2a4b5e', '1540e71d-4390-450e-885c-71921b6b9f3b', '558c29dc-88e0-4d6c-97c9-5330eb8983c9', '655fdb21-260b-4369-96a6-40d333d42a61', 'a96e088dd05aef2b62930dc117ed67d0554857b41d9da01e248000583e7aa23e', 'USED', '2026-12-09 05:44:17', '2026-12-09 06:03:48', '2026-12-16 05:44:17', NULL, '80b95203-00f5-4e51-9a87-4f3bcf6f31ef');
INSERT INTO `refresh_tokens` VALUES ('5b9da0b5-777a-4e8b-bcad-fb4aea42c45b', '1540e71d-4390-450e-885c-71921b6b9f3b', '482b4696-a8dc-46de-b8b8-c411f3f60498', '84af4f5f-c607-43fd-b40c-774b5c075c43', '52c7c269abe03c181cbe451245dfd6da0766021c129da1c0d8c1621cfd37b4b4', 'USED', '2026-12-09 22:04:18', '2026-12-09 22:20:04', '2026-12-16 22:04:18', NULL, '95d9f083-af2b-41be-816b-cceae89dc0b2');
INSERT INTO `refresh_tokens` VALUES ('5d23efcc-7dac-4f79-b4b3-243a1a859e5a', '1540e71d-4390-450e-885c-71921b6b9f3b', '30081a23-8681-4e71-97ab-ce5eacd31aa9', '8456097d-b6b5-42ff-87ca-01c1e8c8d446', '73fca11aa94baf58843de50df5d276568be64970ac8e1108ce7386d3da157767', 'REVOKED', '2026-12-04 01:18:53', NULL, '2026-12-11 01:18:53', '2026-12-04 01:20:59', NULL);
INSERT INTO `refresh_tokens` VALUES ('5e751293-0b36-404c-ae8a-c7b490f2183e', '1540e71d-4390-450e-885c-71921b6b9f3b', '7ab8bdc1-ab43-4c40-a255-aa40c4378a9d', '2daa2adc-26c4-4980-96f9-5834d853b10a', 'dae290626ae7569e3d46594fdae22e68a7c68c8bfb16081a767eb6f62611b90a', 'USED', '2026-12-01 13:42:39', '2026-12-01 15:04:56', '2026-12-08 13:42:39', NULL, '5e95cb62-2f44-47f7-8f46-bb9c7e088458');
INSERT INTO `refresh_tokens` VALUES ('5e95cb62-2f44-47f7-8f46-bb9c7e088458', '1540e71d-4390-450e-885c-71921b6b9f3b', '7ab8bdc1-ab43-4c40-a255-aa40c4378a9d', '2daa2adc-26c4-4980-96f9-5834d853b10a', '0f180301e0e586e7c337c5c45a91b3c6eb4ca3650e7d54364397deb2f4811a7d', 'REVOKED', '2026-12-01 15:04:56', NULL, '2026-12-08 15:04:56', '2026-12-01 15:04:57', NULL);
INSERT INTO `refresh_tokens` VALUES ('5eb560e8-5b66-47de-b66f-3233284c46a2', '1540e71d-4390-450e-885c-71921b6b9f3b', '5feca370-371d-4a36-bb24-07beafe633c8', '0b314892-45b1-4997-b3c3-a5bb4aa0f067', '9d20ba71087012bf8e7b70bee994bc085de60939ef7600dbd5164e61296e7db7', 'REVOKED', '2026-11-23 16:45:39', NULL, '2026-11-30 16:45:39', '2026-11-23 16:45:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('5fa3fcac-1704-436d-b9ae-c14bb26c4dc8', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '10bf2aa5054953bfa86724062970cf2c9aa1314d7dd4e376c7f15bfa14c273f9', 'USED', '2026-12-12 15:35:01', '2026-12-12 16:05:04', '2026-12-19 15:35:01', NULL, '4ca55b72-44a8-4a9b-8399-ec241b766a0c');
INSERT INTO `refresh_tokens` VALUES ('60809df6-472e-4a1d-99ca-e6886d16381b', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'b0df9c73-94da-47ea-9f06-570a42071485', '7e7b469c-c65e-4c22-a154-28fe5261c4ff', 'ac2aac4bf13b7323130bf5d3c2a6f56648917044497c24c95489e3045128a7a3', 'REVOKED', '2026-11-16 09:13:34', NULL, '2026-11-23 09:13:34', '2026-11-23 10:41:30', NULL);
INSERT INTO `refresh_tokens` VALUES ('60839773-560c-415c-951c-3b178028a2f7', '1540e71d-4390-450e-885c-71921b6b9f3b', '9e1039a8-d7b9-42e7-9491-48751277cff1', 'fb715dd8-6a84-4a66-86b6-ccfa55b28518', 'fb8654faa1f9a03e01a7e883ea4670646e72945ecaae7bbca117a0f67c5eb33a', 'REVOKED', '2026-12-09 01:08:10', NULL, '2026-12-16 01:08:10', '2026-12-09 01:08:10', NULL);
INSERT INTO `refresh_tokens` VALUES ('618ded74-e98d-4eb8-8e8a-ca60f5fc0d77', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '3db4fdc0-f20a-4cf7-be03-5204dabcf74c', '5bbb7a2b-2d05-46db-835a-b54d582fe224', 'ca8e434782b5c9dc3f2f1bf65f5cca842eaaed327226e5f9627f17d7ffe1aa3b', 'REVOKED', '2026-11-30 13:34:22', NULL, '2026-12-07 13:34:22', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('634425c8-f629-4a7e-a3e0-7cbb227419d6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'adf84e81-b73d-48e2-8c6f-00c45b05a21e', '44b3ee90-1dac-4430-b135-2175620447e4', 'c90f70d38eadc4e85de0ec8838bf36442837a6e0ab6d54b8ff47d19cc1d6d653', 'REVOKED', '2026-12-02 08:43:38', NULL, '2026-12-09 08:43:38', '2026-12-02 08:45:45', NULL);
INSERT INTO `refresh_tokens` VALUES ('63c13f48-ec3d-438f-be19-040ff61e974c', '1540e71d-4390-450e-885c-71921b6b9f3b', '6551fb9e-b245-4eec-a0d5-0e620da2ba88', 'b9393922-058c-4107-aeab-c0c69823827c', 'cc9b92e9e3b23a157b90af3010db7d45afcb05f79764e1187bcc5ecd46168909', 'ACTIVE', '2026-11-20 20:39:11', NULL, '2026-11-27 20:39:11', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('644cf04d-ac74-4f3c-8919-441c26cfbc91', '1540e71d-4390-450e-885c-71921b6b9f3b', '2df2e9fc-bcb2-452f-92b5-11dc915c0ae3', '7eca285e-1596-465e-a878-cc1a4c91bafb', '5b8a61de52b7017ae995584fe4c7e470cfadf8bb30dc4b5d9ac988b0b35908be', 'REVOKED', '2026-11-23 04:33:01', NULL, '2026-11-30 04:33:01', '2026-11-23 04:33:01', NULL);
INSERT INTO `refresh_tokens` VALUES ('6585e57f-d805-44d9-97e2-48d64b4f484d', '1540e71d-4390-450e-885c-71921b6b9f3b', '9046a6e7-3d04-4de0-aab5-f23c41d9bb3c', '5a83a931-608b-4ff3-ae1f-32e008bbefb0', '03fb39ddc4b242e4f926eafc071b73d3c2ad3a8cb15242f35a7bfb8678a52a25', 'USED', '2026-12-04 00:47:20', '2026-12-04 01:12:54', '2026-12-11 00:47:20', NULL, '423e4618-8251-41d6-80e2-410cadcab34f');
INSERT INTO `refresh_tokens` VALUES ('683f4e7c-4ff0-43a6-b769-a542bdad7db0', '1540e71d-4390-450e-885c-71921b6b9f3b', '303dfead-8994-469f-a04e-8e2bb0df8967', 'baf710fc-6a06-49a2-b4d1-fb1a0935e0ea', '8d89fcda7b59d58da622c8ffd83379b8a0f26c7ea29f55e8cf0bf2ba4c65596c', 'REVOKED', '2026-12-06 13:47:56', NULL, '2026-12-13 13:47:56', '2026-12-06 13:47:56', NULL);
INSERT INTO `refresh_tokens` VALUES ('685d5589-0f19-4766-9c66-085583164e6e', '1540e71d-4390-450e-885c-71921b6b9f3b', '8bdca307-aa4a-46b4-9ea5-566a2e3dc57f', 'a5c8f4b7-e0bb-4b30-aee8-6f85dd0e961a', '5ffae77507b0c13cc6768f7177f713c94c462eb604037bf42c249e25a6f81748', 'REVOKED', '2026-12-01 23:17:45', NULL, '2026-12-08 23:17:45', '2026-12-01 23:25:09', NULL);
INSERT INTO `refresh_tokens` VALUES ('687e2da8-ac1c-4a32-9f6a-b08273b85b68', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '4dbeed5614e6cb0ae2f5c1fa3353f7ea8ad623dc5f59305848b9301470c32d21', 'USED', '2026-12-12 11:32:17', '2026-12-12 12:02:20', '2026-12-19 11:32:17', NULL, '70573fe9-d6a1-4344-b8f4-55c317b1cc61');
INSERT INTO `refresh_tokens` VALUES ('69ae3926-18c2-4549-8c51-fbf2fa4a98f0', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', 'a1950baa2016751c273d0de231a6ee51fda459a8804ab087fd041fc5a510e647', 'USED', '2026-12-12 13:05:33', '2026-12-12 15:35:01', '2026-12-19 13:05:33', NULL, '5fa3fcac-1704-436d-b9ae-c14bb26c4dc8');
INSERT INTO `refresh_tokens` VALUES ('69db1125-749d-4b0f-8d1c-3c2cf724fee1', '1540e71d-4390-450e-885c-71921b6b9f3b', '4642185e-25ba-488d-a007-4a0094d0f5e7', 'f429998e-8e85-43e8-aefb-7c6ca0057d74', '811fe4c06e6ba2dc8ade82cb5ea5550215de04f3189eba0f92ccd5ce6067c339', 'REVOKED', '2026-12-01 17:54:19', NULL, '2026-12-08 17:54:19', '2026-12-01 23:00:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('69fd7f3e-dea2-40cd-b208-931383bce25b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'eeabe087-f728-42ac-9098-cd513446e300', '3dc3f143-974a-464f-91ba-89d5d5997bef', '104c593a60980aee6c31657ea077e5672d36628cc220edc93dde5196f05627d6', 'ACTIVE', '2026-11-23 06:44:14', NULL, '2026-11-30 06:44:14', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('6bc53322-9875-4c25-b477-50514e48171a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e701c721-2904-4f87-9444-dca2b310c42c', '68269f86-ed5b-4667-b5a4-ed3fb8998be9', '14ba2f0dd876e27bc98ff9c580c6553746caf0056f323bd51716f71519314952', 'USED', '2026-11-23 08:39:25', '2026-11-23 08:54:28', '2026-11-30 08:39:25', NULL, 'a3fb4d2a-fcc8-432a-9506-7a70c14dc58c');
INSERT INTO `refresh_tokens` VALUES ('6c53a36f-4eda-4ea0-b7c1-4d22e392d15d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b485df1d-e3e2-4bc6-bd4c-dd067a42a226', 'd96451f5-4bbd-42b9-b40d-21c59d40fdb0', 'c18abe39af9848502e2adb246c61da6f148c039fe75130b4a275d9348ef6bf82', 'REVOKED', '2026-12-09 03:18:02', NULL, '2026-12-16 03:18:02', '2026-12-09 03:37:21', NULL);
INSERT INTO `refresh_tokens` VALUES ('6c83712b-91f5-4fde-a0d6-6637eb791d5f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0b8a778a-bc65-4309-a7d1-39e9334a175a', '0d6c520f-3366-4dc7-9a01-eb8cf8e8a9f0', 'abbfb78c781719a1cd82cc55a817e6008b10e151278ac66897d9d34652c89012', 'REVOKED', '2026-12-09 04:35:35', NULL, '2026-12-16 04:35:35', '2026-12-09 21:48:56', NULL);
INSERT INTO `refresh_tokens` VALUES ('6cd58bba-ffef-4422-88cc-11d78005e58e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0dbd169d-afea-4205-ad3f-b923afc61440', 'f52f369b-1bc7-4d58-9edb-31ad65d526ff', '8eee75b1864a68719e18a36b69de23dae6b71a95768ac377702eb99b7128410e', 'REVOKED', '2026-12-04 01:18:41', NULL, '2026-12-11 01:18:41', '2026-12-04 01:18:45', NULL);
INSERT INTO `refresh_tokens` VALUES ('6d326d90-fc46-4dc8-abff-c8965766cd45', '1540e71d-4390-450e-885c-71921b6b9f3b', '921a2ab6-5c33-490d-9023-87801c8f0bda', 'f0a1e105-fca9-4e39-80b9-e81da12b95d7', 'a4171b1f3dd1b571c4e85f2136ab7586fbb6606276b22ba50b470783b4f664c2', 'USED', '2026-11-23 03:57:07', '2026-11-23 04:17:17', '2026-11-30 03:57:07', NULL, '84929694-dbfd-4aab-85db-77480125c407');
INSERT INTO `refresh_tokens` VALUES ('6dc02bcc-9ebe-4539-a942-bf83e68d716f', '1540e71d-4390-450e-885c-71921b6b9f3b', '31f1947d-88fb-4e64-a807-0fbb3794f811', 'a2ca82cc-7170-433b-aaf7-93b731082b72', '9335e8b35d925ba403480c7cdc60d192a35a0655cbc01a7f06e4c5386a09ec9e', 'ACTIVE', '2026-12-06 18:53:04', NULL, '2026-12-13 18:53:04', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('6de58d4b-6aef-4ca3-b010-fd5ffcc5429f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e3331021-4571-4d63-ac98-966a7111e605', '2968d58f-d7ef-46a0-8d00-602ee37a1d8e', '456ac57575ad6a5da05523442025e306631416979413429e02c1f8c3134ff4db', 'ACTIVE', '2026-11-19 17:28:07', NULL, '2026-11-26 17:28:07', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('6f19d1e1-906a-45a5-a568-794bc2aa617b', '1540e71d-4390-450e-885c-71921b6b9f3b', '330018d0-0210-4e05-9d31-23bc96fec1d9', '5ff45754-6e2a-426e-a07c-9c69f4641022', '250b2fa57b30c2a15b859d513bb136fcb7b21e2aacd376aee2140dd0946ef702', 'REVOKED', '2026-12-09 04:20:24', NULL, '2026-12-16 04:20:24', '2026-12-09 04:20:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('7046034d-f26b-4b60-8078-6597354f3b69', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'f8a3fe1a4d3b2a5c21b4e988fb4c048c42bc6c5b8dc5851bec83ea1f20df0c15', 'USED', '2026-12-12 09:56:50', '2026-12-12 09:56:51', '2026-12-19 09:56:50', NULL, '5a772a2e-35a1-4dac-88ad-fd76ed46b338');
INSERT INTO `refresh_tokens` VALUES ('70573fe9-d6a1-4344-b8f4-55c317b1cc61', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'b374efe55cc2bbe43b18a9b2c1245d496473347c67f8ab86edd8bbcaee116c46', 'USED', '2026-12-12 12:02:20', '2026-12-12 12:32:22', '2026-12-19 12:02:20', NULL, '0e80bdb0-32bd-4527-8e6f-14af37454bb4');
INSERT INTO `refresh_tokens` VALUES ('7114ede7-8160-4321-aa72-c945627ad639', '39411a71-7a66-4f03-9263-9db7245eb1d9', 'f7c9d787-1a53-4fa9-8cde-c6f195a23f5d', '6a6f4449-514e-4a5e-a3b4-f2cdc4cea68a', 'd41ca921241418201b8b43a4f0471dc38aabd595491a10069b64e52845d9bb14', 'USED', '2026-12-12 01:14:57', '2026-12-12 01:51:49', '2026-12-19 01:14:57', NULL, '2dfa80fa-09a4-4632-9279-bde954f83dee');
INSERT INTO `refresh_tokens` VALUES ('73e98e32-1478-415f-8708-c4a9cc79ab05', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '6ca47fe4-f6ea-4c0f-8818-0898329963f6', '82af55de-1a62-46d2-9f70-61db44ce83cd', 'f2056c5521f7a1d73c64f410fb7dbe76a5969943f575aa3d3479801ff22b6061', 'REVOKED', '2026-12-10 03:54:35', NULL, '2026-12-17 03:54:35', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('74a5fb3b-9f7e-4930-84eb-7589b7e85967', '1540e71d-4390-450e-885c-71921b6b9f3b', '68010df2-7f28-4416-8f16-e267e97df4a9', '0c19d7d5-824d-404c-a9ed-3dd66a3ea73d', '0bd2c62847e4da2ac403aa66a7c9df0ac95bdd26c624d2f9bd694dee5342d7f7', 'REVOKED', '2026-12-09 04:57:20', NULL, '2026-12-16 04:57:20', '2026-12-09 05:44:09', NULL);
INSERT INTO `refresh_tokens` VALUES ('74d6a293-6884-47ed-8a00-d6505d9f9497', '1540e71d-4390-450e-885c-71921b6b9f3b', '18b8bdd7-3b0d-4c58-b566-fe08eed7f0b8', 'b94c9d13-0dd3-46aa-95be-f32ad2de0d42', '2969d64ce6d5c32fcb9270d3b7699ebcd85200bb8cc3d550235769e2a62dd1a8', 'USED', '2026-11-22 11:31:59', '2026-11-22 11:32:12', '2026-11-29 11:31:59', NULL, 'd87c27e7-2c17-4c6f-a239-bf7aa02f345f');
INSERT INTO `refresh_tokens` VALUES ('75653753-cdff-48b5-b7f2-8ec127ec2885', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '3dc71a02-a546-4bdc-b100-99216c31de07', '02966767-7190-414a-bb3f-19ed23019e2b', 'fd4a00bbeec5a5c253d11daf9c0065754dd27e92c16be28ef35e3ee43558c043', 'REVOKED', '2026-12-04 02:36:09', NULL, '2026-12-11 02:36:09', '2026-12-04 03:45:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('758b3da3-1e29-4886-9eac-263b8553c68f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e8ccffe6-79a2-4abe-b1ad-d59962099d74', '962f5c15-a2f8-4455-90c5-10f34e55ba9d', '1c46772f9b99baab8c6a422fd2aa62b95a1167b7ee1403e565470d78a72c7186', 'REVOKED', '2026-12-06 15:05:35', NULL, '2026-12-13 15:05:35', '2026-12-06 15:05:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('75bc3168-a286-4081-ba8d-b162b9084772', '1540e71d-4390-450e-885c-71921b6b9f3b', '5b484a28-c440-419a-8ab4-58025f0a6880', '7e164643-56b3-4597-987a-49afea8e9eaa', '92d5b59cec813bf933e878eadaad21286a2d277802e92fb56ec85b8988517d13', 'ACTIVE', '2026-11-20 18:28:42', NULL, '2026-11-27 18:28:42', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('75dca924-cfcb-4604-ab25-9eff9965360f', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '4721f0e0df4100f622a7e999fb0b6c8547010f5a49d3cc9448086948fc5261ee', 'USED', '2026-12-12 09:55:22', '2026-12-12 10:32:11', '2026-12-19 09:55:22', NULL, 'f18ddd48-32be-4ace-84f0-df93466f11ee');
INSERT INTO `refresh_tokens` VALUES ('766a7e0f-3857-4e88-abe8-02ddad9f3717', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '7ff76a27-2efd-4dfe-af46-836eeb38cab9', '04945bb3-dcc7-403a-9e68-a3fb7a6a071d', 'ad51cff41d78cb7fe7a740de24e36aa3a1dc8f95065e9d319507ba9bafc66e59', 'REVOKED', '2026-12-12 05:04:57', NULL, '2026-12-19 05:04:57', '2026-12-12 05:04:59', NULL);
INSERT INTO `refresh_tokens` VALUES ('76af2a26-530b-4c52-afbe-698082d88267', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'f31bbbe7-9c3a-4ecb-ab03-caa7fa1c24e7', '430c5450-563e-4dc6-b7c0-9404f79554b9', 'f92f2d01137b5004b984a0a1d22c952296bda8cee6a959be730fbabcc0225ec1', 'REVOKED', '2026-12-01 10:57:24', NULL, '2026-12-08 10:57:24', '2026-12-01 11:42:47', NULL);
INSERT INTO `refresh_tokens` VALUES ('78e30ac9-34e9-4522-8d1b-2a205544358d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'bbc74c58-c3ce-4ef9-8ab6-8e5d7ab63348', 'e80ae436-90de-4e24-845e-90d4ba75a460', '55e5a3a372413fcf45b31325ff01a1f94c3f77fba784ac9adcafa51c4b9ce889', 'USED', '2026-12-09 23:29:44', '2026-12-10 00:20:08', '2026-12-16 23:29:44', NULL, '96fd2cbc-14c8-491b-a564-ff9c2096a8e1');
INSERT INTO `refresh_tokens` VALUES ('791e1ccd-3c9d-436a-8101-b21aefa6f098', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1bc30822-b3fd-4e51-884f-3c9d687e17ba', 'e3446bd4-e193-4bc0-99d1-80d2a1471198', '949e14179600e92ff29a9c47257f0128cf7887f02bd6668d40a6a2d9b39bcafa', 'USED', '2026-12-10 04:04:15', '2026-12-12 00:32:19', '2026-12-17 04:04:15', NULL, 'b39c74fe-d6a3-4b05-a5d2-c029a1191990');
INSERT INTO `refresh_tokens` VALUES ('795ab7f9-7806-4288-941e-6eb3e1a2484a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9263bde9-8eb4-4e25-80b1-12fe9c87b768', '2cb60be9-82dc-4a20-b4ea-f6456e6f26bf', 'e0004cfcb0581ab502751effd1bbb0c030990287d7b156702ec660508931f2bd', 'REVOKED', '2026-12-06 13:48:04', NULL, '2026-12-13 13:48:04', '2026-12-06 14:06:18', NULL);
INSERT INTO `refresh_tokens` VALUES ('7dcb72f0-631b-4566-ab77-086a4cc48986', '1540e71d-4390-450e-885c-71921b6b9f3b', '9df83158-0d46-40e0-af5c-7179a200300e', 'd2c7a7d6-5e51-4d0c-83d8-3af63459c2bd', '15d42471123cdd0961c7ffc17807f420e20077bc63b80581918633f876be89ed', 'USED', '2026-11-22 10:13:26', '2026-11-22 10:13:38', '2026-11-29 10:13:26', NULL, '34f5e1e5-f06e-4f6d-914f-1c476b4f641f');
INSERT INTO `refresh_tokens` VALUES ('7e569448-361f-4acf-ae67-64f077edc98a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ec0cf397-51a3-4d97-807f-d5a1ddd90d99', 'fed3ee39-cea6-47e3-82d1-4cb4b5b376f8', '8d04ec540e3118231a25c507f763960d5abd576f43f4ba8d964c7cca184571b5', 'ACTIVE', '2026-12-04 01:21:06', NULL, '2026-12-11 01:21:06', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('7ec36732-a62f-40a7-a2fb-cb8d27b23764', '1540e71d-4390-450e-885c-71921b6b9f3b', '704b4784-a67d-474e-ae69-550d8a8e387d', 'f09c3c76-579c-4117-acd8-73021803a392', 'feb659ad6a3c0b392e377b86bb186d227c3a11ac58a683b4b8b735fdc89c61bf', 'REVOKED', '2026-11-20 20:33:16', NULL, '2026-11-27 20:33:16', '2026-11-20 20:33:17', NULL);
INSERT INTO `refresh_tokens` VALUES ('7f9639c6-c1e2-453f-bbe0-7218b95fa029', '1540e71d-4390-450e-885c-71921b6b9f3b', '1f8d89a5-4243-489c-9e09-248c7e6d79bc', '0903f55a-25b4-40c4-8083-b43c418cc250', 'f770ee1c627ac2585a9cb08ecf7fc6f84e7ead2323ca72eb4d5ce6321a4d0a58', 'USED', '2026-12-09 22:40:03', '2026-12-09 22:55:19', '2026-12-16 22:40:03', NULL, '4569505a-b8fb-4faa-9d46-31c7a9def62c');
INSERT INTO `refresh_tokens` VALUES ('80514403-3ce9-45e2-b7c4-1b3f34e69455', '1540e71d-4390-450e-885c-71921b6b9f3b', '31371e91-634c-4bbc-b236-a37b7b7e0d3e', '3ffebfc5-d6e4-4aaf-8a4c-e7cb0816ae62', 'cf526157c8a156e7d24675a26faa72e55d914d0b147ebe1adc14ae711e8b0e1d', 'REVOKED', '2026-12-09 06:35:24', NULL, '2026-12-16 06:35:24', '2026-12-09 06:35:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('80a09913-9d81-439c-9773-30a8e1b961bd', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', 'ca9e67b3-842d-4cd7-8d5f-5f23a0c1ce68', '2fe5cf91-f2d7-4502-8da8-fb8654718f79', 'ea354fe21855013821dcc6f5a4d01a1f74ebfc6d4b80d8cfcd2e09bc13c92880', 'REVOKED', '2026-12-12 00:55:45', NULL, '2026-12-19 00:55:45', '2026-12-12 00:55:49', NULL);
INSERT INTO `refresh_tokens` VALUES ('80b95203-00f5-4e51-9a87-4f3bcf6f31ef', '1540e71d-4390-450e-885c-71921b6b9f3b', '558c29dc-88e0-4d6c-97c9-5330eb8983c9', '655fdb21-260b-4369-96a6-40d333d42a61', 'b324254dfea2997c3438e6403829009710ab518ab8abb558dae46108b28f8339', 'REVOKED', '2026-12-09 06:03:48', NULL, '2026-12-16 06:03:48', '2026-12-09 06:03:48', NULL);
INSERT INTO `refresh_tokens` VALUES ('80d70a1f-2614-4a41-bb33-035a175767eb', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd59582d7-4962-472a-af91-be5149c2aba6', 'a0333490-45e4-4e16-b5c4-ed7f14fa6d7f', '87fdcb6be433021f0cd616645a8c2e478c75a4a656f6dfdffd1c7b13ca0811b7', 'ACTIVE', '2026-11-24 07:43:29', NULL, '2026-12-01 07:43:29', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('81288757-9b9a-49a3-95d4-655c47cff5bb', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '559d98fdc90726bb961bffc15fd0363cb9b31a5a390d1f669b24f373d91052ef', 'USED', '2026-11-21 08:47:10', '2026-11-21 09:29:37', '2026-11-28 08:47:10', NULL, '55ecf23b-7052-44fa-84ae-f879155e8c35');
INSERT INTO `refresh_tokens` VALUES ('82ba7c9e-07c0-4f03-9653-d8fee89baf4b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'dca41721-29bb-41ad-986c-ef6285d28bcd', 'a0b91e49-90a5-4a7f-913c-168cf50e6b18', 'fc2587db016e297e03eebba7583fc083b4ea08065b2eb661170b128ddc93cd36', 'ACTIVE', '2026-12-04 02:17:35', NULL, '2026-12-11 02:17:35', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('83e02562-84c9-4422-8fd9-2cc2cf92055a', '1540e71d-4390-450e-885c-71921b6b9f3b', '27b00024-10e7-4059-812d-68dc401b7235', 'df63177c-a2ed-4f32-ac56-8f9e448cc3ca', 'f7a075429d6c1161adee9fce6e6ad28de233ae291df51d6bf4ac17f6eaf470a2', 'USED', '2026-12-09 21:49:06', '2026-12-09 22:04:09', '2026-12-16 21:49:06', NULL, '107aa2b2-edd7-4716-950f-eb7ee23a9224');
INSERT INTO `refresh_tokens` VALUES ('83ffb88f-bfc3-450c-879b-19ab0abe9a2d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'bf2f4aba-19eb-4f7f-9194-8e6656daf1b9', '29ae8db7-0f10-4eee-a9bf-ad0f19818431', '39b1da209c1eab21dbb9adb998709648ec28f3a188e842b8291a63124d1e8525', 'ACTIVE', '2026-11-17 14:27:15', NULL, '2026-11-24 14:27:15', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('84929694-dbfd-4aab-85db-77480125c407', '1540e71d-4390-450e-885c-71921b6b9f3b', '921a2ab6-5c33-490d-9023-87801c8f0bda', 'f0a1e105-fca9-4e39-80b9-e81da12b95d7', '6c2c490822a5587b1ebd96bd1806ac892b88e49285715c422e36af779b4ff78e', 'REVOKED', '2026-11-23 04:17:17', NULL, '2026-11-30 04:17:17', '2026-11-23 04:17:17', NULL);
INSERT INTO `refresh_tokens` VALUES ('8521c31f-35d1-499a-93e1-4a5cdb8adb5e', '1540e71d-4390-450e-885c-71921b6b9f3b', '06d0ae44-f664-4eeb-bc0d-ede1bdce7070', '07c2683d-6d26-4ad8-9e5f-81bc20bb4dc3', 'd9b7e365547989218b3d43b35105698698aae8082d41028ecf7591bb1f71da71', 'USED', '2026-11-23 17:57:28', '2026-11-23 18:13:55', '2026-11-30 17:57:28', NULL, '01bc7555-c36d-4528-a1f7-4bd24627f1dd');
INSERT INTO `refresh_tokens` VALUES ('85b9dc69-9054-4035-9792-cbfbd4975881', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '1942d8c140ce9e722f75d3bb20c624dc9cb1e76cd4dcc1ee2693da4755d61b33', 'ACTIVE', '2026-12-13 03:16:41', NULL, '2026-12-20 03:16:41', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('865743e5-f1cf-4776-ab44-231ffee11a4c', '1540e71d-4390-450e-885c-71921b6b9f3b', '185a00c9-80b4-432c-80b4-60442b8cc35a', '48c2bed0-8611-4d0c-89e3-2c399a6af157', '088624abf847c13c9b58c6a7f06fcdbd36e26fd96d5a1235ad27bfda92dd2f48', 'ACTIVE', '2026-11-16 17:53:52', NULL, '2026-11-23 17:53:52', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('872ee4ca-769a-43e4-b77e-2c48f04f1dc5', '1540e71d-4390-450e-885c-71921b6b9f3b', '0d3fc397-1a98-4977-80b3-da1ac9c86f25', 'ba1e82b1-4e0a-4148-9e1f-5df43a402c51', 'eaaf56ff6ed93123708f26d7105a1abcf83593ea0c9061d3aae6d57736f17de3', 'REVOKED', '2026-11-22 19:13:28', NULL, '2026-11-29 19:13:28', '2026-11-22 19:13:28', NULL);
INSERT INTO `refresh_tokens` VALUES ('881861e2-7c9a-40b4-b83c-7f8332c76b8b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cf7e9577-2b46-4254-88c5-09a791ce22fc', '7d464779-fcac-464b-a96b-b95314c12931', 'b85910b39aa8942d7cce65d28ed7169d757eaa3d5d7e5f8bccaa573c7ecf92c5', 'REVOKED', '2026-12-04 03:45:46', NULL, '2026-12-11 03:45:46', '2026-12-06 12:52:03', NULL);
INSERT INTO `refresh_tokens` VALUES ('88234309-5f73-4630-95ac-264b7d126457', '1540e71d-4390-450e-885c-71921b6b9f3b', '867e9919-35c3-4f30-9766-9d15859d4d11', '3f17c14b-9a34-462d-a9de-50352a7e7b04', 'a7e645ecd6d250fdc3a46aa6d3e52826086a82328b4df4e1d775a939680b540e', 'REVOKED', '2026-12-09 02:26:52', NULL, '2026-12-16 02:26:52', '2026-12-09 02:26:53', NULL);
INSERT INTO `refresh_tokens` VALUES ('8825d53f-9313-4040-9475-a411d95190c8', '25b5b383-b077-46af-bf9b-e4bd17258d31', '11d94468-c73a-48a4-b727-1d7e6fd1dd58', 'f9075a2f-2a07-4b9c-8f24-4ac4da0e5965', '57dbf13119c6c03aaf07d9856688ae891294818efa1ea3121467bcf02c2dbd48', 'USED', '2026-12-12 05:36:25', '2026-12-12 09:54:56', '2026-12-19 05:36:25', NULL, '14ecb452-6188-4ff2-be43-55645447296c');
INSERT INTO `refresh_tokens` VALUES ('8857ebf6-f2b2-47c2-a7dc-f684b6a51a99', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e54b4661-c76c-4687-9584-76e57c60da52', 'f0aa9a53-3539-47cb-b7f2-2e18606ac36a', '05062b36883a01987e6f713814a39422b16fa143b55dc3b921d46b113f905002', 'REVOKED', '2026-11-24 06:55:53', NULL, '2026-12-01 06:55:53', '2026-11-24 06:57:10', NULL);
INSERT INTO `refresh_tokens` VALUES ('8ad7e570-48cf-40bf-b503-87bb8f90e067', '1540e71d-4390-450e-885c-71921b6b9f3b', '2dc37eca-9b50-486b-b9cd-5fdddf93b013', '9e57a740-8321-49a4-8675-e9d97e6a6305', 'd6de9af8d89eaeb8e822bbc4448cda6982d63e488804b768fb84e6d18cb40fce', 'ACTIVE', '2026-11-24 07:14:48', NULL, '2026-12-01 07:14:48', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('8b08bca4-5e65-4705-8126-22addc5d5eae', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2c6eddea-0567-49a1-96b3-fe27a6e1a33d', 'b2ee43ae-e5a3-465f-977f-aa4cb3a2c5ee', 'e547922e4759f530ae743fdd8122498e82526abcfe79f0e6ebc547ba5ea03758', 'REVOKED', '2026-12-07 02:51:59', NULL, '2026-12-14 02:51:59', '2026-12-07 02:52:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('8c6c4530-157e-40ac-8efc-b87c412240ad', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', '6c3feda70b816bf4b9127e87b2ec2d8681ef996bc138a7bf3813522f68d17119', 'USED', '2026-12-12 11:27:00', '2026-12-12 12:33:47', '2026-12-19 11:27:00', NULL, 'fb7ea329-1769-4ad9-a1e4-87ead25a5c07');
INSERT INTO `refresh_tokens` VALUES ('8c93982c-8e32-4b51-a0ad-89d5017f13f6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'db9a6b8d-c254-4ee4-8cf0-ce4b72abc612', 'b41b3358-b267-4336-a56c-be7ef6b2993d', '128602fecc6eca996d824725de34fe28c7cc0dc71cec2962302cabfc51e28e6f', 'USED', '2026-11-23 05:16:21', '2026-11-23 07:11:48', '2026-11-30 05:16:21', NULL, '17e20c46-ece1-40b0-9087-1ca5b79481be');
INSERT INTO `refresh_tokens` VALUES ('8c9fc44d-5165-4fdd-ab49-2738b064407c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '381854c0-af06-4c85-ae3b-bd766ccad41a', 'a96127ef-535d-4378-81aa-317f0be0c65f', '79d71a8f65873475ccd8840f5154874c0e15a6fa6ff8d82b4d4e711d40ac601f', 'REVOKED', '2026-12-01 13:40:44', NULL, '2026-12-08 13:40:44', '2026-12-01 13:42:30', NULL);
INSERT INTO `refresh_tokens` VALUES ('8d432f66-687e-48fc-a8b4-91a7a0e3f2aa', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b2980c45-d6e3-4983-b820-1a7a2f1e2c3d', 'ee7db72b-1042-437a-bd89-e66ae7b72d82', '3e801f3718f78a33b9614c71bd12a9530da47244ed4dc92eb23b900ae959297a', 'ACTIVE', '2026-11-22 20:03:18', NULL, '2026-11-29 20:03:18', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('8e7439d6-355b-4725-8cc0-e69c2f900b9b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'bede9a29-6814-41e9-bd34-9b882cfcfe4b', '2367bc8b-f5df-485a-bbb3-78515e2dad10', '974c014ec6196c8af1d9aaeb1ff4d9254a98175d078a6cddacda5085dd125d7d', 'ACTIVE', '2026-12-04 03:44:53', NULL, '2026-12-11 03:44:53', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('8f7b158b-5dc3-4fbb-86e5-6a6169a6b07d', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '539120e3d8a164be5f6d2b155d3c4b25424146917dfb8b73d03e951c8f530810', 'REVOKED', '2026-11-21 16:41:49', NULL, '2026-11-28 16:41:49', '2026-11-21 16:41:52', NULL);
INSERT INTO `refresh_tokens` VALUES ('90b814fd-d019-4dd1-8211-967165bc08ca', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cfe4f95c-d553-4b1a-be85-f9130bee2635', '1e34cf77-de89-4cc1-8266-7b7caf626c6b', '10a87daf65775d15528b5f6ec8c8f4a168ace373d889c544b132901e458deaf4', 'REVOKED', '2026-11-30 15:40:20', NULL, '2026-12-07 15:40:20', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('9143a389-f2c7-43a7-912c-ce018060e40f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e0119e69-3b83-497f-95ad-c9006812e619', '34f5c087-4c18-44b9-bd3b-5223eaf6e33e', 'c655b15d32b7d98572676012c31560e6566ae709aea2e9d79ba3cb0a17565d9d', 'REVOKED', '2026-12-04 01:24:55', NULL, '2026-12-11 01:24:55', '2026-12-04 01:25:10', NULL);
INSERT INTO `refresh_tokens` VALUES ('915a6a6b-d5d7-4727-bdbf-c737c583ccab', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b24bbe68-c0c3-4105-915f-813200bc9af1', 'cb4ed2d5-7953-4cca-9ce2-497c254e5bab', '2ae8249adebd1a8a2bdeaa1a9697ba3191c4c6a5f4b1cde921325ba634f25466', 'USED', '2026-12-10 02:07:50', '2026-12-10 02:08:54', '2026-12-17 02:07:50', NULL, 'f9842c56-fa87-47ca-81e2-ca97452d58c0');
INSERT INTO `refresh_tokens` VALUES ('91cee2ad-cff1-4d66-84e3-22471cc3110a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2d6a9f66-6f39-450f-acd0-e61036644778', '4f09833e-2e03-4e9a-9c2e-660a38c17678', 'e84c182866bc5ce9a6d930388275d968651a5856edf8f1c8e201981a9faa8b9e', 'REVOKED', '2026-12-06 19:18:48', NULL, '2026-12-13 19:18:48', '2026-12-06 20:05:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('92596eec-25fc-4b37-a745-52d1b4cae46b', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '7ff76a27-2efd-4dfe-af46-836eeb38cab9', '04945bb3-dcc7-403a-9e68-a3fb7a6a071d', 'c09d156cf8add547355f72f178b897c888efd4991641dd54bf568d2c12010fef', 'USED', '2026-12-12 02:48:54', '2026-12-12 05:04:57', '2026-12-19 02:48:54', NULL, '766a7e0f-3857-4e88-abe8-02ddad9f3717');
INSERT INTO `refresh_tokens` VALUES ('9261f319-1c9e-41f5-953c-a58296de5632', '1540e71d-4390-450e-885c-71921b6b9f3b', '430ced87-996a-4dad-a06b-8550a4d3a1af', 'e5ed9068-0627-4244-bdd2-a3d9cc6b4592', 'f1e3187b0295df2833f6cb928ab84c4e90968de12351098214fbbfd300986270', 'REVOKED', '2026-12-10 03:30:39', NULL, '2026-12-17 03:30:39', '2026-12-10 03:54:25', NULL);
INSERT INTO `refresh_tokens` VALUES ('92bb5b4d-1e4d-46a6-b862-eea33e13160f', '1540e71d-4390-450e-885c-71921b6b9f3b', '3ca00090-c0bb-4d73-9eed-cb494ea27f4b', 'fa087ea2-21d2-4548-b063-d378a87d3113', 'abc7cc82876bb577f45263581deef46e5a7387227ab51927f07b780b5b6fc407', 'ACTIVE', '2026-11-23 10:40:32', NULL, '2026-11-30 10:40:32', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('92eaf876-a0ab-46d9-95e8-69ed5125aa95', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', '79ef724d9a3327654696d872e9a6ea80f69cd479c3f045fe68f5f4402b36b975', 'USED', '2026-11-22 08:59:47', '2026-11-22 09:16:54', '2026-11-29 08:59:47', NULL, 'b7238977-cdcf-4a76-86cf-0059657bc52f');
INSERT INTO `refresh_tokens` VALUES ('934566e4-2479-43c4-a053-2fa570ff8d86', '1540e71d-4390-450e-885c-71921b6b9f3b', '0c96dcdf-a0f1-41b5-8d0b-66f0a2946c54', '1f552c81-20d9-4113-b2c0-7a0ca1283940', 'd5942ba85bad37d4c0f24380c9cf94b812d64a9ba1b9f935355e6da3f5f39f09', 'ACTIVE', '2026-12-06 17:17:02', NULL, '2026-12-13 17:17:02', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('9351628e-0606-4369-a188-edf185ffe04b', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'e9cd3d70-bf7d-4d4c-adb0-e5f088f628fa', 'adc2d7b2-aab0-4f73-9f6d-bf5121ae46f5', 'fb5abc1e0252952c7f2b3608fbc7fc3180eb4809e313e8466678a75df617063c', 'REVOKED', '2026-11-24 07:04:29', NULL, '2026-12-01 07:04:29', '2026-11-24 07:04:47', NULL);
INSERT INTO `refresh_tokens` VALUES ('9354e9c9-4b41-4532-869e-69860168f28a', '1540e71d-4390-450e-885c-71921b6b9f3b', '7f8669c5-5c49-41c1-8862-66a54a2e0b27', '6c0aae80-06cb-449d-b426-e311e1b47bc9', 'da52493bb4b8479d9a8becd59b02ab9a22e0d5d0dfd1a249626af66e09acd505', 'REVOKED', '2026-12-09 01:24:26', NULL, '2026-12-16 01:24:26', '2026-12-09 01:24:26', NULL);
INSERT INTO `refresh_tokens` VALUES ('93a15a00-e462-40db-8fb9-a918a1f15814', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c65b59cf-82ba-47a4-8dc4-1dda5be25798', '80d2f2f6-7105-443e-8c87-32e533706e22', 'b616b95c5e4c7720b95f894474a4c465e54ee3cb02ba0353ac352eb22c069f30', 'REVOKED', '2026-12-01 17:51:00', NULL, '2026-12-08 17:51:00', '2026-12-01 17:52:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('93b7635d-fe45-4fbe-9180-5689ce8a1323', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a0bb057d-a602-4238-b591-c96cca51918e', 'c3612744-20f4-408e-9130-3f77b264b386', '7cd133ec965b8002a3d90cf11f50f7878e26330610ced0a6409da22c7ea9cb93', 'REVOKED', '2026-12-04 01:16:45', NULL, '2026-12-11 01:16:45', '2026-12-04 01:18:21', NULL);
INSERT INTO `refresh_tokens` VALUES ('958c93a6-4253-483e-bd02-cca794077031', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '063a417cb6086b50da967b97adbe4290c19e53efcb973b30009842cbcfab0ac5', 'USED', '2026-11-21 08:02:58', '2026-11-21 08:18:16', '2026-11-28 08:02:58', NULL, 'c0b824a2-99e7-4b21-bba4-0a6c72dd92bc');
INSERT INTO `refresh_tokens` VALUES ('95d9f083-af2b-41be-816b-cceae89dc0b2', '1540e71d-4390-450e-885c-71921b6b9f3b', '482b4696-a8dc-46de-b8b8-c411f3f60498', '84af4f5f-c607-43fd-b40c-774b5c075c43', 'cc44994e0f1257c97bcd31ece1a8cf790d6e6b05cc72207acd529b28833cd298', 'REVOKED', '2026-12-09 22:20:04', NULL, '2026-12-16 22:20:04', '2026-12-09 22:20:04', NULL);
INSERT INTO `refresh_tokens` VALUES ('9671a9c0-2344-40d7-b11f-e435e4653233', '1540e71d-4390-450e-885c-71921b6b9f3b', '6fb15eab-fee1-4f16-9c57-50a07031b6c7', '27e010e3-001e-4018-8cc5-d868cc6c43f8', '51dc24ffc8c5b4c3177492fe5afd6cce7bc546a9657d0b9bfb85ecd7995a07b1', 'USED', '2026-11-23 03:41:00', '2026-11-23 03:56:06', '2026-11-30 03:41:00', NULL, '9d690eb9-d3da-46d5-bb17-ee7f717a6c9c');
INSERT INTO `refresh_tokens` VALUES ('96780f5e-bd1b-4f2c-994e-ebd6a9ae1ba8', '1540e71d-4390-450e-885c-71921b6b9f3b', '086e0f5d-f46e-456b-8bca-9d84dd03eac6', '58c3856a-a6e6-458a-8044-fbafac853c6c', '6222cc15fe6366bec41e6f5b6b3bf248cd00ccd7b191bbee228b0f6925b0e809', 'REVOKED', '2026-11-22 10:00:59', '2026-11-22 10:01:24', '2026-11-29 10:00:59', '2026-11-22 10:04:19', 'afbc8d6f-d803-4851-806a-db9f44f2ab7f');
INSERT INTO `refresh_tokens` VALUES ('9684227e-49e3-4fc8-9737-5751c8362344', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e777f1e5-1990-40b8-ae79-5dab26b4d0bc', '9ba89bad-d6d6-46f2-be2f-9e08f92902c7', '05cd1718b3dff7cc76f621cf98d1dca4f7be6141f256df0f49186fdd17a99069', 'ACTIVE', '2026-11-16 17:36:58', NULL, '2026-11-23 17:36:58', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('96fd2cbc-14c8-491b-a564-ff9c2096a8e1', '1540e71d-4390-450e-885c-71921b6b9f3b', 'bbc74c58-c3ce-4ef9-8ab6-8e5d7ab63348', 'e80ae436-90de-4e24-845e-90d4ba75a460', '59248158ff638e0f5eb31b7bf8afcd4976172b749cd1f666fb9c3b8a637ef37c', 'REVOKED', '2026-12-10 00:20:08', NULL, '2026-12-17 00:20:08', '2026-12-10 00:20:08', NULL);
INSERT INTO `refresh_tokens` VALUES ('982ab3d3-42c6-4d58-ab65-3ff7b955e5c9', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd3307f9a-c533-4d2e-a63c-7e0fc0dacd9b', '4c1a80a7-e90f-47e5-ac65-b05cea422977', 'a63cb1f186307011b42c13883e36c2ce9e915c9c99a1c835485e7a2861f23bf4', 'USED', '2026-12-10 01:59:08', '2026-12-10 02:07:22', '2026-12-17 01:59:08', NULL, '0a864bb4-8267-47ae-aa59-3e3f80387ab2');
INSERT INTO `refresh_tokens` VALUES ('991a0b04-bb7e-40c1-ac12-21b2205df923', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'f1b347f2-421e-4eb2-9e49-bca58094b8a1', '6c015ca0-96ee-4a8d-9821-55c76ca3c184', '50ecec76b44ae3cd323595fc059549e28fd46336eb0066d0db7b2be341932906', 'REVOKED', '2026-12-01 10:40:13', NULL, '2026-12-08 10:40:13', '2026-12-01 10:57:14', NULL);
INSERT INTO `refresh_tokens` VALUES ('9935dd08-ce78-4cc6-b3f4-73813efd4e7f', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '759224d5-45d8-4842-98b2-d03b90dad063', '882d4282-20fe-4de6-a2e6-fad552e12387', 'd36f0dd7b65a23ca4db45885589a9be08f0a264aca7796eaa3ce29f64608a97f', 'REVOKED', '2026-12-01 01:43:40', NULL, '2026-12-08 01:43:40', '2026-12-01 02:05:13', NULL);
INSERT INTO `refresh_tokens` VALUES ('9960261d-cbfc-42ba-97c8-3ee0aaa6a713', '1540e71d-4390-450e-885c-71921b6b9f3b', '3428359c-7eec-4f65-a52e-3a0032a2566a', '716c4d13-2165-49fa-ac57-b26eeb419a68', 'daaa6d79586ebe205963809c64e77818959dcc4f52cd02b89549e48d4538e52a', 'ACTIVE', '2026-12-07 02:58:32', NULL, '2026-12-14 02:58:32', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('9d690eb9-d3da-46d5-bb17-ee7f717a6c9c', '1540e71d-4390-450e-885c-71921b6b9f3b', '6fb15eab-fee1-4f16-9c57-50a07031b6c7', '27e010e3-001e-4018-8cc5-d868cc6c43f8', 'd025a0255a5bd6b581101da2b41200448ab6da432ab6713bfbeff3eb117319a2', 'REVOKED', '2026-11-23 03:56:06', NULL, '2026-11-30 03:56:06', '2026-11-23 03:56:06', NULL);
INSERT INTO `refresh_tokens` VALUES ('a08c118e-2ff5-46b8-a70f-199d548db512', '1540e71d-4390-450e-885c-71921b6b9f3b', '2598de88-9c21-4f2b-9eaf-0e743d5ef870', '1ca31645-6ee0-4906-8d1a-bafee82c79a6', '3b12b070339c5e091e9d73712d349eddde0a202caaf8f2e2c93c29cb1a6a7e99', 'USED', '2026-12-09 03:20:52', '2026-12-09 03:49:22', '2026-12-16 03:20:52', NULL, 'af2b7b5f-7a15-4192-a606-f51502baa505');
INSERT INTO `refresh_tokens` VALUES ('a0e6055f-f612-40ea-a33f-e646b2edb2ac', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b30f2a28-09f1-4af4-bde1-dbfd9d3c1149', '23c81091-724d-4594-8bc3-ba7f45b27581', '1b50cb29e1ebbf931c25ecb64354761590aa708b098d43b7207fc1258987236c', 'REVOKED', '2026-12-09 01:22:54', NULL, '2026-12-16 01:22:54', '2026-12-09 01:47:47', NULL);
INSERT INTO `refresh_tokens` VALUES ('a1b79901-804b-48c0-a4de-e6d5470b25d4', '1540e71d-4390-450e-885c-71921b6b9f3b', '63e906bf-8598-45c1-8a17-ab59c6f7a0b8', '18e87879-6986-4092-91b9-5e43a9e06b45', '2714067cee7e4b220b2b4703c79e3a70285ddfd912ed890a8038ca33a27b7c63', 'USED', '2026-11-23 04:36:06', '2026-11-23 04:51:30', '2026-11-30 04:36:06', NULL, 'dfbde11a-7728-431b-8fab-58eda4154724');
INSERT INTO `refresh_tokens` VALUES ('a1ee13d6-37d3-4db6-ac26-0543168a9f67', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9be5725a-c1a3-4a0e-a6eb-1091cbd6c9d0', '2ac8f569-2f4f-470e-81f7-bac042dbbc96', 'fcd7ee3a364eb84ba790eeb02499c3ee47756ce4dc405e3b16be930b41f8d20a', 'REVOKED', '2026-12-04 01:23:47', NULL, '2026-12-11 01:23:47', '2026-12-04 01:24:49', NULL);
INSERT INTO `refresh_tokens` VALUES ('a2a9a5e0-bc26-4105-ae30-f0c243fcd3a0', '1540e71d-4390-450e-885c-71921b6b9f3b', '2e769987-1ff3-403e-b356-7abac8e0109e', '1d97e9ad-281f-4675-b794-c24983d00687', 'fae2798f0ab2e9607f509770b124f22ad17d289f20179c6c0e0cc68175b2a4ca', 'ACTIVE', '2026-12-09 22:20:44', NULL, '2026-12-16 22:20:44', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('a2c75a26-f3a0-41dd-94f5-b4b03243831f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e2dbceac-6382-4980-bbfc-612590c44a8f', '34ed2bd6-f279-4122-900d-3759e461d064', '49b5363fb67386b326952923288c369df5477fcf7715d2c1b3665fbfd3cb520b', 'ACTIVE', '2026-11-16 09:13:59', NULL, '2026-11-23 09:13:59', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('a3fb4d2a-fcc8-432a-9506-7a70c14dc58c', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e701c721-2904-4f87-9444-dca2b310c42c', '68269f86-ed5b-4667-b5a4-ed3fb8998be9', '0c8882c0456834827915c22c12a8b56a1c8e3948288faf7797b94c999cd306fd', 'REVOKED', '2026-11-23 08:54:28', NULL, '2026-11-30 08:54:28', '2026-11-23 08:54:28', NULL);
INSERT INTO `refresh_tokens` VALUES ('a400a950-63ac-4822-9b01-ff3f60ac3760', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '45e61b5c-942c-4162-88cc-bd07e45eef53', '4cd084e1-6b7d-4b0a-b01d-c23fc338bdf7', 'c21fa7988cc22d908439595fc3bc8e4e8abf88fa5afea4479e01d5a28d250b5f', 'REVOKED', '2026-12-06 12:52:11', NULL, '2026-12-13 12:52:11', '2026-12-06 12:59:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('a4e6dc60-2a49-44d1-b12f-7bdb4f03908e', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '49ded939a0b6c72de7b537e1017d60a6672c06e0028aacd365c36e60812b4522', 'ACTIVE', '2026-12-12 16:02:39', NULL, '2026-12-19 16:02:39', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('a75a459f-f3ec-4a04-8b8d-8444ef30f73d', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '5094387c-098e-41c3-9784-3de20d7762ef', 'e6726084-5f74-475b-ada9-1938ceaaaf69', 'c35a884afba5ab36ec98dd4de3f662c9b6256c678e1b0eaba3015f69c792f239', 'REVOKED', '2026-11-28 18:56:14', NULL, '2026-12-05 18:56:14', '2026-11-28 19:04:26', NULL);
INSERT INTO `refresh_tokens` VALUES ('a87bf813-a5e1-4ffa-9c1e-1b497cd0c424', '1540e71d-4390-450e-885c-71921b6b9f3b', '8257036f-23a2-419f-ad6b-9a98cffb01b4', '096dbf1f-e398-4181-bd09-8aee084ab01a', '68d2c2d24b95ecc8a5bdaee8b35b63e740b367cfca80c45780e87ad851a9e208', 'REVOKED', '2026-12-02 08:45:56', NULL, '2026-12-09 08:45:56', '2026-12-03 23:15:46', NULL);
INSERT INTO `refresh_tokens` VALUES ('aa8622bc-d90c-47db-8473-df8f19e37c9d', '1540e71d-4390-450e-885c-71921b6b9f3b', '19f9c16a-5757-485b-ae94-6fd5bb64777d', '353aaf3a-48c4-46ad-b1b5-d250f5da7328', 'f192606f77656b566e5874864cb00cafce849cd7ab743ea1534c714d682b09dd', 'REVOKED', '2026-11-21 17:58:17', NULL, '2026-11-28 17:58:17', '2026-11-22 08:40:52', NULL);
INSERT INTO `refresh_tokens` VALUES ('ab0dffcf-951f-48d0-ba23-0ea4f9dbc927', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cf93b7a2-ed0e-4485-b54d-bc4080654b6f', 'befad387-8896-4d2f-aa04-285ef99a5e0f', '05d194cfef5d3abf54d512178aa9defaaa36d627fc87633290ae2259824bf96d', 'ACTIVE', '2026-11-16 17:41:28', NULL, '2026-11-23 17:41:28', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('abd0d644-1a87-4f00-a924-fca0b1eb52fa', '1540e71d-4390-450e-885c-71921b6b9f3b', '2f852092-fd1e-4270-b17e-627802587dd3', '42953392-bd3b-46c4-b336-fad919fea478', '0f4b01eb60252dcb08343e57373d733997cdece8800779cd452c2744786a0385', 'USED', '2026-12-10 02:58:13', '2026-12-10 03:30:24', '2026-12-17 02:58:13', NULL, 'e6f505ae-a4b8-4e69-98df-c97bb2770a99');
INSERT INTO `refresh_tokens` VALUES ('acfa94d5-563e-4af2-bb9f-14d6df6b28bd', '69dba26d-cf24-4768-b581-176c3c45cae9', 'f8db2e98-7d27-478d-a76c-c5014b7f15da', '13a4d59c-2217-456d-b82f-c2d118783cb5', '073662732792221896a46dbe55d86d9382134634704c19a39868e202429ebdf9', 'USED', '2026-12-12 01:55:10', '2026-12-12 02:30:45', '2026-12-19 01:55:10', NULL, 'b82e8d06-9574-499b-a9b7-8ea2e64a7e00');
INSERT INTO `refresh_tokens` VALUES ('addec9a8-38fa-4733-8a1c-8fa00d381d34', '1540e71d-4390-450e-885c-71921b6b9f3b', '19f9c16a-5757-485b-ae94-6fd5bb64777d', '353aaf3a-48c4-46ad-b1b5-d250f5da7328', 'a48f40eaceb8f1286b27114116dce3333bdf126cf07410ff0280a54e0ee453f3', 'USED', '2026-11-21 17:09:00', '2026-11-21 17:29:59', '2026-11-28 17:09:00', NULL, 'e63c0152-52e4-4f2c-9e4e-9628ec3f87e8');
INSERT INTO `refresh_tokens` VALUES ('ade1f560-84e6-4356-8334-dc32a58e29a8', '1540e71d-4390-450e-885c-71921b6b9f3b', 'df10e8c0-2396-4804-bca9-f0f8ef633215', '663d9598-e8d8-4bbd-822e-e28cdd652d30', '22e6ef05b61c3a9fac1477600ebe601b31ea7034c56e44dfaeb5ee296b2886d5', 'ACTIVE', '2026-11-16 17:47:54', NULL, '2026-11-23 17:47:54', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('ade27bb9-9c6d-48b2-b74f-566cdc72586a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'fa0a5b5a-510c-45ed-99c4-e171b84f4eac', '57d0b2a4-64b6-4cf9-be79-cd56a5668268', '84a64909ced2ae806798bcd8ef1f61a09aadab2ec1b0767f4eb6f08af8884722', 'REVOKED', '2026-12-01 03:07:33', NULL, '2026-12-08 03:07:33', '2026-12-01 03:18:38', NULL);
INSERT INTO `refresh_tokens` VALUES ('af2b7b5f-7a15-4192-a606-f51502baa505', '1540e71d-4390-450e-885c-71921b6b9f3b', '2598de88-9c21-4f2b-9eaf-0e743d5ef870', '1ca31645-6ee0-4906-8d1a-bafee82c79a6', '7b4303c192f6edec1bcf8bdb4f9c4ed1d20e9f34d3af0239e985c8988a7c6238', 'REVOKED', '2026-12-09 03:49:22', NULL, '2026-12-16 03:49:22', '2026-12-09 03:49:22', NULL);
INSERT INTO `refresh_tokens` VALUES ('afbc8d6f-d803-4851-806a-db9f44f2ab7f', '1540e71d-4390-450e-885c-71921b6b9f3b', '086e0f5d-f46e-456b-8bca-9d84dd03eac6', '58c3856a-a6e6-458a-8044-fbafac853c6c', '893512da64c0bbe916199b81f2d5618e4ba11d8f92d69fe08ec8f34551429c65', 'REVOKED', '2026-11-22 10:01:24', NULL, '2026-11-29 10:01:24', '2026-11-22 10:04:19', NULL);
INSERT INTO `refresh_tokens` VALUES ('b0397e84-9593-4bf6-8b61-bd8fb489d033', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '46ee431a18b400c5a5955a3adf33577ca5e00ab54f8699080389b92c31d56685', 'USED', '2026-11-21 13:10:44', '2026-11-21 16:41:49', '2026-11-28 13:10:44', NULL, '8f7b158b-5dc3-4fbb-86e5-6a6169a6b07d');
INSERT INTO `refresh_tokens` VALUES ('b1443cf0-24e0-4c86-adfa-20ec277e29f1', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f4fec4f7-1ad6-4948-ba1d-f6090e8e5486', '79a4cdda-ec3a-474c-bd83-c13fd30fcf17', '58bf838cfc7e47da9b7433460f026c4b873c8f82ade21077f18385bfdfa3cdf4', 'REVOKED', '2026-11-24 03:51:49', NULL, '2026-12-01 03:51:49', '2026-11-24 03:51:49', NULL);
INSERT INTO `refresh_tokens` VALUES ('b1f2d401-e5f8-49f1-8133-f6f00da5f849', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e529a501-79d9-46fa-a1e8-d8ab99639b5c', '97268804-145d-4dda-b291-06c7991e30c1', 'bf5285df4339e5cc84337dbbc2d4849b1eeba0975257c8e8f8d8e6c0b89ec73f', 'REVOKED', '2026-12-03 23:17:22', NULL, '2026-12-10 23:17:22', '2026-12-03 23:33:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('b1f8a25b-cf72-48bb-8a70-406f69ff5424', '1540e71d-4390-450e-885c-71921b6b9f3b', '330018d0-0210-4e05-9d31-23bc96fec1d9', '5ff45754-6e2a-426e-a07c-9c69f4641022', '835937a88d34ae252072018f4859e8011987fdb3ab1eafd6efdb2986de00a43d', 'USED', '2026-12-09 03:49:28', '2026-12-09 04:20:24', '2026-12-16 03:49:28', NULL, '6f19d1e1-906a-45a5-a568-794bc2aa617b');
INSERT INTO `refresh_tokens` VALUES ('b22f8ae5-48e6-422f-b739-bb50726cc2b3', '1540e71d-4390-450e-885c-71921b6b9f3b', '3c9ad115-7f73-4fff-8ad9-45d672214abe', '7030c10b-cbfa-4d8b-a8f6-8babf9afc575', 'ed2a14053753b222f3fa027d689cef35d80af1a3bcf9a37b315473bd0eee5338', 'ACTIVE', '2026-12-06 12:59:03', NULL, '2026-12-13 12:59:03', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('b2375f68-9f1e-4e80-bac4-1f72d636c16f', '1540e71d-4390-450e-885c-71921b6b9f3b', '1a9d4102-00e9-4ff3-955d-9f95878d6109', 'db8c3535-5fd1-43f8-88a4-3fbb5cb11995', 'd4ee81fdfd57ce99aae4bc111586d316117f497c3fe60ac9a86d9079eb262367', 'USED', '2026-11-22 10:11:58', '2026-11-22 10:12:19', '2026-11-29 10:11:58', NULL, '1d286a2e-af70-48f4-9cb5-ec852f8d9a3b');
INSERT INTO `refresh_tokens` VALUES ('b2714fbf-642e-49c3-aedd-f0427105b3d0', '1540e71d-4390-450e-885c-71921b6b9f3b', '8e1a8987-34b5-466f-8702-88ecc1f354f3', '1b2cb902-6b00-4679-aac8-08b42511bb08', 'c4a4b142fab99ccf776064e379ed4a519665fdf6705f7479cd21cf65fdff8a9b', 'USED', '2026-12-02 01:13:28', '2026-12-02 03:35:26', '2026-12-09 01:13:28', NULL, '16cbddbd-46b6-4be5-8cba-07872c7fa379');
INSERT INTO `refresh_tokens` VALUES ('b321c0bb-cb60-42f4-8175-7ac0ef2a73dd', '1540e71d-4390-450e-885c-71921b6b9f3b', 'dd18185c-05d0-47ce-a184-c5a7a235e159', '80747faa-0b13-48c7-85ef-17c9792a5ffe', 'd35d3e79b3168f2d772c5c247712966b97d6bbe4239843e352de2ea1fb22251c', 'REVOKED', '2026-12-04 01:18:27', NULL, '2026-12-11 01:18:27', '2026-12-04 01:18:31', NULL);
INSERT INTO `refresh_tokens` VALUES ('b39c74fe-d6a3-4b05-a5d2-c029a1191990', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1bc30822-b3fd-4e51-884f-3c9d687e17ba', 'e3446bd4-e193-4bc0-99d1-80d2a1471198', '9d3eb5550bc84f33f054f954fa40692080f0bb50135332f9aebb8e550d455c2a', 'REVOKED', '2026-12-12 00:32:19', NULL, '2026-12-19 00:32:19', '2026-12-12 00:32:21', NULL);
INSERT INTO `refresh_tokens` VALUES ('b4b0aa9d-2bce-4542-98e0-0de6dc4e4e9f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b57d585f-3a07-43d2-a193-4029239b3e72', '2e1ed492-a767-46f4-8dc1-b652673761dc', '62b9629022835991949afa80f0086f189463752a1031382239c11ddb718431e2', 'REVOKED', '2026-12-09 02:11:54', NULL, '2026-12-16 02:11:54', '2026-12-09 02:34:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('b7238977-cdcf-4a76-86cf-0059657bc52f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', 'ac7a9b660732af86f6b8afd62e9640cb1bf67bbd13d462f2047d9d312013082e', 'USED', '2026-11-22 09:16:54', '2026-11-22 10:25:50', '2026-11-29 09:16:54', NULL, 'e5baf800-ef14-4d7e-86c4-93f7bd875d77');
INSERT INTO `refresh_tokens` VALUES ('b7289f5f-4174-4998-9e93-903987f35f30', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'c1054e039a899e2349b895d6a7fa1859f0c93728feeb80f54fd4192c22662df9', 'USED', '2026-12-12 15:02:34', '2026-12-12 15:32:36', '2026-12-19 15:02:34', NULL, '0677e17b-85b7-4ef9-ae59-fc938928be76');
INSERT INTO `refresh_tokens` VALUES ('b76b6f83-26e3-47fe-a6f7-cab7d24c79d6', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '3938fb8c503f2e733f515c59efa287060b36b3c93d6256dbef5f327dfc7dd046', 'USED', '2026-11-21 12:38:29', '2026-11-21 13:10:44', '2026-11-28 12:38:29', NULL, 'b0397e84-9593-4bf6-8b61-bd8fb489d033');
INSERT INTO `refresh_tokens` VALUES ('b825fe57-2c7a-40da-9220-78408eaf4b4b', '1540e71d-4390-450e-885c-71921b6b9f3b', '353043b0-0551-4b25-a180-cda1f32cfd24', 'adb03103-3b20-4215-ab8b-993da928262d', '4af24744dbde26cef497cfb71b922115b1a66cd5b7ce9b4dc1f988fe2856bc8b', 'USED', '2026-11-22 10:09:04', '2026-11-22 10:09:57', '2026-11-29 10:09:04', NULL, '1955e930-53e2-47c2-b7a7-ef077a9e75be');
INSERT INTO `refresh_tokens` VALUES ('b82e8d06-9574-499b-a9b7-8ea2e64a7e00', '69dba26d-cf24-4768-b581-176c3c45cae9', 'f8db2e98-7d27-478d-a76c-c5014b7f15da', '13a4d59c-2217-456d-b82f-c2d118783cb5', '17b2901c52fcdc88a7ec3cf2a9c752acf94185ad0e1f8a7e40163901c87bb7f8', 'ACTIVE', '2026-12-12 02:30:45', NULL, '2026-12-19 02:30:45', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('b96299d9-db6f-4553-a354-6609bb8a6a7c', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd4a5a4bf-6ddc-4a05-b05a-19312584ac80', '8917c744-f38a-4d2a-ab62-578d1526a7d5', '83ee421033f910a175189e53b9d6e3f8ac857344f90e83416c6420aecd373cbb', 'USED', '2026-11-23 18:15:53', '2026-11-23 18:31:08', '2026-11-30 18:15:53', NULL, 'cd8733d9-437d-4ff6-9d82-dbcede2d27e6');
INSERT INTO `refresh_tokens` VALUES ('b9c9aadf-bfc5-4486-9088-5999d487bb3e', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '09a1f72f-9ae8-47cd-ab25-534d4fe118b7', '6680eea7-7a44-4ec9-8b7a-246e3f0c72b7', '5937a9d483dc47366db12b5c5e83e6f3d459886f21c48fe8270a7d185dda4ff5', 'REVOKED', '2026-11-28 19:05:17', NULL, '2026-12-05 19:05:17', '2026-12-01 01:42:55', NULL);
INSERT INTO `refresh_tokens` VALUES ('ba34ee1d-7918-4acc-9bd9-00682fa734d2', '1540e71d-4390-450e-885c-71921b6b9f3b', '9b502daf-1a41-4ddc-9677-f2b678c3db33', '7cc337e7-ace6-456f-9691-75b92533d55a', '5b108f1e0c4bb8567acb53d4e2e2add7f93cbd4eab247a87499832cbd3fdf538', 'REVOKED', '2026-12-01 17:45:45', NULL, '2026-12-08 17:45:45', '2026-12-01 17:50:50', NULL);
INSERT INTO `refresh_tokens` VALUES ('bb5268ef-91f1-4295-9153-e662caa8f13d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b77a97e1-0e94-428b-884c-10bbdc540c95', '42144ea8-e8be-4652-9099-f4d0d3344148', 'd7059d3b0dbeb2f4defb970eb12dbdf8737893d6ce5ee537f79d65159f3e9cd0', 'ACTIVE', '2026-11-21 10:53:00', NULL, '2026-11-28 10:53:00', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('bd41f1e9-a270-4316-8ff2-aa3c02f68025', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ec1fb7cd-9397-40cf-be8d-d240425de969', 'f4c7bde4-1521-4d4f-874c-3e362e50022e', '1e38b9f8be195a738ffaf8763bbc881b32558b8cf0ad1abe508f7db11edb0455', 'REVOKED', '2026-12-09 03:20:46', NULL, '2026-12-16 03:20:46', '2026-12-09 03:20:46', NULL);
INSERT INTO `refresh_tokens` VALUES ('bd7243df-93b5-44b2-93f8-ea906dc82f5c', '1540e71d-4390-450e-885c-71921b6b9f3b', '929e1702-5e4c-41f5-86db-f7411a623bdb', '601e3e1d-e9f7-48e3-863e-17f1615fcd4d', '8cb3c920c4d970317d56ae132c0d87ede266ed179c3e321fc323617e2203e1d5', 'REVOKED', '2026-12-02 08:38:41', NULL, '2026-12-09 08:38:41', '2026-12-02 08:38:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('bf71f58d-8906-4cda-86e1-7ebf4e0bf8d5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c3a435b3-04db-4a64-b6e9-aa9d61e353ff', 'df08f651-741c-4bc1-ac64-84bf5324364a', '4b16332423edb871e736bbd7d0704fd2927068542d63364ce7b0739ab775101b', 'REVOKED', '2026-12-04 01:25:18', NULL, '2026-12-11 01:25:18', '2026-12-04 02:15:45', NULL);
INSERT INTO `refresh_tokens` VALUES ('c0b824a2-99e7-4b21-bba4-0a6c72dd92bc', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'db5d6d2cd99dac782f5778177512319e07cac7a9bd943f12a91f869b69aba036', 'USED', '2026-11-21 08:18:16', '2026-11-21 08:47:10', '2026-11-28 08:18:16', NULL, '81288757-9b9a-49a3-95d4-655c47cff5bb');
INSERT INTO `refresh_tokens` VALUES ('c0fb00ad-ebbe-43b8-99df-57f5848f6d82', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fb8bfce4-a757-4c0e-98db-e5c04816b844', '8d2cfe5d-2c95-45aa-9367-68cc38a2730c', '6b41e11b89813675426ad8d52a4afffcc6d381472ea4a7d9b497a1f34e1643d4', 'ACTIVE', '2026-11-16 15:56:59', NULL, '2026-11-23 15:56:59', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('c2554c47-b3a7-470f-a20b-4a56e0ad02b1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '97f8bca7-7055-430b-a1e8-dbac670967ab', '78d9d51b-1b16-4bd4-b217-f2108f6a06ec', 'f126909a1ab51a1c34fc89185b1580db9873f2aee2fa6de9e90e3b8d46c3d410', 'REVOKED', '2026-12-10 02:55:15', NULL, '2026-12-17 02:55:15', '2026-12-10 02:58:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('c2663e44-1857-499b-b76b-62643d1afdde', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e216de91-6401-48fc-bd54-691e12a926eb', 'f3a5362d-7cc8-4560-81a9-e026f6ea2763', '5e45b27b5f2cabf0f388e503ef646cacb7303aadd796c62b3e8ccb58ebffb574', 'USED', '2026-12-09 23:11:30', '2026-12-09 23:29:37', '2026-12-16 23:11:30', NULL, '4c1b55fa-f700-456c-a593-1c0f741c289a');
INSERT INTO `refresh_tokens` VALUES ('c32f3f54-cc2e-4a9a-9e76-7afc03aa3897', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7fc54843-4db9-42d8-95df-fbcf284b71b3', '9d520e8d-0f1e-47ce-adc8-078e94280b90', '87d393936a8394c83df1bdd3d1dc7c26131e640a9ea7db9f3ec82258b311bee6', 'REVOKED', '2026-12-06 19:13:48', NULL, '2026-12-13 19:13:48', '2026-12-06 19:18:42', NULL);
INSERT INTO `refresh_tokens` VALUES ('c36b240c-58bb-4cec-8a5f-543d4810d4ef', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', 'db11ac60-d3c6-4d11-a2e0-9f62d05614c1', '5eed1c51-6ade-453c-8b61-09cb10c2686c', 'f37d0b6f2a996da0c7e16e36aa3b10c01e5b49332a66ae76e899d1f932297642', 'REVOKED', '2026-12-12 01:09:12', NULL, '2026-12-19 01:09:12', '2026-12-12 01:09:54', NULL);
INSERT INTO `refresh_tokens` VALUES ('c387cff6-d23c-4cef-b603-e21e9958dd6c', '1540e71d-4390-450e-885c-71921b6b9f3b', '0d3fc397-1a98-4977-80b3-da1ac9c86f25', 'ba1e82b1-4e0a-4148-9e1f-5df43a402c51', '15f976abf60aaecd3d6b7f429b7dfe83e0d4e0571a7a6c061d3bd361d332ef59', 'USED', '2026-11-22 18:56:57', '2026-11-22 19:13:28', '2026-11-29 18:56:57', NULL, '872ee4ca-769a-43e4-b77e-2c48f04f1dc5');
INSERT INTO `refresh_tokens` VALUES ('c3c63908-010f-4d67-9eb8-cffead794384', '1540e71d-4390-450e-885c-71921b6b9f3b', '824bbe19-51d3-40a4-a79b-c823d72aa969', 'ec51678d-5674-4e05-9445-b41a246fd725', '589b43d459416e4a83aa62ceade0552da60e102af504334ca55fbfecc1a01bbe', 'REVOKED', '2026-12-09 04:43:49', NULL, '2026-12-16 04:43:49', '2026-12-09 04:57:11', NULL);
INSERT INTO `refresh_tokens` VALUES ('c3f18758-2774-4293-9336-060f63b0b462', '1540e71d-4390-450e-885c-71921b6b9f3b', '303dfead-8994-469f-a04e-8e2bb0df8967', 'baf710fc-6a06-49a2-b4d1-fb1a0935e0ea', 'b06decf14583704d84216558eacf9a408dde545bf20e50d2fce86e2f923c4d01', 'USED', '2026-12-06 13:17:23', '2026-12-06 13:47:56', '2026-12-13 13:17:23', NULL, '683f4e7c-4ff0-43a6-b769-a542bdad7db0');
INSERT INTO `refresh_tokens` VALUES ('c4ec1bff-0cd1-43cd-a384-9649a571d374', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '8f618493-f4fe-4fb2-a923-ae9c5bf76dfb', '0c219096-53b6-4a34-aa92-7f6d92caaa63', '469fdf0f8d0b055c0188728797aed8cd0be1c404690b58298a2a2a045993b108', 'REVOKED', '2026-12-09 03:37:30', NULL, '2026-12-16 03:37:30', '2026-12-09 03:55:27', NULL);
INSERT INTO `refresh_tokens` VALUES ('c4fad3bf-c256-4d5e-8c6e-a57a6e0e5088', '1540e71d-4390-450e-885c-71921b6b9f3b', '187fe014-fc85-478a-b25b-912a5ead6d9a', 'd4ca59c0-32ab-4aee-ba90-478ce709b2bb', 'a5a0ace766725fc643dd3d99362e088c11fca4f5f27f4dcb60f15f702eee1e7a', 'REVOKED', '2026-11-23 08:39:13', NULL, '2026-11-30 08:39:13', '2026-11-23 08:39:13', NULL);
INSERT INTO `refresh_tokens` VALUES ('c4fc5401-50e4-47a4-96fe-18a74b89b3e9', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a5420773-c1be-428c-8cbc-62f1af6acae2', 'cec81f3a-9bd4-4076-ba7d-8fe3e3c5fd46', 'd58c8611d44e433e38da765df0f6bf648419192dc7c98a131b534ccdc6aba7ae', 'USED', '2026-12-06 15:05:41', '2026-12-06 15:45:39', '2026-12-13 15:05:41', NULL, 'de88a5b7-b2dd-4355-81ea-9b1289e9331d');
INSERT INTO `refresh_tokens` VALUES ('c53458b5-0556-4c0d-970f-f3aa68ad7438', '1540e71d-4390-450e-885c-71921b6b9f3b', '9e1039a8-d7b9-42e7-9491-48751277cff1', 'fb715dd8-6a84-4a66-86b6-ccfa55b28518', 'f3ab2c21a3143ea1ad8fe61938b67affd457973b9c35ecc8a951377345a339dc', 'USED', '2026-12-09 00:52:55', '2026-12-09 01:08:10', '2026-12-16 00:52:55', NULL, '60839773-560c-415c-951c-3b178028a2f7');
INSERT INTO `refresh_tokens` VALUES ('c594f0f7-b269-4131-9294-c9cfbf104cd3', '1540e71d-4390-450e-885c-71921b6b9f3b', '704b4784-a67d-474e-ae69-550d8a8e387d', 'f09c3c76-579c-4117-acd8-73021803a392', '10741e2eea9fe3d2a5322b604bd2d934f14192c51ab813442938153cf732c084', 'REVOKED', '2026-11-20 20:18:06', '2026-11-20 20:33:16', '2026-11-27 20:18:06', '2026-11-20 20:33:17', '7ec36732-a62f-40a7-a2fb-cb8d27b23764');
INSERT INTO `refresh_tokens` VALUES ('c7f80f93-4113-4653-9c77-feb09c0afb0a', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '61fd5300cf8a42b090da0dfb632d0937b0dabce3122b810edf1506b5117395b3', 'USED', '2026-11-21 11:01:37', '2026-11-21 12:21:29', '2026-11-28 11:01:37', NULL, 'f69fa8ae-0376-41b7-acae-a43661589932');
INSERT INTO `refresh_tokens` VALUES ('c9822233-9005-43c5-8d56-6d7760cfe280', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2be59005-b360-4ce0-90bf-a11106d90cf9', '4cc86a27-4617-426e-a7db-c17cbe1dff0c', '1d9bd2f1697545f1e56a31f24d1b4535dc167e24e1f33fbc870610a983de5dae', 'REVOKED', '2026-12-01 23:15:18', NULL, '2026-12-08 23:15:18', '2026-12-01 23:17:34', NULL);
INSERT INTO `refresh_tokens` VALUES ('c9ab2ff7-bc14-4163-aae3-25f5446b991f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ec1fb7cd-9397-40cf-be8d-d240425de969', 'f4c7bde4-1521-4d4f-874c-3e362e50022e', 'f854c8e9a53afa11d727cb26d09a93bd8568b21f412d6e1f68bf05d8cbb11ee0', 'USED', '2026-12-09 02:27:01', '2026-12-09 03:20:46', '2026-12-16 02:27:01', NULL, 'bd41f1e9-a270-4316-8ff2-aa3c02f68025');
INSERT INTO `refresh_tokens` VALUES ('ca9e2bc8-0b7e-4ca2-8ddf-911a46a3a10c', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e0507720-5046-4568-88d6-3b408084f469', 'ad341798-0ef6-4225-856b-a3f428148231', '0a0c50638c7772defe8e90662530be091559a42e6c295c76b8320c9124d9b863', 'USED', '2026-11-24 03:52:05', '2026-11-24 05:21:03', '2026-12-01 03:52:05', NULL, '458f3ca8-6102-45e5-a821-1279d137a3cb');
INSERT INTO `refresh_tokens` VALUES ('cbb239b9-a0c7-4bfa-80c6-ecc856c5103c', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b24bbe68-c0c3-4105-915f-813200bc9af1', 'cb4ed2d5-7953-4cca-9ce2-497c254e5bab', '657382ad6203c8f6af372d244bd8cffe8cd90acfe6110a65775dd1ade4f5a988', 'USED', '2026-12-10 02:07:36', '2026-12-10 02:07:50', '2026-12-17 02:07:36', NULL, '915a6a6b-d5d7-4727-bdbf-c737c583ccab');
INSERT INTO `refresh_tokens` VALUES ('cbcc5714-42ac-4137-a603-09d83c9f7896', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0e3cdbe6-c838-43af-aa5d-3a95dc592bc1', '2833e582-9724-470c-9de8-2b26b18e8588', 'bcc5ca8fe06be537c34366439535bcfcb8b6f17183588b0e1199468199a2c758', 'REVOKED', '2026-12-03 23:33:11', NULL, '2026-12-10 23:33:11', '2026-12-04 00:22:20', NULL);
INSERT INTO `refresh_tokens` VALUES ('cca40434-abac-4f9c-84b7-934186da10ad', '1540e71d-4390-450e-885c-71921b6b9f3b', '4460e903-87b2-48fa-a065-35a26cccc77d', '066b3a24-60c1-45bb-86f6-cb899221a623', '10b0b59a7058c8e07e04039c5d074ebb5685593a54f853a20c6306f8164eb420', 'ACTIVE', '2026-11-21 09:12:14', NULL, '2026-11-28 09:12:14', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('ccc4a945-bf32-4e8a-abd2-b705e733845f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b7359dd8-581f-4745-b7e8-15850bb51f97', 'afd008be-a5bc-4647-8966-0c038de1cf2a', 'f0648b09b9ce3e8a15e15d0ec08d08084b383d31089be72d13117a381e49795c', 'REVOKED', '2026-12-06 13:00:02', NULL, '2026-12-13 13:00:02', '2026-12-06 13:16:04', NULL);
INSERT INTO `refresh_tokens` VALUES ('cce2a1d5-92af-435b-adf7-f75a29766559', '69dba26d-cf24-4768-b581-176c3c45cae9', '0254e9b6-627d-4463-aa82-6c11c40febab', '6188579a-5818-4ac2-9387-59c7d6212a6e', '60fbb923b3a53b5a31cbc095d1dc5dc94863f337f51c29818004d7b0d57b014f', 'REVOKED', '2026-12-12 01:52:26', NULL, '2026-12-19 01:52:26', '2026-12-12 01:55:03', NULL);
INSERT INTO `refresh_tokens` VALUES ('cd50f105-d5c4-4cd8-a461-058a57ab6ab6', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'fa1b7fe49ae7c582a1e431baa1408465188884e7965d40616591f7434fedcc83', 'USED', '2026-11-21 06:52:35', '2026-11-21 07:08:08', '2026-11-28 06:52:35', NULL, 'd4882321-a4ba-4725-bb05-98071f685d17');
INSERT INTO `refresh_tokens` VALUES ('cd8733d9-437d-4ff6-9d82-dbcede2d27e6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd4a5a4bf-6ddc-4a05-b05a-19312584ac80', '8917c744-f38a-4d2a-ab62-578d1526a7d5', '1db4703fc73bcf5c283c42f27be0a106e8bba2a9eeab18440d6f2c9d0d2a6774', 'REVOKED', '2026-11-23 18:31:08', NULL, '2026-11-30 18:31:08', '2026-11-23 18:31:08', NULL);
INSERT INTO `refresh_tokens` VALUES ('cd8d42ce-daa8-4aaa-baca-0d96ebae9a43', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '59baa9b7-68cc-48be-bd13-ec63b0cf5eab', 'e0566a25-2185-4b10-81e6-ff305b2b28ad', 'ed467a64ad438a9158e24c07a658538d54cbe3575c03b3f6b5c69c82b1c9f0b7', 'REVOKED', '2026-12-09 01:47:56', NULL, '2026-12-16 01:47:56', '2026-12-09 02:11:48', NULL);
INSERT INTO `refresh_tokens` VALUES ('cd8f8a50-085a-4cf1-94c0-739ae9efc2f1', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ad45077e-f8d0-479d-91ad-915ae9b1ad17', '980a6ddf-4658-48ee-94c8-3f40a1041b33', 'af2f9ae297373667212128c21904ab2bd5425d5bd5a15b96bdf4862e7898453f', 'USED', '2026-12-12 00:33:08', '2026-12-12 00:34:54', '2026-12-19 00:33:08', NULL, '2b466c61-e0b5-4808-a139-f58f185df808');
INSERT INTO `refresh_tokens` VALUES ('cdf062fa-2d31-4c96-93f3-e2fb0e764c8f', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', 'b3c4bb0dbfa24786c2620123625119dd396ec592954ea1c76c140531a03b34e7', 'USED', '2026-12-12 09:54:24', '2026-12-12 10:24:28', '2026-12-19 09:54:24', NULL, 'd338444e-01ad-4b5c-85c6-ae3b863c55fb');
INSERT INTO `refresh_tokens` VALUES ('ce952f39-2fa0-4106-8656-ffe921392dd1', '1540e71d-4390-450e-885c-71921b6b9f3b', '08b48b70-a5c7-494f-876a-75b44febbefd', '08d0a1ab-a9cb-46e8-9acc-94aa7962f693', '43245930c380b077c8a5aa595d8fc1920488382670d3cde6a269598ff794d3a4', 'ACTIVE', '2026-11-17 15:27:46', NULL, '2026-11-24 15:27:46', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('ced9a796-edcf-45e8-91f8-8aa4da527c07', '1540e71d-4390-450e-885c-71921b6b9f3b', '1ce55ffb-5352-4a70-bce5-d2021aca278b', 'd1c846cc-5867-41cb-a460-0d3efd528ddd', '06b6565b2e8dbf90b64ebda3488b8059066d072c7a9b8caa3c8a991e7e09f5ce', 'REVOKED', '2026-11-24 07:04:58', NULL, '2026-12-01 07:04:58', '2026-11-24 07:08:09', NULL);
INSERT INTO `refresh_tokens` VALUES ('cf887b65-dc64-423e-8225-4fba024afc9c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'f7679adf-496b-4df2-b836-d547a36c484a', '7d5168be-1e36-4f69-9f73-2c76783642af', '70740ad9e291a6f7842b9a1d95190cd90662e4894a9f35f5599882b23a2ba851', 'REVOKED', '2026-12-06 13:22:06', NULL, '2026-12-13 13:22:06', '2026-12-06 14:45:58', NULL);
INSERT INTO `refresh_tokens` VALUES ('cfadbb0a-e172-4f79-ac95-f64b250fc73c', '1540e71d-4390-450e-885c-71921b6b9f3b', '7894d07d-6bcf-4b36-8c15-3c35b3f870a3', '83b80ebd-a580-47a3-9c29-786516591699', '2bbc07bddd36f98a8263602bb2a81a3683ec52fd43d55c97a1166df0de29a20a', 'ACTIVE', '2026-12-04 02:42:15', NULL, '2026-12-11 02:42:15', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('cfec634e-3522-4cb1-ae87-0943047c6c9c', '1540e71d-4390-450e-885c-71921b6b9f3b', '0d0bfd63-9e79-4f47-bb9e-ae262fdb663f', '372c39b0-bbd7-4a9e-b312-cd31b06c4e74', 'f8f2e0cf6d858cbf2ce8f206f62fcf5db671e16c59def77e8fb0cd21b7e07988', 'USED', '2026-12-09 06:03:58', '2026-12-09 06:19:40', '2026-12-16 06:03:58', NULL, '31cda119-085a-484d-ae68-8d86a783ab19');
INSERT INTO `refresh_tokens` VALUES ('d02b7164-8cc1-4a0c-9b20-581127854b77', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', '8ce885d8e6bd159e06a7da7639c4bf07e828367b6d28def55e27691af784b403', 'USED', '2026-12-12 14:14:43', '2026-12-12 15:34:49', '2026-12-19 14:14:43', NULL, '54f87017-eec2-471f-856f-f6e2ede1571b');
INSERT INTO `refresh_tokens` VALUES ('d0481543-eecc-4964-87e7-61a5f1e70c73', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd2a5ea74-48b8-4fc2-a28f-01c606792b9b', 'ec31b960-2723-4b02-8775-049237d83f8b', 'fc951ab7c64ed246156410b6576a222acd478947dd92b1c224fd83d3d3622b2a', 'ACTIVE', '2026-11-23 06:57:04', NULL, '2026-11-30 06:57:04', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('d0573690-59fd-4849-a3ea-edd4782b7881', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', '7e6c4ff01debaa27a9daf173a0d090ad129b4d1ef4ff5e58eea397e80374dd56', 'USED', '2026-12-12 13:44:40', '2026-12-12 14:14:43', '2026-12-19 13:44:40', NULL, 'd02b7164-8cc1-4a0c-9b20-581127854b77');
INSERT INTO `refresh_tokens` VALUES ('d250624d-a73b-4cfd-af55-7fc57f108993', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e3af57bb-f790-438f-8053-d68d72f11e91', '9fe90d4d-3f0d-4354-88d5-f46af2a01301', '3120b13b84e738c6d14095d0479a016610fd0693850a8fd473e0f24e12d59769', 'REVOKED', '2026-12-01 23:00:44', NULL, '2026-12-08 23:00:44', '2026-12-01 23:05:44', NULL);
INSERT INTO `refresh_tokens` VALUES ('d252db73-6b7d-4813-b862-ef7962e85fc5', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'b81c9c790977049e52e22d88edc66ccf2d202a3a0e740b4dd61c6475d2c4277f', 'USED', '2026-12-12 05:08:09', '2026-12-12 05:38:12', '2026-12-19 05:08:09', NULL, '06cc8d03-7fc6-4c7c-a949-893dbe539389');
INSERT INTO `refresh_tokens` VALUES ('d31c8e10-c029-4e64-94fc-13c6b0f1bf2f', '1540e71d-4390-450e-885c-71921b6b9f3b', '4876cad0-160f-41ee-a9e4-3c68e5f96297', 'ee7a6498-26c9-4729-b20f-6c364260e7d6', 'b46ccec0ac25edb3341e79ea58000d9b573972d8140e624b0cbf9ef728133a83', 'REVOKED', '2026-12-01 23:47:16', NULL, '2026-12-08 23:47:16', '2026-12-01 23:47:16', NULL);
INSERT INTO `refresh_tokens` VALUES ('d338444e-01ad-4b5c-85c6-ae3b863c55fb', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '36cf5a4a-b2e9-4f58-98fc-381f385521cc', '68b8cda5-18f5-4a94-9064-924d26515472', '9e491c114f37a9468c2f7cf9748ff3a4cf60baa5cd5a53b9948581ce938005ac', 'USED', '2026-12-12 10:24:28', '2026-12-12 10:59:00', '2026-12-19 10:24:28', NULL, '3e618db2-b175-4d4b-a72d-b72c0d8cc79c');
INSERT INTO `refresh_tokens` VALUES ('d35765fa-75d7-422c-9dcd-f5dae4c0e3ab', '1540e71d-4390-450e-885c-71921b6b9f3b', '2b10d989-e46e-4bd3-b507-dcb761f30e8f', 'dabfe3cc-7e9e-4b44-9737-c6cfe0fb2a42', '43d6c32905316b513222167ae73a4e71e31a90181b8f3a81c77da5d879f09572', 'USED', '2026-12-09 01:49:05', '2026-12-09 02:08:35', '2026-12-16 01:49:05', NULL, 'e89cb2a9-33c4-4e82-a258-d19d8bce1766');
INSERT INTO `refresh_tokens` VALUES ('d44056d1-f4e2-46a2-bbfd-2f9de62e38cc', '1540e71d-4390-450e-885c-71921b6b9f3b', '787fc49d-60c6-47f3-a5f7-0916bcd4cbdf', '436aae96-2159-45ec-aa8d-69034eddc07f', '8f491ab6dff636e652e82c4fdd4dbd9def76bda68db9bea5e56f7de1610e09e8', 'REVOKED', '2026-12-09 01:24:35', NULL, '2026-12-16 01:24:35', '2026-12-09 01:48:19', NULL);
INSERT INTO `refresh_tokens` VALUES ('d4882321-a4ba-4725-bb05-98071f685d17', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '8373344e93d4d0f2d421c58b561ea26202b2d78d1ef87c84214e4ec40b2c8620', 'USED', '2026-11-21 07:08:08', '2026-11-21 07:41:56', '2026-11-28 07:08:08', NULL, '05e228b7-dc3d-4b9d-816f-54883ce864e7');
INSERT INTO `refresh_tokens` VALUES ('d6ab5476-e9f6-46e4-8a9d-6e4123e2d6e0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c1bef6c1-db06-4895-a671-8c2861ad2172', 'cdb770d1-78f7-4a06-8250-83ad6c88cfd5', 'd99224c3eb786cc2ba727ee58da01eda592ebbba536bffc038f07ac37b6dd8cc', 'REVOKED', '2026-11-16 03:45:51', NULL, '2026-11-23 03:45:51', '2026-11-23 08:39:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('d709d4a9-b401-4a8e-b585-cb08b720bc29', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fa1341cb-5b75-4a51-bdf0-9516a0e74a26', '7b9c8038-e62f-42ed-8447-3e6168343646', '16eb0ded20f9384dcda45e53b94e449fea07f74addfd787c329e545cfb5fd3c9', 'ACTIVE', '2026-11-16 16:28:34', NULL, '2026-11-23 16:28:34', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('d8439cd3-340e-41e4-b711-558022beca5c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ad964c4f-10a7-4f4a-9f30-fa2db8e39132', '8ef64cc1-0c14-4906-ae95-c752340d86f4', '796a6a654f9cca962ceb2aaccd3b8f66924c0b4cdfdee643df4d5f0f42bdfaef', 'REVOKED', '2026-12-09 04:10:18', NULL, '2026-12-16 04:10:18', '2026-12-09 04:35:26', NULL);
INSERT INTO `refresh_tokens` VALUES ('d87c27e7-2c17-4c6f-a239-bf7aa02f345f', '1540e71d-4390-450e-885c-71921b6b9f3b', '18b8bdd7-3b0d-4c58-b566-fe08eed7f0b8', 'b94c9d13-0dd3-46aa-95be-f32ad2de0d42', '1869284f72820728063bc2ace8ee51cf381e2a262f6483a0d857f5d4e7edb704', 'REVOKED', '2026-11-22 11:32:12', NULL, '2026-11-29 11:32:12', '2026-11-22 11:32:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('d938c9ee-577c-4fea-b193-3993ab30afc8', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a39c2525-6d10-4348-af83-2047177fc061', '349f0d02-7aea-43ff-9ca5-070a09237673', '40b14515616be55e20e2576c22ac69ad1bd6a5b6a8d3a1b4c7c98112858d388b', 'REVOKED', '2026-12-09 02:34:09', NULL, '2026-12-16 02:34:09', '2026-12-10 04:03:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('d93ff599-74c6-42fa-bf83-45154865c0ac', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cbfb33e0-caf7-481c-a044-31614292fd61', '03ac12e9-eea9-4e64-bf9e-e94353cbd603', 'd66729cadd540419a9b7b06fdc7501f7c91cb23ac98a3ada7cab50dbc6130d97', 'REVOKED', '2026-12-07 02:52:48', NULL, '2026-12-14 02:52:48', '2026-12-09 00:48:30', NULL);
INSERT INTO `refresh_tokens` VALUES ('dab18776-4f9c-4b54-8e37-6a6eff22a063', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '69a04e9a-43d0-4293-b469-7f33c86dffdf', 'ed6c0ad0-f8c4-4b01-b466-5f99066b4392', 'de810b163cd952f1b7b6e4cfa1a0291a2166793ff483137335d3d5621c33bf4f', 'REVOKED', '2026-12-06 18:59:14', NULL, '2026-12-13 18:59:14', '2026-12-06 19:01:19', NULL);
INSERT INTO `refresh_tokens` VALUES ('db4ec811-dfa7-4554-bce3-91bef686f4e6', '1540e71d-4390-450e-885c-71921b6b9f3b', '890efbbd-e7e4-45ff-83de-5bcaf70af7d2', '3b820471-5929-426b-9d5b-7806c609509c', '8c8ac472862237f96425af26d42da8f42fb7e3fc5c033902948f4d518a1f4f19', 'USED', '2026-12-01 16:38:35', '2026-12-01 17:45:09', '2026-12-08 16:38:35', NULL, '3c39da46-92f4-4a88-b22a-570bcf9731a4');
INSERT INTO `refresh_tokens` VALUES ('dbc57bd8-57bd-4614-a7b0-8d63bbac0c7e', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e4baae5d-d3ad-4e2d-86c3-ee21eeaeffe0', 'c95993ab-9ee7-4af2-9d82-bacae6116f9a', '3f35a5c20ac278fd7b8062d1dc2dcbd7929dbdc726c8fd819f9ef6b3b7932d48', 'ACTIVE', '2026-12-06 16:24:54', NULL, '2026-12-13 16:24:54', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('de76ad40-05c8-44fd-b9c8-a2e09ef44134', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '5b4ba20d-86ad-45a2-92af-762a294b1165', 'bc1f1837-06e8-459b-b45c-488cf49fc78c', '69ff8ba70e1a7dcf25598374ffee1e8835c1aafe4da79c9da92a480ea530d852', 'REVOKED', '2026-12-01 11:42:59', NULL, '2026-12-08 11:42:59', '2026-12-01 13:23:45', NULL);
INSERT INTO `refresh_tokens` VALUES ('de88a5b7-b2dd-4355-81ea-9b1289e9331d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a5420773-c1be-428c-8cbc-62f1af6acae2', 'cec81f3a-9bd4-4076-ba7d-8fe3e3c5fd46', '556b6198dfdd3371cf4d572eb9bdcbea96f82370e1864d7945e801bcc9e5ef83', 'REVOKED', '2026-12-06 15:45:39', NULL, '2026-12-13 15:45:39', '2026-12-06 15:45:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('dfbde11a-7728-431b-8fab-58eda4154724', '1540e71d-4390-450e-885c-71921b6b9f3b', '63e906bf-8598-45c1-8a17-ab59c6f7a0b8', '18e87879-6986-4092-91b9-5e43a9e06b45', '140bab05a950adce455cec265b2d9775a60a25cc461ce9897e27f8d66da6f812', 'REVOKED', '2026-11-23 04:51:30', NULL, '2026-11-30 04:51:30', '2026-11-23 04:51:30', NULL);
INSERT INTO `refresh_tokens` VALUES ('e014f41d-d8a0-4520-a9d0-76bdfeec34cb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '04ac9dcc-44c0-4d1e-b032-d2e0a64b305f', 'e9388c04-8540-49b7-b111-94eb3ffd3ccf', '979912900fc2fdd7995fa6d3d517ac6a657e865ae75a29542b2b08fc9b361ee7', 'REVOKED', '2026-12-02 08:38:55', NULL, '2026-12-09 08:38:55', '2026-12-02 08:39:00', NULL);
INSERT INTO `refresh_tokens` VALUES ('e0f8788a-4f85-49a9-ae09-58a6ee32e834', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '18434021-4600-4475-951b-053c4540fd92', '9caa0571-0444-4c61-9b9c-1dc8bedaff6c', '8916e800453e988739c3fb7988a0952607c13a3321f4feafec97164cd95d1b4a', 'REVOKED', '2026-11-28 18:44:02', NULL, '2026-12-05 18:44:02', '2026-11-28 18:54:52', NULL);
INSERT INTO `refresh_tokens` VALUES ('e20d0aa7-c39a-4014-a989-31e5c4515858', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f64c1db7-7628-4027-bcc5-a6391d941d1e', 'b0fe3e7b-b8ab-4a57-9001-60c2ba480b7b', '0822ba4cecc49943b21878e2cd358bfdeda09b783e948f28ad0b9abee2d20a94', 'ACTIVE', '2026-12-06 19:38:00', NULL, '2026-12-13 19:38:00', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('e215e53e-19e8-420b-8b50-0073b9135c29', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f4eec3ed-b7f2-4668-a6ca-14dfcf02a20b', '32ee3764-2a33-41c9-8bed-1c6f81c884a2', 'df727ef45f1c714f6c2ea53a6dd72685e00d2b1346a4b210b52bfa690d69f350', 'ACTIVE', '2026-11-22 06:47:42', NULL, '2026-11-29 06:47:42', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('e28ad8df-81db-4726-85b1-c4fa2d032337', '1540e71d-4390-450e-885c-71921b6b9f3b', '78b3fd1f-ffdd-4fea-abfa-fdc4918266ba', 'b8c7008f-aa01-49fd-9175-712947964e70', '33385a18c705e40357a82f653604eaf1034575f1e8845f08f2065bde06879167', 'REVOKED', '2026-12-09 23:11:23', NULL, '2026-12-16 23:11:23', '2026-12-09 23:11:23', NULL);
INSERT INTO `refresh_tokens` VALUES ('e34bd033-050e-4957-82c3-fbff420e9a76', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e93bf459-dc94-49bb-a7ec-0737094fb724', 'b6799267-b081-487c-90e3-381ae3cdb856', '094af48d49f1513add5773e5e17d1f71ee013d4435305ea4552b1658162a54ce', 'REVOKED', '2026-12-01 15:26:02', NULL, '2026-12-08 15:26:02', '2026-12-01 15:26:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('e5baf800-ef14-4d7e-86c4-93f7bd875d77', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', '1a6c40878cd6d77635eb6236a407af91f0bb85e4c5fd2dcf6d022385d347d228', 'USED', '2026-11-22 10:25:50', '2026-11-22 10:44:42', '2026-11-29 10:25:50', NULL, '4248cdc0-5b98-4fbc-88f4-3c5f7c8e694d');
INSERT INTO `refresh_tokens` VALUES ('e63c0152-52e4-4f2c-9e4e-9628ec3f87e8', '1540e71d-4390-450e-885c-71921b6b9f3b', '19f9c16a-5757-485b-ae94-6fd5bb64777d', '353aaf3a-48c4-46ad-b1b5-d250f5da7328', 'ccef742b62c8073ac04b644675dae2441255cfae2aa939e564e72b3697b5d788', 'USED', '2026-11-21 17:29:59', '2026-11-21 17:58:17', '2026-11-28 17:29:59', NULL, 'aa8622bc-d90c-47db-8473-df8f19e37c9d');
INSERT INTO `refresh_tokens` VALUES ('e6b5fcbe-4fce-4d42-9863-7c1f1e431e27', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c4a9af61-9893-4a07-9c6b-3165309cd951', '210db36c-06a3-4d0b-b0c9-95dcb78094d2', '5868c731b667d689a95a773b660a245f4781f3452c54e70f8fe88d2fd9e0f8e1', 'REVOKED', '2026-12-12 00:32:34', NULL, '2026-12-19 00:32:34', '2026-12-12 00:32:57', NULL);
INSERT INTO `refresh_tokens` VALUES ('e6f505ae-a4b8-4e69-98df-c97bb2770a99', '1540e71d-4390-450e-885c-71921b6b9f3b', '2f852092-fd1e-4270-b17e-627802587dd3', '42953392-bd3b-46c4-b336-fad919fea478', '87931b5b4e20cac62fb9c2395cd1b703c23f55387540005654175a5519cfc743', 'REVOKED', '2026-12-10 03:30:24', NULL, '2026-12-17 03:30:24', '2026-12-10 03:30:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('e7444160-8214-476c-8116-f2998cc34358', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', '2694a789ef495cce5b459ab9e16be19e0f87e085fb879bc74295e6acaf651682', 'USED', '2026-12-12 10:56:57', '2026-12-12 11:27:00', '2026-12-19 10:56:57', NULL, '8c6c4530-157e-40ac-8efc-b87c412240ad');
INSERT INTO `refresh_tokens` VALUES ('e7bbcf73-c34c-41d7-bae0-63804222f5d4', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '6464953c-701c-4b05-9d8c-2c283dd7c197', '987faac5-4625-4e8e-8f3b-4e4a71b38cfe', '73ebaf874d5772e2072b455686500c5f5e2c40f573a508875ba6f5f05f844530', 'REVOKED', '2026-12-01 03:19:00', NULL, '2026-12-08 03:19:00', '2026-12-01 10:40:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('e89cb2a9-33c4-4e82-a258-d19d8bce1766', '1540e71d-4390-450e-885c-71921b6b9f3b', '2b10d989-e46e-4bd3-b507-dcb761f30e8f', 'dabfe3cc-7e9e-4b44-9737-c6cfe0fb2a42', '6e2c53c43c187e7d99c423f27856224743befc17c7a02450abf4a0b8a4eab734', 'REVOKED', '2026-12-09 02:08:35', NULL, '2026-12-16 02:08:35', '2026-12-09 02:08:35', NULL);
INSERT INTO `refresh_tokens` VALUES ('e909eb2c-d7e2-4136-8c92-7a8856d6fd65', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e2ef12d4-1154-4357-a773-fc28da74b80e', '07a1dab4-4a34-4f75-8bc0-2fa5ed522d36', '2c8848eaa5939811339d228963cec187b2fb48ca035589ca11a543d3449c07d0', 'ACTIVE', '2026-12-06 20:04:11', NULL, '2026-12-13 20:04:11', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('ea5c11a3-d6fc-405d-a89b-ee9573c55475', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'ec8a4f05a44f90dfa0edc76d0b70d330ba1b443bd4122ac119cb1646f75ac6ee', 'USED', '2026-11-21 10:09:38', '2026-11-21 10:44:33', '2026-11-28 10:09:38', NULL, '0cd5c471-3ec2-4f10-a0f3-d601c2f25a18');
INSERT INTO `refresh_tokens` VALUES ('ea857686-0dbb-4df8-94ad-a2df1f6401c5', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', 'c452ee2a-db1f-4919-9fe1-ecd3f5191e92', 'f81a365a-525f-4825-90b4-3854e7e66ea2', 'e293fb2ccd4a46a75815d1878bd5a3aee1e7acafe2cd61c6666f805d99dd4ec0', 'REVOKED', '2026-12-12 00:54:47', NULL, '2026-12-19 00:54:47', '2026-12-12 00:54:54', NULL);
INSERT INTO `refresh_tokens` VALUES ('eb8a738b-906b-4415-859b-79497789df87', '1540e71d-4390-450e-885c-71921b6b9f3b', '962c26fe-a1d0-4ac2-89b8-5ae7a187808b', 'd7758cdb-d948-47ed-b913-12bcf9782028', 'de1e91138ff2ddb8649ff444a80ea1fb886efc77687e1e5eb36132bafb9dac40', 'REVOKED', '2026-12-04 03:44:43', NULL, '2026-12-11 03:44:43', '2026-12-04 03:44:43', NULL);
INSERT INTO `refresh_tokens` VALUES ('eb8d7f1d-94d3-41cb-b6e0-f4e89841f1ec', '1540e71d-4390-450e-885c-71921b6b9f3b', '4c8c41b0-6266-42ce-a4e0-8af3a65bcb74', 'ba7ba9e7-4c5d-44e1-99a8-b48f8df052f1', 'bc805bdd2dc7239a2b9c36be62f3709bffe8a0ceb700c9f48bd3ec870c5c6db8', 'REVOKED', '2026-12-10 00:20:46', NULL, '2026-12-17 00:20:46', '2026-12-10 01:58:57', NULL);
INSERT INTO `refresh_tokens` VALUES ('eb933af3-beae-4d9e-b5c2-02b0867ab71d', '1540e71d-4390-450e-885c-71921b6b9f3b', '32856b94-e973-40aa-b7bb-929f9d191647', 'e5a21f83-c36c-4466-9785-2e71b9830c44', '88b1474c36333f4cd6cf1da062a60bacaf4aec8855fb978deee30a1ee06a8530', 'REVOKED', '2026-12-03 23:15:56', NULL, '2026-12-10 23:15:56', '2026-12-03 23:17:14', NULL);
INSERT INTO `refresh_tokens` VALUES ('ed17da63-699f-4822-8b7f-743e95adb0d2', '1540e71d-4390-450e-885c-71921b6b9f3b', '2df2e9fc-bcb2-452f-92b5-11dc915c0ae3', '7eca285e-1596-465e-a878-cc1a4c91bafb', 'f3606f69eb2ea49ef50b6522d06bb0b8a617192a1dc86656b251d9388e3e55f9', 'USED', '2026-11-23 04:17:39', '2026-11-23 04:33:01', '2026-11-30 04:17:39', NULL, '644cf04d-ac74-4f3c-8919-441c26cfbc91');
INSERT INTO `refresh_tokens` VALUES ('ed4608e9-9cbe-47ef-a30f-c154b82c4531', '1540e71d-4390-450e-885c-71921b6b9f3b', '0d9b3660-dd96-4279-9bb8-54f0cb51234e', 'c868e8ca-e845-4980-855a-8a8b00b41322', '07adbf5e195d860c41aadef00c96ef2e48e66e74b5ef921320a9a7d44747258d', 'ACTIVE', '2026-11-23 11:52:08', NULL, '2026-11-30 11:52:08', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('ee13333a-a15f-4a6b-ad2b-b6944152fe04', '1540e71d-4390-450e-885c-71921b6b9f3b', '06d30787-b38c-43ab-a581-0c869cb9956d', 'fc6f3256-5b23-41f0-837a-f5f5a723a90a', '895f8e8817a3525522755c25013d28dcfc60896617f8e8e28676334124fdea99', 'REVOKED', '2026-11-23 10:40:10', NULL, '2026-11-30 10:40:10', '2026-11-23 10:40:10', NULL);
INSERT INTO `refresh_tokens` VALUES ('eeb2389a-e5b8-4aab-9857-9662fc1bbe2e', '25b5b383-b077-46af-bf9b-e4bd17258d31', '389c7c4b-c049-4469-8546-1a547bec5215', '88afd173-fabf-463d-80c3-5c8af3197bdb', 'c277d21d26cd79c0ae56017a7bf559add9dce2de2010e28bb7ea27617a1fc8f0', 'REVOKED', '2026-11-24 07:08:18', NULL, '2026-12-01 07:08:18', '2026-11-24 07:14:39', NULL);
INSERT INTO `refresh_tokens` VALUES ('ef109bd0-d9a8-4ff8-a0fe-b26b8778f6af', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '4c7a0911-2864-42a0-9b70-fee2ddf84833', '33d4db55-9c69-4000-8e26-13e56b4de7ee', 'e2681796465104d594ef2fa1afac81d6bf875bfa1bddfb6b29c67a1527193d75', 'REVOKED', '2026-12-06 13:16:12', NULL, '2026-12-13 13:16:12', '2026-12-06 13:17:16', NULL);
INSERT INTO `refresh_tokens` VALUES ('efb3d2f1-203e-4218-8479-c34c062f2dd8', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '84c4fb05-8160-4469-a0f9-6051ab6f9f72', '64ff2716-a04a-4d58-83f5-9046c2bf0452', '4a410ba084bc2e975091d7a4a55ec8d83388a5b065376161c337299146ad9757', 'REVOKED', '2026-11-20 20:17:30', NULL, '2026-11-27 20:17:30', '2026-11-20 20:17:45', NULL);
INSERT INTO `refresh_tokens` VALUES ('f0279650-fadc-4a58-a989-5812a15e39e4', '25b5b383-b077-46af-bf9b-e4bd17258d31', '83ba1e50-b97b-43a1-916f-ce6d42e88e54', '8262dd13-11d2-4a7a-8cd3-75bf303a86fe', '665093b0e69bb58ee945bde1930d7cada19a25bb66cccbc2fe41e2cba0aff279', 'REVOKED', '2026-12-01 17:52:14', NULL, '2026-12-08 17:52:14', '2026-12-01 17:54:11', NULL);
INSERT INTO `refresh_tokens` VALUES ('f18ddd48-32be-4ace-84f0-df93466f11ee', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', '36f190c609e3fe03f2980ded7fdafd803efc476fd8544ec071eae0911bec28a8', 'USED', '2026-12-12 10:32:11', '2026-12-12 11:02:14', '2026-12-19 10:32:11', NULL, '53d48774-fb94-4a15-9b36-27f5d0a248c4');
INSERT INTO `refresh_tokens` VALUES ('f21e4c42-6905-458e-a6ed-ef11a69d216a', '1540e71d-4390-450e-885c-71921b6b9f3b', '4876cad0-160f-41ee-a9e4-3c68e5f96297', 'ee7a6498-26c9-4729-b20f-6c364260e7d6', '3a0eee540a088ac6a34fc030604d329be81111ac79c3bb44729181a5d011c9af', 'USED', '2026-12-01 23:25:58', '2026-12-01 23:47:16', '2026-12-08 23:25:58', NULL, 'd31c8e10-c029-4e64-94fc-13c6b0f1bf2f');
INSERT INTO `refresh_tokens` VALUES ('f38b6b33-953d-404d-ae90-466119d710ad', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '3c683960-2e37-401c-b416-7ffa95071014', '2e07a429-28e2-40b0-84d2-7c9589d1c52b', 'd239f220fe39051280e2e0f32347e1539ef954473f223f48799e00bbae864a97', 'REVOKED', '2026-12-10 04:03:44', NULL, '2026-12-17 04:03:44', '2026-12-10 04:04:02', NULL);
INSERT INTO `refresh_tokens` VALUES ('f3ad6ae6-067b-44cc-b3c6-b8a3117a66aa', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c18e10e9-ee32-4d01-bf7e-f466eb93cce7', '716cd40b-9afd-493c-9649-dd0e6da419a2', '1b03d00b8549d5f1718e6db4f9f5942d629fd80d1bd01e5a8e978e374c1a2dad', 'REVOKED', '2026-12-06 16:32:06', NULL, '2026-12-13 16:32:06', '2026-12-06 17:14:05', NULL);
INSERT INTO `refresh_tokens` VALUES ('f552d92c-cd36-4b19-bf8b-48f965974216', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e329f309-5275-4582-93f1-ee8d83b61dca', 'ac68342e-c0d3-465c-8553-3b02ed677c9d', 'b1173b242aa4df9c598d2b0a8b2dcb9cd608eeadad75890cfc468b38d1a122c9', 'REVOKED', '2026-12-06 17:14:21', NULL, '2026-12-13 17:14:21', '2026-12-06 20:04:01', NULL);
INSERT INTO `refresh_tokens` VALUES ('f5f128c9-85c3-407c-a2e8-f9dc70052a3a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a2828607-b127-4128-9513-fc36dcf191c5', '91335ff4-a1bc-493b-b1ad-45925db1aa23', '656a53e7a7c873ed90523d961c618c8985d3a9f2ed3e666c13044584c6a74295', 'ACTIVE', '2026-11-21 18:16:38', NULL, '2026-11-28 18:16:38', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('f679b66a-5681-479a-956f-ff828532b71f', '1540e71d-4390-450e-885c-71921b6b9f3b', '867e9919-35c3-4f30-9766-9d15859d4d11', '3f17c14b-9a34-462d-a9de-50352a7e7b04', 'aee84a0d2fd77d1a82ba19c18e0ea51cdb9e1713fc3b4e530695b6fdf76777d7', 'USED', '2026-12-09 02:08:46', '2026-12-09 02:26:52', '2026-12-16 02:08:46', NULL, '88234309-5f73-4630-95ac-264b7d126457');
INSERT INTO `refresh_tokens` VALUES ('f69fa8ae-0376-41b7-acae-a43661589932', '1540e71d-4390-450e-885c-71921b6b9f3b', '2d44f757-c77f-466c-ad5f-215ca239a141', '7d588bd1-d021-4247-b57a-fd5e667128e5', '1cd70f93cb7fe4864a53aa543f9b9af57bb95d6f136d44645ce4f838907eabc5', 'USED', '2026-11-21 12:21:29', '2026-11-21 12:38:29', '2026-11-28 12:21:29', NULL, 'b76b6f83-26e3-47fe-a6f7-cab7d24c79d6');
INSERT INTO `refresh_tokens` VALUES ('f83f9da7-7589-443b-9aef-9a199620400b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e3900009-149a-41a5-9cdb-0331896ad121', 'ad745ed6-711e-4269-b7ee-653fb96ec3d6', '42a527e69cb899819b857a3547fc126f82725c5db7edd89fcc99984467548148', 'REVOKED', '2026-12-04 01:13:02', NULL, '2026-12-11 01:13:02', '2026-12-04 01:13:29', NULL);
INSERT INTO `refresh_tokens` VALUES ('f87bd335-6a25-4456-b193-a8591fe4c226', '25b5b383-b077-46af-bf9b-e4bd17258d31', '84f62c16-f8c5-44e3-a480-4e34b1225c80', '27a1f50e-9813-48ae-b154-7ec3e27f044d', '879c9a1abf2a323dc09e4ab78148caae11d020b6bd93e1d53494e8ab171f96f7', 'REVOKED', '2026-11-16 09:09:47', NULL, '2026-11-23 09:09:47', '2026-11-23 10:41:30', NULL);
INSERT INTO `refresh_tokens` VALUES ('f883fcad-6a36-463d-b03a-8ace39cf8f55', '1540e71d-4390-450e-885c-71921b6b9f3b', '1824c1d1-3c8a-49ec-8011-d04b0e61e879', '31a69c5b-e2fe-43a5-90cf-eff1610f49ab', 'c026c6d8e86fa8a1d3e429d90494dbfdf523a0ed9f7d47cb05e99c006c3e51a3', 'ACTIVE', '2026-11-21 12:22:41', NULL, '2026-11-28 12:22:41', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('f9842c56-fa87-47ca-81e2-ca97452d58c0', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b24bbe68-c0c3-4105-915f-813200bc9af1', 'cb4ed2d5-7953-4cca-9ce2-497c254e5bab', 'af8e4c79e35884d98ac99ef07f7addf93e033348961011079e97bd313ece5450', 'REVOKED', '2026-12-10 02:08:54', NULL, '2026-12-17 02:08:54', '2026-12-10 02:23:42', NULL);
INSERT INTO `refresh_tokens` VALUES ('f9a5f992-fa4a-40f3-b390-da7da05c3977', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cfd1a908-1a60-4d3e-94e5-3f46273e971a', 'aeefdd09-b25b-4907-b346-99a903d6e095', 'ea4cfaf36163b6a7793d3eb173373a67161e4be16250d6c4d4c6a80db0486ce9', 'REVOKED', '2026-12-04 00:22:56', NULL, '2026-12-11 00:22:56', '2026-12-04 00:47:13', NULL);
INSERT INTO `refresh_tokens` VALUES ('fa48205b-0cbf-4715-8ea6-006415bb8825', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e49566da-7316-48d0-bc62-51e694e5241b', '68d6c304-930c-4c1b-a638-d13b516a39fc', '9ab39a8c167c6b06ca1614d6bea82638bad7a2a715e43fdf7729bd6c7b1a3b12', 'REVOKED', '2026-12-01 23:25:18', NULL, '2026-12-08 23:25:18', '2026-12-01 23:25:51', NULL);
INSERT INTO `refresh_tokens` VALUES ('fb7ea329-1769-4ad9-a1e4-87ead25a5c07', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'e50859d522d3a9c00f054c27e2d6aa8f2d9e80c282b75ce16fb50f150b2b3811', 'USED', '2026-12-12 12:33:47', '2026-12-12 13:08:32', '2026-12-19 12:33:47', NULL, 'fe1aec75-34eb-451d-bf8b-51c8033f8f95');
INSERT INTO `refresh_tokens` VALUES ('fb802cf8-8e9f-42ff-b456-65afac2f5d7a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b192f5f0-65ba-4a47-994b-2d507038fba3', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', '88eaf2549eb4dfe4d0dba304e9de1800f9f2c2b0497a0fd01f4374fda7a7098e', 'REVOKED', '2026-11-22 10:45:33', NULL, '2026-11-29 10:45:33', '2026-11-22 11:56:24', NULL);
INSERT INTO `refresh_tokens` VALUES ('fc438a96-5d64-4c59-bf2e-94c878c93ccf', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b465f15a-8210-4d25-83da-3515d8c03dad', '44cd46a7-10ca-484e-8006-a8b911dd9edc', 'c231de3308144eb13e0d020e8f5494de7b64124adbe6039e08a39b809a22bd0f', 'ACTIVE', '2026-11-22 17:31:52', NULL, '2026-11-29 17:31:52', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('fc764cfa-bd0a-4d01-9c14-02c3a99bf507', '1540e71d-4390-450e-885c-71921b6b9f3b', '0c2ff729-7c1e-4ba3-a9df-4c060b0e8289', '5cb58ca1-fd1f-4567-a364-8545e8fc7db2', '388e1a5fc4a342a5f4949cd55cccd389bda42dc689a7116e71a8b57d39808594', 'ACTIVE', '2026-11-17 15:45:36', NULL, '2026-11-24 15:45:36', NULL, NULL);
INSERT INTO `refresh_tokens` VALUES ('fde91217-7831-4a84-8e80-6a7b7be953c6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b4a10c78-c797-4b0d-bfe9-7a6561da73e5', 'cb8dde09-015a-4f19-9f7c-c1cebf00a052', '58e4ec6b4378c0de1d45b63b5cbe5d510f084714001d71140d005327b6f0b5c1', 'REVOKED', '2026-11-22 18:53:55', NULL, '2026-11-29 18:53:55', '2026-11-22 18:53:56', NULL);
INSERT INTO `refresh_tokens` VALUES ('fdfffb1c-5a52-4847-84f1-2df2c44924b5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '5e35baff-737e-4173-96e5-bcac7ae53c8b', '64a408e9-7f9b-49cb-b578-c7f28da6a864', '53d1f55c2255f2c731e4d4e9fcfe10a646f920b09f98a97bff20affb313d3db3', 'REVOKED', '2026-11-20 20:01:53', NULL, '2026-11-27 20:01:53', '2026-11-23 08:39:41', NULL);
INSERT INTO `refresh_tokens` VALUES ('fe1aec75-34eb-451d-bf8b-51c8033f8f95', '1540e71d-4390-450e-885c-71921b6b9f3b', '82513db2-ccbd-4fcf-8d65-b97c64dd1820', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', '6b5fb2f5bad7d35b10cd148289103fd244c63ac663087ae8b920c1d758d4e7d1', 'USED', '2026-12-12 13:08:32', '2026-12-12 13:44:40', '2026-12-19 13:08:32', NULL, 'd0573690-59fd-4849-a3ea-edd4782b7881');
INSERT INTO `refresh_tokens` VALUES ('ff307ff2-f0f4-4586-aab7-5d28310d867f', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'b3c8604f576872b1beed22ae5356de7129fff3671c5711eb2d32f4f2a915518e', 'USED', '2026-12-12 13:02:25', '2026-12-12 13:32:27', '2026-12-19 13:02:25', NULL, '1f32ee55-86d4-4961-a17f-ddf06d93bc76');

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_roles_name`(`name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of roles
-- ----------------------------
INSERT INTO `roles` VALUES (1, 'CUSTOMER', 'Khách hàng mua sắm', '2026-11-15 23:35:52');
INSERT INTO `roles` VALUES (2, 'ADMIN', 'Quản trị viên hệ thống', '2026-11-15 23:35:52');
INSERT INTO `roles` VALUES (3, 'STAFF', 'Nhân viên', '2026-11-15 23:35:52');

-- ----------------------------
-- Table structure for security_events
-- ----------------------------
DROP TABLE IF EXISTS `security_events`;
CREATE TABLE `security_events`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `session_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `request_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_security_events_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_security_events_session_id`(`session_id` ASC) USING BTREE,
  INDEX `idx_security_events_event_type`(`event_type` ASC) USING BTREE,
  INDEX `idx_security_events_created_at`(`created_at` ASC) USING BTREE,
  CONSTRAINT `fk_security_events_session` FOREIGN KEY (`session_id`) REFERENCES `user_sessions` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_security_events_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of security_events
-- ----------------------------
INSERT INTO `security_events` VALUES ('0002f468-e4d1-4fea-ad13-6fdf91d374fa', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 00:47:20');
INSERT INTO `security_events` VALUES ('00345506-ff76-46cf-a24e-724ce5b92613', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-02 03:37:03');
INSERT INTO `security_events` VALUES ('0076e401-8fe5-4f9d-b9e1-4237d7a6d093', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_FAILED', NULL, NULL, NULL, '{\"status\":\"FAILURE\",\"details\":\"Mật khẩu không chính xác. Số lần thử: 1\"}', '2026-12-12 05:06:05');
INSERT INTO `security_events` VALUES ('00817935-ef6d-4a07-985e-c042725cc74c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-23 08:39:25');
INSERT INTO `security_events` VALUES ('015cde5b-c874-42f9-8aeb-22b8e414348b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-20 18:28:42');
INSERT INTO `security_events` VALUES ('0185c5cf-594a-4720-9922-ba374e5dd786', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng xuất thành công\"}', '2026-11-22 20:03:03');
INSERT INTO `security_events` VALUES ('01a11d6a-68cb-4787-903e-afa40f2a63cc', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 22:20:45');
INSERT INTO `security_events` VALUES ('01afc0a9-918c-470b-a901-8d253f54303a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: f3a5362d-7cc8-4560-81a9-e026f6ea2763\"}', '2026-12-09 23:29:37');
INSERT INTO `security_events` VALUES ('020e83cd-4931-432e-b589-8d63a60a058d', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 02:48:40');
INSERT INTO `security_events` VALUES ('020f8599-3820-4961-b2ab-3282f5396030', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-02 08:43:29');
INSERT INTO `security_events` VALUES ('025e1edd-516a-4eeb-953a-520b911bb5f1', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 13:17:23');
INSERT INTO `security_events` VALUES ('027c50c6-513e-4c5e-9e61-8d4b84c00dd2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: fc6f3256-5b23-41f0-837a-f5f5a723a90a\"}', '2026-11-23 10:40:10');
INSERT INTO `security_events` VALUES ('02965bef-b78b-4b76-8124-55637d5f6da1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 01:25:18');
INSERT INTO `security_events` VALUES ('0356ea3b-6a8c-4850-9e23-f5b5c495541c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:05:46');
INSERT INTO `security_events` VALUES ('03bcf0b5-7dba-4d1a-aa18-05385c6b16e9', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 05:08:09');
INSERT INTO `security_events` VALUES ('03f6aeac-459d-43e5-83b0-ac5d40e2f0b8', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-12 00:54:54');
INSERT INTO `security_events` VALUES ('05ae0ea8-2952-4c3c-9bba-89f8ef070c5b', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 05:05:14');
INSERT INTO `security_events` VALUES ('05ecbd3a-202a-4502-97d4-2efb3d4e2c42', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đặt lại mật khẩu thành công qua OTP\",\"status\":\"SUCCESS\"}', '2026-12-12 00:58:25');
INSERT INTO `security_events` VALUES ('06dab443-c4e2-489b-960a-f2d3f44d08aa', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 04:57:20');
INSERT INTO `security_events` VALUES ('0702ab6a-7e16-4e36-a744-3457e20a71b4', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 09:13:59');
INSERT INTO `security_events` VALUES ('08d4695a-c959-4d47-962e-f281def3723a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-09 02:11:54');
INSERT INTO `security_events` VALUES ('09780a2c-ceba-48bb-a29d-dec33c29cd4d', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: f0a1e105-fca9-4e39-80b9-e81da12b95d7\"}', '2026-11-23 04:17:17');
INSERT INTO `security_events` VALUES ('0a835a28-3b8b-4a43-8478-05d561c90558', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 07:00:07');
INSERT INTO `security_events` VALUES ('0a8c5c9f-1a64-406a-a628-dab06a43e64b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 04:35:26');
INSERT INTO `security_events` VALUES ('0ac42746-ee37-4575-b458-b154f229d466', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-10 02:58:05');
INSERT INTO `security_events` VALUES ('0b5d7a54-671f-4316-a44f-a8da4fbd7979', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đặt lại mật khẩu thành công qua OTP\",\"status\":\"SUCCESS\"}', '2026-12-12 00:56:49');
INSERT INTO `security_events` VALUES ('0badabb2-9429-4b41-8a50-1a299479eda6', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 06:59:56');
INSERT INTO `security_events` VALUES ('0bdb1d54-958b-4fab-91fd-bb9007e3cd02', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-09 06:56:12');
INSERT INTO `security_events` VALUES ('0de3690f-66d3-4a76-b12f-0987992f67eb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 00:48:30');
INSERT INTO `security_events` VALUES ('0e2a83b3-6c06-4d6f-8308-a80d7879facf', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 16:12:50');
INSERT INTO `security_events` VALUES ('0e61ece0-d14c-4d4c-9d30-bdfc78d8aec5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 07:48:24');
INSERT INTO `security_events` VALUES ('0eecb002-d986-47dc-a600-ddb664d2a632', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 11:52:08');
INSERT INTO `security_events` VALUES ('0f8b85c9-6df2-48d9-b1c6-c0fe5fbced99', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 17:14:21');
INSERT INTO `security_events` VALUES ('100bf7c6-3d61-44f4-bb68-01cae435ad99', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 00:22:56');
INSERT INTO `security_events` VALUES ('116a733b-9309-4b63-b959-40761cb5d8b0', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-23 10:40:14');
INSERT INTO `security_events` VALUES ('11f9300a-c29f-4230-945c-01529c3b7ec7', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 20:03:18');
INSERT INTO `security_events` VALUES ('11ff6275-3167-4865-9b4f-050e7e4bcc6e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 11:56:40');
INSERT INTO `security_events` VALUES ('12ca9257-4795-4c09-90da-f18d7e7d6d92', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-06 12:52:12');
INSERT INTO `security_events` VALUES ('143ce0b2-baa6-4f5c-aca1-b8a24fc4dcaf', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:16:36');
INSERT INTO `security_events` VALUES ('14c48fc2-ef3d-401f-b444-afe2f9fbd750', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-23 18:41:31');
INSERT INTO `security_events` VALUES ('1633e6a6-8ddc-4ae6-bf02-ad78f3f70330', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-02 08:45:56');
INSERT INTO `security_events` VALUES ('17050de4-df08-4124-a3bb-f151720bc8b9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-24 08:06:56');
INSERT INTO `security_events` VALUES ('17bade07-c030-4302-9bfb-0e3f492f59e3', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 06:55:53');
INSERT INTO `security_events` VALUES ('18dfc530-6873-4278-946c-4ab254f56694', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:14:08');
INSERT INTO `security_events` VALUES ('1949658d-e1c6-47d6-a001-0cc4cef621b1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 20:05:42');
INSERT INTO `security_events` VALUES ('1a316f1f-80f2-490c-b86a-1455da56f638', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 02:36:09');
INSERT INTO `security_events` VALUES ('1b600746-28de-4863-9332-e4b5994f11bf', '69dba26d-cf24-4768-b581-176c3c45cae9', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 01:55:10');
INSERT INTO `security_events` VALUES ('1c2019f6-4e58-4a4e-9f1f-1cec8f7d003a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 01:21:06');
INSERT INTO `security_events` VALUES ('1c77dd21-9713-47e8-9388-d3fb52e13d92', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:00:44');
INSERT INTO `security_events` VALUES ('1da0035b-2b64-404e-85a4-b5c15bfc4487', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 16:34:05');
INSERT INTO `security_events` VALUES ('1e31f3ca-fb6e-41f4-8b77-c80b17443c48', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 03:54:35');
INSERT INTO `security_events` VALUES ('1e3d5ca6-29e2-4875-a6e7-806068ae100a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 14:46:02');
INSERT INTO `security_events` VALUES ('1e6835e5-d479-4e33-8967-9a7d12755691', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 08:38:55');
INSERT INTO `security_events` VALUES ('1fcdd06c-ef9b-4af3-af4e-ff307421d1f6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 03:35:38');
INSERT INTO `security_events` VALUES ('202bd557-2218-412b-9ba1-e38d3514c8c2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-03 23:15:46');
INSERT INTO `security_events` VALUES ('2039b9df-55c1-4b7e-90bf-5744bebeadaa', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 01:24:56');
INSERT INTO `security_events` VALUES ('217905f5-3591-4562-8c7e-d022226e68d4', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 07:43:30');
INSERT INTO `security_events` VALUES ('21b68672-caa1-4459-b0e2-7da56a7e4f1c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 15:26:14');
INSERT INTO `security_events` VALUES ('22b4dbac-dc71-425a-9cbf-51fbfa450fb4', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-28 19:05:17');
INSERT INTO `security_events` VALUES ('22c6775f-3e3b-49fd-a310-e772f4660c58', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 04:57:11');
INSERT INTO `security_events` VALUES ('2338203b-9878-42c4-ac03-c9df54e01bd6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-07 02:51:50');
INSERT INTO `security_events` VALUES ('24b63063-68f5-4dc5-8f0c-00618d9852dd', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 03:52:06');
INSERT INTO `security_events` VALUES ('250228b8-b6eb-4bd4-b6c0-3c77434ab737', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 17:36:58');
INSERT INTO `security_events` VALUES ('250fa155-8d0c-482e-ace7-1fbaadff05e6', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: ad341798-0ef6-4225-856b-a3f428148231\"}', '2026-11-24 05:21:03');
INSERT INTO `security_events` VALUES ('2527588c-8d62-4a61-bd72-36ea79fcb6eb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 13:23:45');
INSERT INTO `security_events` VALUES ('268f0252-2bd0-4d8d-8d86-a706e6673ba5', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-12 02:48:44');
INSERT INTO `security_events` VALUES ('26984448-870e-4f28-9dcb-61b314263a2a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 0903f55a-25b4-40c4-8083-b43c418cc250\"}', '2026-12-09 22:55:19');
INSERT INTO `security_events` VALUES ('273396d7-bc48-4ce3-abf3-0f7467aaf61e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 04:10:11');
INSERT INTO `security_events` VALUES ('2972ae8f-fc13-419f-966b-89f22111b3e2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 04:35:35');
INSERT INTO `security_events` VALUES ('29eaeaae-c89b-43f3-9e81-ee75ceb8db1e', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 07:08:18');
INSERT INTO `security_events` VALUES ('29ff7df8-844e-4b62-b53d-0b8ba1747a95', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 00:58:33');
INSERT INTO `security_events` VALUES ('2a09fb44-a963-40a6-83fc-e9f6ff87b2d6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:16:45');
INSERT INTO `security_events` VALUES ('2a52f30d-1f02-4431-bbe3-5dad97343b32', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_FAILED', NULL, NULL, NULL, '{\"status\":\"FAILURE\",\"details\":\"Mật khẩu không chính xác. Số lần thử: 1\"}', '2026-11-28 19:04:37');
INSERT INTO `security_events` VALUES ('2b8206cb-6571-4a94-b8f7-12d2680e97d2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 18:51:55');
INSERT INTO `security_events` VALUES ('2caa555b-8459-42f8-99a4-ca12d3505357', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 06:47:42');
INSERT INTO `security_events` VALUES ('2cd9a690-6aad-461f-8883-4371a3b7cf35', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 17:31:53');
INSERT INTO `security_events` VALUES ('2d1a0a56-daaf-4125-a4f8-beb6637c78c6', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 06:57:26');
INSERT INTO `security_events` VALUES ('2f0fdc72-7ab5-44ef-83eb-b6044fcbde7f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 02:15:45');
INSERT INTO `security_events` VALUES ('2f2d4283-ea5a-49b5-9a08-7fb10326f830', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:14:15');
INSERT INTO `security_events` VALUES ('2ff36bf8-c7b7-4854-8810-be5fc79b6b9c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Thu hồi toàn bộ phiên do đổi mật khẩu\"}', '2026-12-10 04:03:35');
INSERT INTO `security_events` VALUES ('30549e0b-8fc7-4bbd-a3ea-7b162adc8144', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: dabfe3cc-7e9e-4b44-9737-c6cfe0fb2a42\",\"status\":\"ALERT\"}', '2026-12-09 02:08:35');
INSERT INTO `security_events` VALUES ('307505ac-8909-44d9-8ec0-aa8c741fb137', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:25:18');
INSERT INTO `security_events` VALUES ('3093f33a-9a58-43f1-af0f-c8fd5a1f5b11', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-30 15:19:42');
INSERT INTO `security_events` VALUES ('30a95032-0d31-4cc5-9cce-a255646ff750', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 655fdb21-260b-4369-96a6-40d333d42a61\"}', '2026-12-09 06:03:48');
INSERT INTO `security_events` VALUES ('3110b4f8-53e7-4569-94a3-4c77cdb131a0', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:07:16');
INSERT INTO `security_events` VALUES ('317d319c-0ab7-4db0-9fb9-2caed7e516fa', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 02:34:09');
INSERT INTO `security_events` VALUES ('32c3a4b4-59b2-49ea-8470-d6219993fd6a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 16:40:57');
INSERT INTO `security_events` VALUES ('32c3da44-e1cf-4b4f-850f-9095cf711491', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 19:14:04');
INSERT INTO `security_events` VALUES ('33882b54-9284-46e9-aa0d-cbcac5a12949', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 00:20:46');
INSERT INTO `security_events` VALUES ('34343b17-2095-4f3e-8eab-c09ec320507c', 'f1a5c220-7b6e-4d90-8f13-26b0e6c98a20', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin khoá tài khoản: aa\"}', '2026-11-24 07:45:45');
INSERT INTO `security_events` VALUES ('344f0a38-3711-42b9-9996-b9bf8ccaf2d0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 13:16:12');
INSERT INTO `security_events` VALUES ('349b45ee-879b-4ef3-a10b-bd7f65502fe9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 20:05:35');
INSERT INTO `security_events` VALUES ('34bd28ef-d4f6-4160-b884-b2496491ed95', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 21:48:56');
INSERT INTO `security_events` VALUES ('35796318-2aee-445e-9746-b9b562d7152a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 2daa2adc-26c4-4980-96f9-5834d853b10a\",\"status\":\"ALERT\"}', '2026-12-01 15:04:57');
INSERT INTO `security_events` VALUES ('3621140d-f5c1-4e2d-8d6d-86d78f6f43f4', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_FAILED', NULL, NULL, NULL, '{\"details\":\"Mật khẩu không chính xác. Số lần thử: 1\",\"status\":\"FAILURE\"}', '2026-12-06 17:14:14');
INSERT INTO `security_events` VALUES ('36e792ea-25aa-4a7d-9eda-35fa04e9c2f1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:15:12');
INSERT INTO `security_events` VALUES ('37889edd-b1e3-4bfe-bc8f-5ee9961aa1b5', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 02:42:15');
INSERT INTO `security_events` VALUES ('378fb712-6c77-4789-8d0e-977bc66f7442', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 03:44:53');
INSERT INTO `security_events` VALUES ('37a21d57-21fa-48db-b3e9-5313955ea390', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 00:55:45');
INSERT INTO `security_events` VALUES ('37a85cb3-c577-4989-9a3a-3b8914b6d7b2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: c57b2359-c9ce-4609-bb44-ab222ab1304e\"}', '2026-11-22 20:03:02');
INSERT INTO `security_events` VALUES ('37b058ff-5002-4d20-aa9a-baf5c440d5c1', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 17:53:52');
INSERT INTO `security_events` VALUES ('382e15e0-225b-4fc9-a7e8-fa276589cdd3', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-03 23:15:57');
INSERT INTO `security_events` VALUES ('3965aabe-7000-4e74-8548-668aa932d222', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 5ff45754-6e2a-426e-a07c-9c69f4641022\"}', '2026-12-09 04:20:24');
INSERT INTO `security_events` VALUES ('3a0dfa9e-dbc0-4155-9c6f-b6935752f4dc', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b79aa83e-d9db-4821-98d5-e59057ed98d2\"}', '2026-11-22 11:56:24');
INSERT INTO `security_events` VALUES ('3a495d31-073a-4a85-b7db-cc7d920cd940', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 00:22:47');
INSERT INTO `security_events` VALUES ('3a4e2263-0ba4-4c06-803f-630f04ac1a15', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 01:52:17');
INSERT INTO `security_events` VALUES ('3b680cd7-4ce1-4e11-abcb-9a15f0cb93e8', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 01:42:56');
INSERT INTO `security_events` VALUES ('3c41c0b2-3f9d-403a-9888-3e05e446a506', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: f4c7bde4-1521-4d4f-874c-3e362e50022e\"}', '2026-12-09 03:20:46');
INSERT INTO `security_events` VALUES ('3c6a5881-69d6-41cc-8d11-28b70aaf46cc', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-28 19:04:26');
INSERT INTO `security_events` VALUES ('3cc5906d-dc00-4a9b-9dec-1a0893e6ef40', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-06 12:52:03');
INSERT INTO `security_events` VALUES ('3e3da0c9-d009-4d87-8df3-fcd62b941f07', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 03:55:27');
INSERT INTO `security_events` VALUES ('3ea4fd70-86e6-4c36-b553-02609d50ff50', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 08:41:02');
INSERT INTO `security_events` VALUES ('3eab968f-42b4-439f-9410-d6e49198b83f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 3b820471-5929-426b-9d5b-7806c609509c\"}', '2026-12-01 17:45:09');
INSERT INTO `security_events` VALUES ('3efe11c1-feac-415b-aa40-332b902ec9ee', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 13:17:16');
INSERT INTO `security_events` VALUES ('3f2a22f0-f9db-401d-ad49-100d699c989e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-07 02:52:39');
INSERT INTO `security_events` VALUES ('3f6a506e-125c-4e60-be41-7370e4b0fcce', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'ADMIN_ACCOUNT_LOCKED', NULL, NULL, NULL, '{\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: ACTIVE; Trạng thái mới: LOCKED; Lý do: Khoá\",\"status\":\"SUCCESS\"}', '2026-11-23 08:39:41');
INSERT INTO `security_events` VALUES ('405dec38-32e0-41d8-a48e-4f28f63ef4b8', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:08:11');
INSERT INTO `security_events` VALUES ('40ee221a-d9b7-4a56-8aa4-8721b7560bbd', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 17:54:19');
INSERT INTO `security_events` VALUES ('4184b628-b593-4b05-b4ba-37710fce6a24', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-23 08:54:55');
INSERT INTO `security_events` VALUES ('42aa9543-b1cb-43b0-ade2-ee1c290eec20', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 00:22:20');
INSERT INTO `security_events` VALUES ('430b2d52-0839-4038-aa83-ab5b6fb5a446', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: df63177c-a2ed-4f32-ac56-8f9e448cc3ca\"}', '2026-12-09 22:04:09');
INSERT INTO `security_events` VALUES ('4348b5a4-fd43-40dd-8a42-4a815cb0c1eb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 372c39b0-bbd7-4a9e-b312-cd31b06c4e74\"}', '2026-12-09 06:19:41');
INSERT INTO `security_events` VALUES ('434df8ad-e1a4-4fbd-9a42-d63a917bbe3f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 17:57:28');
INSERT INTO `security_events` VALUES ('43bb04d0-d855-4296-9e96-1f7588008224', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 00:54:48');
INSERT INTO `security_events` VALUES ('44e00b27-f5a6-499c-b9d2-b7ece0fe8c18', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:13:05');
INSERT INTO `security_events` VALUES ('44f17dfd-9b15-4b4e-8822-20b35ac160fd', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:47:56');
INSERT INTO `security_events` VALUES ('47d65f28-fec1-43cf-a767-015c7689bde2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: ee7a6498-26c9-4729-b20f-6c364260e7d6\",\"status\":\"ALERT\"}', '2026-12-01 23:47:16');
INSERT INTO `security_events` VALUES ('47e74ebd-7aa2-474e-be60-13ff850b499b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 12:22:41');
INSERT INTO `security_events` VALUES ('47f67569-cdc6-47b1-b08c-f97615b15cec', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:47:29');
INSERT INTO `security_events` VALUES ('48119ba3-ac18-439c-b590-e3ee4abfea09', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:13:37');
INSERT INTO `security_events` VALUES ('48770619-ab12-4b62-8e46-903fe8aedc0c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 08:07:07');
INSERT INTO `security_events` VALUES ('48a69377-c9f6-4d9b-82bd-b997587d397b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 01:13:28');
INSERT INTO `security_events` VALUES ('48e96bc3-44b9-45af-b7ef-f0098b49ccb7', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-06 12:59:03');
INSERT INTO `security_events` VALUES ('496a649f-a9af-4953-8e6e-cf62dde1e413', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 01:47:47');
INSERT INTO `security_events` VALUES ('4a240647-5b54-4240-924c-cbf25d88c2ea', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 03:17:55');
INSERT INTO `security_events` VALUES ('4b52e43d-96d6-4ded-b338-5a3763342a54', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 17:51:00');
INSERT INTO `security_events` VALUES ('4bcf81e0-3dbc-46bc-853e-638789bafbaa', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 15:05:41');
INSERT INTO `security_events` VALUES ('4c797dc1-1588-4b62-a9aa-a392a8ddbea3', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 07:14:39');
INSERT INTO `security_events` VALUES ('4d141f1e-f061-4a34-8f4e-b83b18a16949', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 03:37:21');
INSERT INTO `security_events` VALUES ('4de4f881-5d7b-4986-bbc1-d64b50375f6b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'ADMIN_ACCOUNT_UNLOCKED', NULL, NULL, NULL, '{\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: LOCKED; Trạng thái mới: ACTIVE; Lý do: Tại\",\"status\":\"SUCCESS\"}', '2026-11-23 08:47:18');
INSERT INTO `security_events` VALUES ('4e5e3d0f-d1b4-49e8-8cee-578cd2cb2b17', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 00:48:39');
INSERT INTO `security_events` VALUES ('4ef6089e-724b-496f-b851-da3d428ea8ce', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 10:53:00');
INSERT INTO `security_events` VALUES ('4f505259-9125-4ac0-a20a-fb60b7c557fe', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 05:44:09');
INSERT INTO `security_events` VALUES ('50ca6494-eb25-40c7-b769-b49288c0d5f5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 18:59:06');
INSERT INTO `security_events` VALUES ('52182f03-4615-48e1-bda8-384a80a03140', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 8917c744-f38a-4d2a-ab62-578d1526a7d5\"}', '2026-11-23 18:31:08');
INSERT INTO `security_events` VALUES ('53f75815-7313-4242-bfd0-18f1c4345438', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-07 02:52:00');
INSERT INTO `security_events` VALUES ('55547e1e-d657-4bc1-886d-e3bd395f1800', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 42953392-bd3b-46c4-b336-fad919fea478\",\"status\":\"ALERT\"}', '2026-12-10 03:30:24');
INSERT INTO `security_events` VALUES ('55cb4d8d-bc77-4641-a53f-e64da061b6f0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:22:54');
INSERT INTO `security_events` VALUES ('56866de5-61e8-4b71-84fb-f8e8c916b092', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 17:47:54');
INSERT INTO `security_events` VALUES ('5704163f-b1a5-4f9e-a4b8-8aea97f93734', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"details\":\"Thu hồi toàn bộ phiên do đặt lại mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:55:35');
INSERT INTO `security_events` VALUES ('573865df-4776-447a-a420-5a750149a62f', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-17 17:12:45');
INSERT INTO `security_events` VALUES ('584ea13e-a9b3-4c45-a6c5-40362d8e9153', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 01:09:12');
INSERT INTO `security_events` VALUES ('588f0fc5-70f0-4172-bbbe-2fc21b7e9303', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 09:55:22');
INSERT INTO `security_events` VALUES ('5989b694-96e0-44bc-8108-fb423c0fd7cb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 27e010e3-001e-4018-8cc5-d868cc6c43f8\"}', '2026-11-23 03:56:06');
INSERT INTO `security_events` VALUES ('5a51cfa3-69a6-468c-af67-25db762e8131', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:18:31');
INSERT INTO `security_events` VALUES ('5af60934-d50e-44c8-8528-257303137fdf', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 07:08:09');
INSERT INTO `security_events` VALUES ('5d0a71f9-defd-4156-b19c-f120d565893f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b6799267-b081-487c-90e3-381ae3cdb856\",\"status\":\"ALERT\"}', '2026-12-01 15:26:02');
INSERT INTO `security_events` VALUES ('5d419469-85d2-4b1f-8be7-a816197be3a3', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 16:38:26');
INSERT INTO `security_events` VALUES ('5eec21ad-5716-4ae1-a5e4-c21c939e2949', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 04:17:40');
INSERT INTO `security_events` VALUES ('5f1d832c-c301-41fe-ab0d-ed117e101157', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:23:47');
INSERT INTO `security_events` VALUES ('5f95eb90-88f8-4bc0-9b8a-b7582edf8347', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 07:04:30');
INSERT INTO `security_events` VALUES ('60559b6e-512e-4536-918a-f0f06aeeb74b', NULL, NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 02:42:03');
INSERT INTO `security_events` VALUES ('60f1e300-4ff4-406d-968e-aff3d9d9fb66', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 21:49:06');
INSERT INTO `security_events` VALUES ('60fa467e-e398-4166-a2e1-35725991dbeb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:49:06');
INSERT INTO `security_events` VALUES ('61aaea4c-be84-404c-a33e-87470f51857d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 00:32:21');
INSERT INTO `security_events` VALUES ('62056f94-b0bc-40b6-a4a3-0b844b1def37', 'f1a5c220-7b6e-4d90-8f13-26b0e6c98a20', NULL, 'ADMIN_ACCOUNT_LOCKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: ACTIVE; Trạng thái mới: LOCKED; Lý do: aa\"}', '2026-11-24 07:45:45');
INSERT INTO `security_events` VALUES ('6279cd5f-1f79-42b6-875d-ec6fbba222cd', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 17:52:05');
INSERT INTO `security_events` VALUES ('62f1fbd1-799f-44e5-b71b-313dfa47e340', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 10:40:13');
INSERT INTO `security_events` VALUES ('63763b8f-ef34-467c-b404-2bde220f7413', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin khoá tài khoản: dđ\"}', '2026-11-23 18:41:21');
INSERT INTO `security_events` VALUES ('63f09e2c-860a-4e9f-89ea-17307c90ac61', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:18:27');
INSERT INTO `security_events` VALUES ('647fafd7-496a-4034-bf97-1e2a515104c3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 11:43:00');
INSERT INTO `security_events` VALUES ('64be1e5c-881c-4264-8800-e8d357274714', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 15:04:53');
INSERT INTO `security_events` VALUES ('66847d01-4b99-4f91-b668-cc03482fdb33', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:18:41');
INSERT INTO `security_events` VALUES ('6714c899-3e8c-46a5-88e4-369a325ef501', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:13:02');
INSERT INTO `security_events` VALUES ('6717671c-9a56-48a7-a0fc-8996cb46aa18', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-23 18:42:30');
INSERT INTO `security_events` VALUES ('67bb27e8-1076-49a1-8e57-90911ca819dc', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-23 18:41:48');
INSERT INTO `security_events` VALUES ('6b20a2d4-4957-4131-90ef-98e9ab6aaec1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-28 19:04:53');
INSERT INTO `security_events` VALUES ('6b862df1-88a8-45f7-92e4-bc4729b488ec', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 05:16:21');
INSERT INTO `security_events` VALUES ('6baeb897-8ac8-4135-9de7-5568cbd70ba2', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 09:13:34');
INSERT INTO `security_events` VALUES ('6cc9f861-3894-48ee-887c-8cd225801f92', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-28 18:44:02');
INSERT INTO `security_events` VALUES ('6d6e1642-0ba8-4cd5-97f7-985ad7fd77f9', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: d4ca59c0-32ab-4aee-ba90-478ce709b2bb\",\"status\":\"ALERT\"}', '2026-11-23 08:39:13');
INSERT INTO `security_events` VALUES ('6ed7942c-763d-442e-858b-0d57dbc906df', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 01:20:59');
INSERT INTO `security_events` VALUES ('6f52330c-141e-46d5-aeb2-72510fc837bb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 03:57:08');
INSERT INTO `security_events` VALUES ('6f8fafd1-64ba-4bcf-9d03-c42c1713af66', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 10:40:02');
INSERT INTO `security_events` VALUES ('6fcaa354-f59b-4e89-8fee-d16aa75b3041', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 1b2cb902-6b00-4679-aac8-08b42511bb08\",\"status\":\"ALERT\"}', '2026-12-02 03:35:26');
INSERT INTO `security_events` VALUES ('703bf5d0-6700-43f8-be36-6da27fd2ccd0', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 10:57:14');
INSERT INTO `security_events` VALUES ('70752b53-0d64-493f-8653-9280631d9d38', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b41b3358-b267-4336-a56c-be7ef6b2993d\"}', '2026-11-23 07:11:48');
INSERT INTO `security_events` VALUES ('709b065a-6560-402b-9fd1-2720e72b401a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 03:55:35');
INSERT INTO `security_events` VALUES ('70ac88aa-4667-4928-9811-0049ab7ea703', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 09:12:14');
INSERT INTO `security_events` VALUES ('70cf688e-ab2b-4dab-a1e4-07102c1e1607', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-17 15:45:36');
INSERT INTO `security_events` VALUES ('70f11661-3318-4084-8f20-ccf2c7f2d7f9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 14:06:26');
INSERT INTO `security_events` VALUES ('747660e2-6a19-4b68-bf36-a71c1e0e9e85', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 07:04:47');
INSERT INTO `security_events` VALUES ('74c6eb86-30b1-4cec-a67b-426dcaffbfd4', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 02:36:01');
INSERT INTO `security_events` VALUES ('74e40bbc-ef23-482a-8088-79ec520aea2b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b94c9d13-0dd3-46aa-95be-f32ad2de0d42\"}', '2026-11-22 11:32:24');
INSERT INTO `security_events` VALUES ('754f26f9-dd25-4496-b9f4-c5e3fdab5028', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 19:18:48');
INSERT INTO `security_events` VALUES ('762d3136-d939-4687-a4f0-8cae8ecf8691', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-03 23:33:11');
INSERT INTO `security_events` VALUES ('7630034e-bf30-404c-b147-e74dc8474251', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện dùng lại Refresh Token đã hết hạn/thu hồi ID: c594f0f7-b269-4131-9294-c9cfbf104cd3\"}', '2026-11-20 20:33:17');
INSERT INTO `security_events` VALUES ('772aa396-17ec-4c8c-b622-9ca725ef6017', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_OTP_REQUESTED', NULL, NULL, NULL, '{\"details\":\"Gửi mã OTP quên mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:57:44');
INSERT INTO `security_events` VALUES ('77b2b514-30b0-40c7-a968-5820d9365e8f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 03:37:12');
INSERT INTO `security_events` VALUES ('78703e44-971f-4d64-bbd1-2bba67c95be6', '39411a71-7a66-4f03-9263-9db7245eb1d9', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 01:14:57');
INSERT INTO `security_events` VALUES ('78724de7-77ab-4cb0-80c7-4849a095acf6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 00:47:13');
INSERT INTO `security_events` VALUES ('793ca3a0-f767-4fd0-ad58-d0efe47c9010', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 02:58:13');
INSERT INTO `security_events` VALUES ('79a9bd4e-6a94-40e2-a86c-91628ea17180', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 04:04:15');
INSERT INTO `security_events` VALUES ('7a658fa4-cde0-4b71-bb69-41f33aba550d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 03:37:30');
INSERT INTO `security_events` VALUES ('7aedda12-ba24-46de-bab9-8de542754087', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 00:32:57');
INSERT INTO `security_events` VALUES ('7b9d8aa9-cc12-4544-8f82-02b70ebbf590', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\",\"status\":\"SUCCESS\"}', '2026-11-24 07:08:06');
INSERT INTO `security_events` VALUES ('7baa5d7b-af14-4502-82a7-c6aa54796618', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-10 01:58:57');
INSERT INTO `security_events` VALUES ('7bb69e71-f739-4383-a492-75ff3e7e962a', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-12 01:09:54');
INSERT INTO `security_events` VALUES ('7c22b673-0252-4770-b346-c99b7da525e5', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 17:40:35');
INSERT INTO `security_events` VALUES ('7c58a9bd-891f-40b7-bba3-d56c5884ed06', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Thu hồi toàn bộ phiên do đổi mật khẩu\"}', '2026-12-10 04:04:02');
INSERT INTO `security_events` VALUES ('7c97230b-c0ff-4c64-8bf8-abb581bd1f18', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 18:51:47');
INSERT INTO `security_events` VALUES ('7d8af88d-2ed8-49cb-bf09-f0490d5ed83c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 05:21:16');
INSERT INTO `security_events` VALUES ('7e1c2078-9fdc-46e2-81dd-6ecfb1aec0e2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 17:41:28');
INSERT INTO `security_events` VALUES ('7f02ba98-bcb2-4702-89d0-bcfde6fc8eed', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 06:14:20');
INSERT INTO `security_events` VALUES ('7fbfc586-9e60-41bf-8319-d81f6863e742', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 10:40:32');
INSERT INTO `security_events` VALUES ('80ba2d53-3f65-4b34-a9d3-df50100031e5', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 06:57:11');
INSERT INTO `security_events` VALUES ('80bc35f7-027e-4a1d-b960-132523cee72b', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-28 18:42:48');
INSERT INTO `security_events` VALUES ('81c79794-f6db-4f2c-b654-afbee9b45fc6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:17:34');
INSERT INTO `security_events` VALUES ('8206a4b1-59d7-43e4-a5c4-4f99db41bdfe', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-12 00:55:49');
INSERT INTO `security_events` VALUES ('827d78eb-9160-4e67-944e-e7a8021eef06', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 13:42:30');
INSERT INTO `security_events` VALUES ('82e58a7a-00de-454b-bcd7-7a61d2498e46', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 01:48:19');
INSERT INTO `security_events` VALUES ('8355a76a-0109-432c-8d47-c4ddcba60c97', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 01:25:10');
INSERT INTO `security_events` VALUES ('836da90b-70ef-4d7f-a3ca-0801594443bb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:05:12');
INSERT INTO `security_events` VALUES ('8405b87d-7a3e-4848-9371-6d824830d48e', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_OTP_REQUESTED', NULL, NULL, NULL, '{\"details\":\"Gửi mã OTP quên mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:55:03');
INSERT INTO `security_events` VALUES ('84236814-7859-4b83-ad32-abd0b5242425', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 01:59:09');
INSERT INTO `security_events` VALUES ('84d1eadd-2051-4be2-804f-584c2d976473', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 23:29:44');
INSERT INTO `security_events` VALUES ('84e9383f-9e18-41eb-9d3f-58ed280ff9cc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"details\":\"Admin khoá tài khoản: Khoá\",\"status\":\"SUCCESS\"}', '2026-11-23 08:39:41');
INSERT INTO `security_events` VALUES ('85239367-60fe-4410-9703-bbf123e58e03', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: cec81f3a-9bd4-4076-ba7d-8fe3e3c5fd46\"}', '2026-12-06 15:45:39');
INSERT INTO `security_events` VALUES ('853d3c1a-8d80-4561-bca7-a953e0cae03f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 08:43:38');
INSERT INTO `security_events` VALUES ('856b9c17-7700-4b9c-a82f-805982a29b60', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-02 08:39:00');
INSERT INTO `security_events` VALUES ('85aa0539-3960-4e52-8946-ed39410fae92', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 68269f86-ed5b-4667-b5a4-ed3fb8998be9\",\"status\":\"ALERT\"}', '2026-11-23 08:54:28');
INSERT INTO `security_events` VALUES ('86c6d715-f85c-4122-9429-fba3e26fcd95', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-19 17:28:08');
INSERT INTO `security_events` VALUES ('882d30a8-dd47-48d1-8902-b1f16249fd94', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-30 15:40:20');
INSERT INTO `security_events` VALUES ('88f53714-1cdf-4b55-b5a3-d1fddb7ae5ca', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 06:20:09');
INSERT INTO `security_events` VALUES ('892daee7-565f-44fc-93a1-7e6506ca9852', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_OTP_FAILED', NULL, NULL, NULL, '{\"details\":\"Nhập sai OTP lần 1\",\"status\":\"FAILURE\"}', '2026-12-12 00:58:14');
INSERT INTO `security_events` VALUES ('8944b371-e698-4e46-8f10-63499773869c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 79a4cdda-ec3a-474c-bd83-c13fd30fcf17\"}', '2026-11-24 03:51:49');
INSERT INTO `security_events` VALUES ('895fb90f-91d6-4efd-801f-ec3e153398cb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-19 18:17:48');
INSERT INTO `security_events` VALUES ('8b0e2dbf-7a56-4941-a3a8-fe57fd5f4f0f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 5a83a931-608b-4ff3-ae1f-32e008bbefb0\"}', '2026-12-04 01:12:54');
INSERT INTO `security_events` VALUES ('8b2537bc-35cf-46b4-ac31-c675cddf9796', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 1ca31645-6ee0-4906-8d1a-bafee82c79a6\"}', '2026-12-09 03:49:22');
INSERT INTO `security_events` VALUES ('8c2618cb-e825-4a5e-92b3-6b1ea6416dba', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: e80ae436-90de-4e24-845e-90d4ba75a460\"}', '2026-12-10 00:20:08');
INSERT INTO `security_events` VALUES ('8c8e0a1b-079f-498c-aac1-4cf9ed1b82cb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 05:44:18');
INSERT INTO `security_events` VALUES ('8d5514d6-db60-4e0d-be0e-7a386ec3e0b7', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 07:47:19');
INSERT INTO `security_events` VALUES ('8d6eaf6a-8376-433a-bbde-7130a4697f15', '69dba26d-cf24-4768-b581-176c3c45cae9', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 01:52:26');
INSERT INTO `security_events` VALUES ('8e04c7b2-c56d-4f5f-b6a1-d571919ff18b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 03:20:52');
INSERT INTO `security_events` VALUES ('8ed7ddec-1370-4f8c-8d77-0a65077061b5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:15:18');
INSERT INTO `security_events` VALUES ('8ff2a383-ebb9-430d-96c5-ee27b251e66e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 17:17:02');
INSERT INTO `security_events` VALUES ('90f566e4-2b5e-469d-b574-960052bf4761', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: addb938b-3d42-4487-a9b0-f1e41fa07f13\"}', '2026-12-09 06:51:24');
INSERT INTO `security_events` VALUES ('911c632a-73d1-4972-af65-989352f72c98', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 19:18:42');
INSERT INTO `security_events` VALUES ('93a584c6-1431-4f61-bf69-e3897bf16381', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 04:36:07');
INSERT INTO `security_events` VALUES ('94a8c413-ec7b-45bd-aaba-bd36504873f9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-02 01:13:20');
INSERT INTO `security_events` VALUES ('9548373c-b9de-4356-b5e9-d414a88da4f1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-07 02:52:48');
INSERT INTO `security_events` VALUES ('956b5803-0ae4-4a54-871b-639ff95b5757', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 09:54:25');
INSERT INTO `security_events` VALUES ('95a76f8e-854b-4166-b950-33aab61dd5f0', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 13:16:04');
INSERT INTO `security_events` VALUES ('95c420fb-7f00-46a8-acbc-cd317b07e51d', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-12 02:48:54');
INSERT INTO `security_events` VALUES ('968ed788-803a-465f-8947-d32a196c76ca', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 18:56:57');
INSERT INTO `security_events` VALUES ('96b9b91f-2612-462b-ae20-7ab826d91bd4', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng xuất thành công\"}', '2026-11-21 16:41:52');
INSERT INTO `security_events` VALUES ('96de69bd-d58a-49b3-b3d0-07e64df0364a', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 02:33:55');
INSERT INTO `security_events` VALUES ('9727de72-7239-4726-85cb-ea18325a28fe', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 03:45:46');
INSERT INTO `security_events` VALUES ('97858a68-39dd-4ed0-8714-8d88561a311f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 03:18:39');
INSERT INTO `security_events` VALUES ('98b61d22-792a-44ae-9ec5-e4c02f6fca77', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 16:43:15');
INSERT INTO `security_events` VALUES ('98c81c96-7c53-45f1-91cc-471edcb63833', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-21 18:16:39');
INSERT INTO `security_events` VALUES ('992e0041-8100-4269-8472-a0b3de47a5f6', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b79aa83e-d9db-4821-98d5-e59057ed98d2\"}', '2026-11-22 11:56:24');
INSERT INTO `security_events` VALUES ('99a36a21-299b-4361-a30d-7a937391b6bd', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-03 23:17:14');
INSERT INTO `security_events` VALUES ('99f22369-6254-47b0-bd3a-2f0556152911', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 07:21:51');
INSERT INTO `security_events` VALUES ('9a20f1a8-b4df-48f1-9df4-596a8c67b71f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-20 20:18:06');
INSERT INTO `security_events` VALUES ('9ab6d58d-3a84-4ce4-959d-c77496d27210', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:18:45');
INSERT INTO `security_events` VALUES ('9aca889b-d2f2-4417-9a00-59b0d0f50aa0', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-23 11:53:14');
INSERT INTO `security_events` VALUES ('9c10dd39-efdb-41d4-bfaf-cf0ba9e1f4af', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 01:05:05');
INSERT INTO `security_events` VALUES ('9d33b546-78a9-42ae-87a8-33ba6e9e66b1', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện dùng lại Refresh Token đã hết hạn/thu hồi ID: c594f0f7-b269-4131-9294-c9cfbf104cd3\"}', '2026-11-20 20:33:17');
INSERT INTO `security_events` VALUES ('9e0df5c4-c3c1-411c-873c-c681d9317ffa', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 23:11:30');
INSERT INTO `security_events` VALUES ('9e3461c4-e68f-445b-a2b1-74cd0a9788d5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 04:20:32');
INSERT INTO `security_events` VALUES ('9ed390d4-6316-4cf4-bd77-2ebab41e7707', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:11:58');
INSERT INTO `security_events` VALUES ('9ee0d891-e051-45db-8419-d3b2679fbfb6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 01:24:49');
INSERT INTO `security_events` VALUES ('9f07818f-f4b8-4a75-8732-3386f73b06fb', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:17:45');
INSERT INTO `security_events` VALUES ('9f1e96ee-2728-4af3-be8d-3e50210a5ae6', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-06 13:04:00');
INSERT INTO `security_events` VALUES ('9f7872ed-af1b-4415-afc3-b2e84cc89ce1', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 01:43:41');
INSERT INTO `security_events` VALUES ('a025aaf8-e39b-43a9-bb75-3450b29f7fa8', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 17:35:01');
INSERT INTO `security_events` VALUES ('a1817891-4b40-40be-908b-d67ec66287d7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 00:32:34');
INSERT INTO `security_events` VALUES ('a31b1677-738a-4bc0-872b-d83f8834fe66', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 22:55:26');
INSERT INTO `security_events` VALUES ('a395b993-add1-4c00-95ad-5e9690f9e978', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 19:01:25');
INSERT INTO `security_events` VALUES ('a3eef48c-66db-415c-b7f8-e691a1962e01', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-10 03:54:25');
INSERT INTO `security_events` VALUES ('a4b38354-3e50-4b27-9999-936612aa3708', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: d7758cdb-d948-47ed-b913-12bcf9782028\",\"status\":\"ALERT\"}', '2026-12-04 03:44:43');
INSERT INTO `security_events` VALUES ('a569c458-4481-49ac-aca9-f404214de573', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'ADMIN_ACCOUNT_LOCKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: ACTIVE; Trạng thái mới: LOCKED; Lý do: dđ\"}', '2026-11-23 18:41:21');
INSERT INTO `security_events` VALUES ('a56f75ab-3224-4424-a2f8-eead7c3caaab', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đặt lại mật khẩu thành công qua OTP\",\"status\":\"SUCCESS\"}', '2026-12-12 00:55:35');
INSERT INTO `security_events` VALUES ('a766a4bf-a2f4-4e42-aa69-751d39f63c98', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 04:03:44');
INSERT INTO `security_events` VALUES ('a775d64c-c549-45bb-8471-b31a249a32b2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 13:23:57');
INSERT INTO `security_events` VALUES ('a92a72af-391c-40cc-8fd4-5444ebc7404b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-20 20:17:30');
INSERT INTO `security_events` VALUES ('a9cf7c41-d0ee-48cf-957c-7b27db884dc2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 13:42:40');
INSERT INTO `security_events` VALUES ('ab00c63f-7261-434a-9db8-142b91c293fc', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:09:00');
INSERT INTO `security_events` VALUES ('ab1b3ed7-4cf9-47ab-84c6-c0c126e73662', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-28 18:54:52');
INSERT INTO `security_events` VALUES ('ab42281c-b8eb-45fb-8368-5d28952316f1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-02 01:10:24');
INSERT INTO `security_events` VALUES ('abf55d87-afd8-444d-b8f1-f6cffb2aa4a7', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 06:03:59');
INSERT INTO `security_events` VALUES ('ac096666-a7dd-4edb-b42b-f2851458eb33', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-04 00:22:27');
INSERT INTO `security_events` VALUES ('ad67ce0e-dd99-4304-9eec-214f0c87c11c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 19:13:48');
INSERT INTO `security_events` VALUES ('ada288c2-984a-45e7-8d5f-a0336f8bf374', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 962f5c15-a2f8-4455-90c5-10f34e55ba9d\",\"status\":\"ALERT\"}', '2026-12-06 15:05:35');
INSERT INTO `security_events` VALUES ('aeb5f1d0-341b-4511-972b-5446655a132e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-09 02:54:02');
INSERT INTO `security_events` VALUES ('b0f21ee5-cb66-4ce3-8ccb-0ec4721bc3ed', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"details\":\"Thu hồi toàn bộ phiên do đặt lại mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:58:25');
INSERT INTO `security_events` VALUES ('b27cb296-09e9-41ae-9ce7-f629b4cff9f4', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 02:34:12');
INSERT INTO `security_events` VALUES ('b2e29eca-3c90-4840-ad01-020a36a7b842', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-30 16:21:46');
INSERT INTO `security_events` VALUES ('b30c0d0b-2c7c-4565-b94b-1d26fa318a4a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 10:02:38');
INSERT INTO `security_events` VALUES ('b34e6f40-211c-4b75-9c41-8e9432717e22', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 04:43:49');
INSERT INTO `security_events` VALUES ('b37fdfe4-6c99-4571-9efc-07809815f689', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'ADMIN_ACCOUNT_LOCKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: ACTIVE; Trạng thái mới: LOCKED; Lý do: Nhận viên tạm nghỉ\"}', '2026-11-23 10:41:30');
INSERT INTO `security_events` VALUES ('b3c058b4-919b-454f-be43-767a41ab0376', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: cb8dde09-015a-4f19-9f7c-c1cebf00a052\"}', '2026-11-22 18:53:56');
INSERT INTO `security_events` VALUES ('b4839bd6-51db-4e2b-b422-ea2762d8286e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 07:14:48');
INSERT INTO `security_events` VALUES ('b4fcd16c-611c-4f66-ba9d-25713fbde96d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-06 13:22:07');
INSERT INTO `security_events` VALUES ('b544889d-4d41-4545-b30f-c28fbbbcb80c', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin khoá tài khoản: Nhận viên tạm nghỉ\"}', '2026-11-23 10:41:30');
INSERT INTO `security_events` VALUES ('b55fd5a8-146b-4604-ad87-86189e72f9b7', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 02:17:35');
INSERT INTO `security_events` VALUES ('b56224d9-c05d-40c7-8eb1-0285aba88eae', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 01:24:35');
INSERT INTO `security_events` VALUES ('b6023a32-6a17-458e-8c92-fa929d2dbfda', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 16:38:36');
INSERT INTO `security_events` VALUES ('b7693fd6-6f76-4d19-afe4-2ee316af5979', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-30 13:34:23');
INSERT INTO `security_events` VALUES ('b8828283-4c12-4208-b649-a2073037b89c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 20:04:11');
INSERT INTO `security_events` VALUES ('b89d0418-0b2e-466f-a0a0-222f657372e2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 07c2683d-6d26-4ad8-9e5f-81bc20bb4dc3\"}', '2026-11-23 18:13:56');
INSERT INTO `security_events` VALUES ('b9fce463-7300-4001-873b-1d5a3264c640', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng xuất thành công\"}', '2026-11-20 20:17:45');
INSERT INTO `security_events` VALUES ('ba2ab144-4779-43c1-9d29-84aab7b5c63d', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 17:52:14');
INSERT INTO `security_events` VALUES ('bb9ba5a0-9e2d-489f-9072-fdfbfe550225', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 13:40:35');
INSERT INTO `security_events` VALUES ('bc4ed3b2-4451-45e6-8077-e3da97fc436c', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-28 18:43:13');
INSERT INTO `security_events` VALUES ('bcac3950-8df0-4f0f-97d3-e0b04ae63885', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-09 02:11:48');
INSERT INTO `security_events` VALUES ('bd904c71-c231-4314-8f0f-3d1f6b19def8', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 03:49:29');
INSERT INTO `security_events` VALUES ('bde05628-74e1-46a3-8a69-124009251156', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 15:56:59');
INSERT INTO `security_events` VALUES ('be1dd307-0232-43b1-b24b-36d74b5449e5', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-03 23:17:22');
INSERT INTO `security_events` VALUES ('be2b4575-2d2c-40ab-b0cf-562f80c787ec', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 02:23:48');
INSERT INTO `security_events` VALUES ('be68dba1-3de5-434a-90b8-e604eca1f8bc', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-17 14:58:55');
INSERT INTO `security_events` VALUES ('bf01d7d2-4163-4643-bcfd-4dd9d35b8978', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 03:41:00');
INSERT INTO `security_events` VALUES ('bf3db3b1-883a-4998-a563-fe2359d6b56e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-09 02:08:46');
INSERT INTO `security_events` VALUES ('c239101e-dfee-4e24-a6ab-8b053a46986e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 03:18:03');
INSERT INTO `security_events` VALUES ('c2bcf822-62c4-47be-8168-642f2bb7f690', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-10 03:30:39');
INSERT INTO `security_events` VALUES ('c341f8f5-abe0-4cf2-8e27-cb8dccaccb27', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:23:41');
INSERT INTO `security_events` VALUES ('c352820f-1e6b-4a9b-9e01-8a8777e0b3be', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 16:24:55');
INSERT INTO `security_events` VALUES ('c35abe60-552a-47b2-857f-87fe9c3e4675', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 17:33:07');
INSERT INTO `security_events` VALUES ('c3e50843-c8f5-4381-a432-c3de6669b4fb', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 05:06:22');
INSERT INTO `security_events` VALUES ('c412cd1d-5cf1-47a5-b1c5-20f2a5a90560', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 17:45:45');
INSERT INTO `security_events` VALUES ('c431375c-abca-43aa-8c4f-bb9d8650bd3d', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 22:40:03');
INSERT INTO `security_events` VALUES ('c4454476-a539-43d9-b2ce-d39095f5c07c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-06 13:00:02');
INSERT INTO `security_events` VALUES ('c59028a3-2780-4aad-a1d5-347fcc2bb5cf', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-28 18:56:14');
INSERT INTO `security_events` VALUES ('c5ea28e6-c3c4-49da-a685-726c9921ec15', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:05:44');
INSERT INTO `security_events` VALUES ('c81b22cf-b474-4ae4-81c9-9bc260c33bd0', '39411a71-7a66-4f03-9263-9db7245eb1d9', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 01:52:05');
INSERT INTO `security_events` VALUES ('c85a791e-8112-4efc-a764-f5c718410a7b', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 02:05:23');
INSERT INTO `security_events` VALUES ('c8b50618-e6a8-4acf-a95c-4fb98d7e8e52', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-17 15:27:47');
INSERT INTO `security_events` VALUES ('ca20ef83-5856-4342-8648-e7eb13c8c3a5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 02:34:09');
INSERT INTO `security_events` VALUES ('ca251e9b-baca-440d-be3b-f3c61316947a', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'PASSWORD_RESET_OTP_REQUESTED', NULL, NULL, NULL, '{\"details\":\"Gửi mã OTP quên mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:56:11');
INSERT INTO `security_events` VALUES ('cb293022-f5a8-4d48-9709-3c925a91340f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 03:07:33');
INSERT INTO `security_events` VALUES ('cd211007-092c-43b5-a4c2-4d2388faff1b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 10:57:24');
INSERT INTO `security_events` VALUES ('cd51e9e7-0311-4478-ab87-42dec7055bf5', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: b8c7008f-aa01-49fd-9175-712947964e70\"}', '2026-12-09 23:11:23');
INSERT INTO `security_events` VALUES ('cea1425d-6414-421c-aacc-9b793fa1a46e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 16:28:34');
INSERT INTO `security_events` VALUES ('cfc44806-035a-4531-a254-e479b7befc95', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: fb715dd8-6a84-4a66-86b6-ccfa55b28518\"}', '2026-12-09 01:08:10');
INSERT INTO `security_events` VALUES ('d0672f7a-f1c9-4ce3-81ec-ac1958586de9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 16:32:06');
INSERT INTO `security_events` VALUES ('d1a7e0fc-9e78-4f06-b342-c0a57cff4944', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-07 02:58:32');
INSERT INTO `security_events` VALUES ('d1bd8865-b8ad-4bd9-982c-1f75772685bd', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 15:05:12');
INSERT INTO `security_events` VALUES ('d1d1ed05-f43e-4d25-b378-0a0ae8004eec', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 00:35:58');
INSERT INTO `security_events` VALUES ('d23ffb31-1fba-401e-920b-5166ed032dcd', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 09:09:47');
INSERT INTO `security_events` VALUES ('d2fcbdbf-9d85-47cf-aad4-eb552f30d56c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:25:58');
INSERT INTO `security_events` VALUES ('d3c13404-2a4f-4186-9206-ed942f6da71c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 23:06:04');
INSERT INTO `security_events` VALUES ('d3df4a91-6244-4df9-8990-61737691fe34', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 18:31:35');
INSERT INTO `security_events` VALUES ('d5d81216-e1c8-4b1f-abe8-93a1f76d2666', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 18:15:53');
INSERT INTO `security_events` VALUES ('d61e7272-3b06-4ce6-af75-10580504fd8a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 17:14:05');
INSERT INTO `security_events` VALUES ('d6dee396-d686-411d-815a-d5938f1451f4', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 14:46:10');
INSERT INTO `security_events` VALUES ('d71321d6-bba1-4d74-81ef-68f5425722c8', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 04:10:19');
INSERT INTO `security_events` VALUES ('d7729ebe-d3ce-444c-8426-c3241430762f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 10:00:16');
INSERT INTO `security_events` VALUES ('d7915083-123d-42a3-81fd-b06f1aefe5e7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 19:01:19');
INSERT INTO `security_events` VALUES ('d7b710b4-34d8-4e2f-8a13-aabb84636f21', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 06:35:57');
INSERT INTO `security_events` VALUES ('d7d34528-a450-4c70-af6c-f981596be769', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:13:29');
INSERT INTO `security_events` VALUES ('d83d03a8-0371-45fa-991d-ec2faffdb089', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện dùng lại Refresh Token đã hết hạn/thu hồi ID: 3491faa8-8762-42b7-baec-ed2164b04fb2\"}', '2026-11-22 10:04:19');
INSERT INTO `security_events` VALUES ('d90db35f-1ef3-4e96-a045-e45c420825f5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 01:12:25');
INSERT INTO `security_events` VALUES ('d92fcbc9-3b5a-427a-bb38-0569cc0a01d8', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 84af4f5f-c607-43fd-b40c-774b5c075c43\"}', '2026-12-09 22:20:04');
INSERT INTO `security_events` VALUES ('d9775d84-17be-4e16-a268-84e8fbb60fb9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 01:22:48');
INSERT INTO `security_events` VALUES ('d9de4e0c-93b5-418c-9de2-60a67c9ef677', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: baf710fc-6a06-49a2-b4d1-fb1a0935e0ea\",\"status\":\"ALERT\"}', '2026-12-06 13:47:56');
INSERT INTO `security_events` VALUES ('d9e8df3a-ca98-4851-b0c7-b25dd87014bf', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 18:59:14');
INSERT INTO `security_events` VALUES ('da2a4c87-ea39-4f32-9b99-f7e64217e41c', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-24 07:04:58');
INSERT INTO `security_events` VALUES ('da492273-530c-494c-b9c4-25c8b5609a21', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-01 13:40:44');
INSERT INTO `security_events` VALUES ('da81615c-847c-45d3-a9f9-10bcfaeae4f9', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-09 02:27:01');
INSERT INTO `security_events` VALUES ('dab417cc-f5bd-4e2c-bddd-4c6a677eab84', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:25:10');
INSERT INTO `security_events` VALUES ('daedcf86-de31-49f6-a49d-787eeb2f6fae', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"details\":\"Thu hồi toàn bộ phiên do đặt lại mật khẩu\",\"status\":\"SUCCESS\"}', '2026-12-12 00:56:49');
INSERT INTO `security_events` VALUES ('dba4e6da-d1d0-4474-8550-55418909af93', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 7eca285e-1596-465e-a878-cc1a4c91bafb\"}', '2026-11-23 04:33:01');
INSERT INTO `security_events` VALUES ('dbe170e0-237d-4546-a954-b3c3313c4907', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 02:05:13');
INSERT INTO `security_events` VALUES ('dc3b0b07-3663-478e-8167-2ed022537e30', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 22:04:18');
INSERT INTO `security_events` VALUES ('dcd0d596-0743-4a83-8f71-2aae5e5a9c6f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 3ffebfc5-d6e4-4aaf-8a4c-e7cb0816ae62\"}', '2026-12-09 06:35:24');
INSERT INTO `security_events` VALUES ('dd1c2120-449d-4202-9ff1-dec1dea93294', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 6c0aae80-06cb-449d-b426-e311e1b47bc9\"}', '2026-12-09 01:24:26');
INSERT INTO `security_events` VALUES ('dde1e819-d2ff-43d7-8085-f4de6c8665df', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 18:53:04');
INSERT INTO `security_events` VALUES ('de083924-3a58-43ad-b6ff-770515818b20', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 06:57:04');
INSERT INTO `security_events` VALUES ('de2c5dee-5d2a-4d32-b3f9-29eefb1b0dba', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 22:24:53');
INSERT INTO `security_events` VALUES ('df5ceccd-6fe6-4bd3-928a-b716a3625a0f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 18:02:06');
INSERT INTO `security_events` VALUES ('e031e08e-6e9c-4c58-b1b5-a2fb86708ed0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-06 12:59:55');
INSERT INTO `security_events` VALUES ('e0f81f82-78e4-422b-abb9-d13496edc833', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 02:16:19');
INSERT INTO `security_events` VALUES ('e1290142-5091-4ecb-824f-f9a8b1423fd7', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 601e3e1d-e9f7-48e3-863e-17f1615fcd4d\",\"status\":\"ALERT\"}', '2026-12-02 08:38:41');
INSERT INTO `security_events` VALUES ('e14f557e-1c16-43e2-b101-c5dc60540b64', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 18e87879-6986-4092-91b9-5e43a9e06b45\"}', '2026-11-23 04:51:30');
INSERT INTO `security_events` VALUES ('e1c9e9d6-83d5-4e1d-9c46-e1c3a07a0063', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 19:38:01');
INSERT INTO `security_events` VALUES ('e2880a83-57f3-4146-a423-bc94287fd343', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-10 02:23:42');
INSERT INTO `security_events` VALUES ('e45ed16c-d843-426a-93b8-6e9f93d2d99e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-03 23:33:05');
INSERT INTO `security_events` VALUES ('e50168a4-14bc-4940-ad01-c341a212739d', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'ADMIN_ACCOUNT_UNLOCKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: LOCKED; Trạng thái mới: ACTIVE; Lý do: Nhân viên đi làm trở lại\"}', '2026-11-23 10:41:43');
INSERT INTO `security_events` VALUES ('e5596261-49cd-4d43-a175-7ee69963665a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-28 19:04:43');
INSERT INTO `security_events` VALUES ('e6390278-6779-4468-a80e-0859705b84ec', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 17:54:11');
INSERT INTO `security_events` VALUES ('e75935cb-5933-428f-9a85-6b15c228995b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 04:43:39');
INSERT INTO `security_events` VALUES ('e8873486-0921-41ae-9622-0a90893e4902', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-12 00:33:08');
INSERT INTO `security_events` VALUES ('e89cd849-1699-43e1-bd1a-fe6b090aca8b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-09 02:34:02');
INSERT INTO `security_events` VALUES ('e8c5dfcc-c8e9-4a70-9731-aa7869620f90', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-11-28 18:42:36');
INSERT INTO `security_events` VALUES ('e8d48b8e-152e-4105-9269-d535be4aa7f9', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:21:56');
INSERT INTO `security_events` VALUES ('e8dc3052-404c-4bb1-a141-7c5f54003804', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 05:04:59');
INSERT INTO `security_events` VALUES ('e8e357a0-e619-4845-be5f-1ae7a99e5f21', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-11-23 16:29:26');
INSERT INTO `security_events` VALUES ('e9403f92-7f6b-4845-b6ff-6c5ec529950f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-02 08:39:10');
INSERT INTO `security_events` VALUES ('ea222723-d48b-4fa2-885f-9674e676563f', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-04 01:18:53');
INSERT INTO `security_events` VALUES ('eb7301a8-0a91-40e0-802f-71aa7a400811', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 13:48:04');
INSERT INTO `security_events` VALUES ('eb76af53-8665-4f19-8eab-48fdec90b70d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-04 01:18:21');
INSERT INTO `security_events` VALUES ('ec9adbce-38da-4240-9480-4a8c6716bf15', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-24 03:40:36');
INSERT INTO `security_events` VALUES ('ecd16bef-1d75-48b6-842d-de51abbf09b1', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', NULL, 'ADMIN_ACCOUNT_UNLOCKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Admin ID: 1540e71d-4390-450e-885c-71921b6b9f3b; Trạng thái cũ: LOCKED; Trạng thái mới: ACTIVE; Lý do: aaa\"}', '2026-11-23 18:42:00');
INSERT INTO `security_events` VALUES ('ed0eef0c-e186-4ad3-b5d2-0f366f83b19e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 14:45:58');
INSERT INTO `security_events` VALUES ('eeb98b1d-3a66-4206-ae7b-ff81917c921e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 11:42:47');
INSERT INTO `security_events` VALUES ('efd9e3fc-69e4-4e73-8ba4-28cd5e154109', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 765a17dc-6d61-474d-8d54-4d9820e21bfa\",\"status\":\"ALERT\"}', '2026-11-24 06:55:37');
INSERT INTO `security_events` VALUES ('efe73d91-d47d-4cba-8bf8-d8409d0fda1a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 3f17c14b-9a34-462d-a9de-50352a7e7b04\",\"status\":\"ALERT\"}', '2026-12-09 02:26:53');
INSERT INTO `security_events` VALUES ('f060d5f7-8bbb-4439-8968-2a18d58b6edc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 20:04:01');
INSERT INTO `security_events` VALUES ('f0957b39-4eed-45d4-8a6e-37c55094eef9', 'f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-24 07:46:26');
INSERT INTO `security_events` VALUES ('f1074296-7a22-4da9-9ed9-96d2ad0acabe', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 16:33:55');
INSERT INTO `security_events` VALUES ('f19a06be-05d9-4c29-89cc-5ee27d9e4f91', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng xuất thành công\"}', '2026-11-22 18:56:47');
INSERT INTO `security_events` VALUES ('f3176fc7-4299-41a3-b194-151b4b268c9b', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-17 14:27:15');
INSERT INTO `security_events` VALUES ('f363c9af-eb1f-4756-9547-44e75e3aa732', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'SESSIONS_REVOKED', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Quản trị viên thay đổi vai trò hoặc quyền truy cập\"}', '2026-11-23 11:52:41');
INSERT INTO `security_events` VALUES ('f46e4fa8-8f05-47b1-baab-224a99b0bd24', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-11-24 06:55:41');
INSERT INTO `security_events` VALUES ('f52e3362-87ab-4f93-8ab3-e90dffd754cc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:25:51');
INSERT INTO `security_events` VALUES ('f5741488-16b7-4626-9df1-0bd442b36d1d', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 0b314892-45b1-4997-b3c3-a5bb4aa0f067\",\"status\":\"ALERT\"}', '2026-11-23 16:45:39');
INSERT INTO `security_events` VALUES ('f5f988fb-1549-4bd5-8fa2-f018cde617de', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-04 03:45:39');
INSERT INTO `security_events` VALUES ('f6fb2aaa-c63e-4f46-a16d-ed86f13832b8', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-20 20:39:11');
INSERT INTO `security_events` VALUES ('f71e2e5c-c02e-4d0b-a96a-0493469da052', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-10 02:07:36');
INSERT INTO `security_events` VALUES ('f746f1f6-364c-4f72-9c10-527037412e95', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 17:50:50');
INSERT INTO `security_events` VALUES ('f866894b-4699-4749-942d-e75509309a99', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-10 02:07:27');
INSERT INTO `security_events` VALUES ('f89e1cc2-e93a-4cf4-870c-560f1658ff44', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng xuất thành công\"}', '2026-11-22 08:40:53');
INSERT INTO `security_events` VALUES ('f8aa4f54-aa84-4c2e-ae66-0981c10a42c6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 14:06:18');
INSERT INTO `security_events` VALUES ('f8ed3819-2be5-462a-8418-6f241a769a1a', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\",\"status\":\"SUCCESS\"}', '2026-12-06 19:16:47');
INSERT INTO `security_events` VALUES ('f8f662f6-ebdb-412a-9944-4148d7521eed', '25b5b383-b077-46af-bf9b-e4bd17258d31', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 09:55:10');
INSERT INTO `security_events` VALUES ('f9453542-fc45-4598-a74f-44a88ce1877e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-02 08:45:45');
INSERT INTO `security_events` VALUES ('fa81bb40-be7e-4b7a-8307-3c90f0cc4fca', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-01 23:00:35');
INSERT INTO `security_events` VALUES ('fb78b144-de7f-4110-90f7-e44f298092d6', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-09 00:52:55');
INSERT INTO `security_events` VALUES ('fba8b829-dec7-4ac5-9f4f-d96103cf43ce', '69dba26d-cf24-4768-b581-176c3c45cae9', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-12 01:55:03');
INSERT INTO `security_events` VALUES ('fbf9831c-1dcc-40bd-ac64-f222fb307783', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng xuất thành công\"}', '2026-12-01 03:07:11');
INSERT INTO `security_events` VALUES ('fc2981ad-f344-48a4-992b-d73a6b4620c3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-30 14:31:22');
INSERT INTO `security_events` VALUES ('fc7a259e-82e5-46f6-9e0c-87da1f4cae99', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_FAILED', NULL, NULL, NULL, '{\"status\":\"FAILURE\",\"details\":\"Mật khẩu không chính xác. Số lần thử: 1\"}', '2026-11-28 18:55:28');
INSERT INTO `security_events` VALUES ('fc8fbf76-30f8-4434-b257-f2332e479cb2', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-23 06:44:15');
INSERT INTO `security_events` VALUES ('fcccf886-ec87-4e28-990b-744225b4c165', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-22 11:31:40');
INSERT INTO `security_events` VALUES ('fcfd3478-a30e-4337-a421-7a617b7e4654', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\",\"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-12-01 03:19:00');
INSERT INTO `security_events` VALUES ('fda5c658-7823-4ce4-9b0c-cbf13faa4e3e', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\", \"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: ba1e82b1-4e0a-4148-9e1f-5df43a402c51\"}', '2026-11-22 19:13:28');
INSERT INTO `security_events` VALUES ('fde001ce-2859-4e79-bce4-10d1f98841b0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGIN_SUCCESS', NULL, NULL, NULL, '{\"status\":\"SUCCESS\", \"details\":\"Đăng nhập thành công từ IP: 0:0:0:0:0:0:0:1\"}', '2026-11-16 03:45:51');
INSERT INTO `security_events` VALUES ('fe43116b-3721-4905-91fe-cada8f5b7536', '1540e71d-4390-450e-885c-71921b6b9f3b', NULL, 'REPLAY_ATTACK_DETECTED', NULL, NULL, NULL, '{\"status\":\"ALERT\",\"details\":\"Phát hiện sử dụng lại Refresh Token thuộc family: 9bf5851a-768b-48bf-9347-cdf936bfa6b9\"}', '2026-12-09 22:39:55');
INSERT INTO `security_events` VALUES ('fe635a35-25a8-466c-9b34-7a22a70f3067', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', NULL, 'LOGOUT', NULL, NULL, NULL, '{\"details\":\"Đăng xuất thành công\",\"status\":\"SUCCESS\"}', '2026-12-06 19:13:41');

-- ----------------------------
-- Table structure for serial_numbers
-- ----------------------------
DROP TABLE IF EXISTS `serial_numbers`;
CREATE TABLE `serial_numbers`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `variant_id` bigint NOT NULL,
  `serial_number` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('IN_STOCK','RESERVED','SOLD','RETURNED','WARRANTY','REPAIR','DAMAGED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IN_STOCK',
  `sold_at` datetime NULL DEFAULT NULL,
  `warranty_start_date` date NULL DEFAULT NULL,
  `warranty_end_date` date NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `receipt_line_id` bigint NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `serial_number`(`serial_number` ASC) USING BTREE,
  UNIQUE INDEX `uq_serial_numbers_id_variant`(`id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `idx_serial_numbers_variant`(`variant_id` ASC) USING BTREE,
  INDEX `fk_serial_numbers_receipt_line`(`receipt_line_id` ASC) USING BTREE,
  INDEX `idx_serial_variant_status`(`variant_id` ASC, `status` ASC) USING BTREE,
  CONSTRAINT `fk_serial_numbers_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_serial_warranty_dates` CHECK (`warranty_end_date` is null or `warranty_start_date` is null or `warranty_end_date` >= `warranty_start_date`)
) ENGINE = InnoDB AUTO_INCREMENT = 51 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of serial_numbers
-- ----------------------------
INSERT INTO `serial_numbers` VALUES (1, 1, 'CAS-GMWBZ5000-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (2, 1, 'CAS-GMWBZ5000-0002', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (3, 2, 'CAS-GAV01-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (4, 3, 'CAS-EFK100-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (5, 4, 'CAS-A130-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (6, 5, 'CAS-DWN5600-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:22', '2026-11-02 00:10:22', NULL);
INSERT INTO `serial_numbers` VALUES (7, 6, 'DW-SHEFFIELD-BLACK-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `serial_numbers` VALUES (8, 7, 'DW-SHEFFIELD-BROWN-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `serial_numbers` VALUES (9, 8, 'DW-MELROSE-ROSEGOLD-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `serial_numbers` VALUES (10, 9, 'DW-MELROSE-SILVER-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:29', '2026-11-02 00:10:29', NULL);
INSERT INTO `serial_numbers` VALUES (11, 10, 'SEIKO-SRPD55-BRACELET-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `serial_numbers` VALUES (12, 11, 'SEIKO-SRPD55-SILICONE-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `serial_numbers` VALUES (13, 12, 'SEIKO-SRPB43-STEEL-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `serial_numbers` VALUES (14, 13, 'SEIKO-SRPB43-LEATHER-0001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:10:32', '2026-11-02 00:10:32', NULL);
INSERT INTO `serial_numbers` VALUES (15, 14, 'CIT-BM7100-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (16, 15, 'CIT-BM7100-002', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (17, 16, 'CIT-NY0040-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (18, 17, 'CIT-NY0040-002', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (19, 18, 'CIT-FE1081-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (20, 19, 'TIS-PRX-BLUE-001', 'SOLD', '2026-12-09 00:58:55', '2026-12-09', '2028-12-09', '2026-11-02 00:59:16', '2026-12-09 01:00:56', NULL);
INSERT INTO `serial_numbers` VALUES (21, 20, 'TIS-PRX-GREEN-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (22, 21, 'TIS-PRX35-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (23, 22, 'TIS-PRX35-002', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (24, 23, 'TIS-LELOCLE-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (25, 24, 'ORI-BAM-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (26, 25, 'ORI-BAM-002', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (27, 26, 'ORI-MAKO-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (28, 27, 'HAM-KHAKI-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (29, 28, 'HAM-SCUBA-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (30, 29, 'GS-SNOW-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (31, 30, 'SEI-KIN-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (32, 31, 'ORI-SUN-001', 'SOLD', '2026-12-04 01:22:07', '2026-12-04', '2027-12-04', '2026-11-02 00:59:16', '2026-12-04 01:25:03', NULL);
INSERT INTO `serial_numbers` VALUES (33, 32, 'CAS-EDF-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (34, 33, 'CIT-TIT-001', 'SOLD', '2026-12-06 13:36:42', '2026-12-06', '2027-12-06', '2026-11-02 00:59:16', '2026-12-06 13:52:20', NULL);
INSERT INTO `serial_numbers` VALUES (35, 34, 'TIS-BEL-001', 'RESERVED', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-12-06 15:05:53', NULL);
INSERT INTO `serial_numbers` VALUES (36, 35, 'SEI-P60-001', 'SOLD', '2026-12-06 13:08:49', '2026-12-06', '2027-12-06', '2026-11-02 00:59:16', '2026-12-06 13:11:42', NULL);
INSERT INTO `serial_numbers` VALUES (37, 36, 'ORI-STA-001', 'RESERVED', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-12-06 13:17:39', NULL);
INSERT INTO `serial_numbers` VALUES (38, 37, 'CIT-LAN-001', 'SOLD', '2026-12-02 08:46:08', '2026-12-04', '2027-12-04', '2026-11-02 00:59:16', '2026-12-04 00:22:41', NULL);
INSERT INTO `serial_numbers` VALUES (39, 38, 'GS-ELE-001', 'IN_STOCK', NULL, NULL, NULL, '2026-11-02 00:59:16', '2026-11-02 00:59:16', NULL);
INSERT INTO `serial_numbers` VALUES (40, 35, 'SEI-P60-002', 'IN_STOCK', NULL, NULL, NULL, '2026-12-02 01:16:04', '2026-12-02 01:17:57', NULL);
INSERT INTO `serial_numbers` VALUES (41, 35, 'SEI-P60-003', 'IN_STOCK', NULL, NULL, NULL, '2026-12-02 01:16:24', '2026-12-02 01:16:24', NULL);
INSERT INTO `serial_numbers` VALUES (42, 31, 'ORI-SUN-003', 'IN_STOCK', NULL, NULL, NULL, '2026-12-04 02:19:10', '2026-12-04 02:45:50', NULL);
INSERT INTO `serial_numbers` VALUES (43, 31, 'ORI-SUN-004', 'IN_STOCK', NULL, NULL, NULL, '2026-12-04 02:19:28', '2026-12-04 02:45:50', NULL);
INSERT INTO `serial_numbers` VALUES (44, 36, 'ORI-STA-002', 'IN_STOCK', NULL, NULL, NULL, '2026-12-06 16:35:18', '2026-12-09 02:35:42', NULL);
INSERT INTO `serial_numbers` VALUES (45, 36, 'ORI-STA-003', 'IN_STOCK', NULL, NULL, NULL, '2026-12-06 16:35:43', '2026-12-06 16:35:43', NULL);
INSERT INTO `serial_numbers` VALUES (46, 44, 'ORI-RF-QA-001', 'IN_STOCK', NULL, NULL, NULL, '2026-12-09 06:17:00', '2026-12-09 06:17:00', NULL);
INSERT INTO `serial_numbers` VALUES (47, 44, 'ORI-RF-QA-002', 'IN_STOCK', NULL, NULL, NULL, '2026-12-09 06:17:00', '2026-12-09 06:17:00', NULL);
INSERT INTO `serial_numbers` VALUES (48, 31, 'ORI-SUN-005', 'IN_STOCK', NULL, NULL, NULL, '2026-12-09 06:17:00', '2026-12-09 06:17:00', NULL);
INSERT INTO `serial_numbers` VALUES (49, 31, 'ORI-SUN-006', 'IN_STOCK', NULL, NULL, NULL, '2026-12-09 06:17:00', '2026-12-09 06:17:00', NULL);
INSERT INTO `serial_numbers` VALUES (50, 31, 'ORI-SUN-007', 'IN_STOCK', NULL, NULL, NULL, '2026-12-09 06:17:00', '2026-12-09 06:17:00', NULL);

-- ----------------------------
-- Table structure for shipments
-- ----------------------------
DROP TABLE IF EXISTS `shipments`;
CREATE TABLE `shipments`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'GHN',
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `tracking_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `client_order_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider_status` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `service_id` int NOT NULL,
  `service_type_id` int NULL DEFAULT NULL,
  `shipping_fee` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `cod_amount` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `insurance_value` decimal(15, 2) NOT NULL DEFAULT 0.00,
  `weight` int NOT NULL,
  `length` int NOT NULL,
  `width` int NOT NULL,
  `height` int NOT NULL,
  `expected_delivery_at` datetime NULL DEFAULT NULL,
  `picked_up_at` datetime NULL DEFAULT NULL,
  `delivered_at` datetime NULL DEFAULT NULL,
  `returned_at` datetime NULL DEFAULT NULL,
  `cancelled_at` datetime NULL DEFAULT NULL,
  `provider_response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  `failure_reason` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `active_order_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci GENERATED ALWAYS AS (case when `status` in ('CANCELLED','CREATE_FAILED') then NULL else `order_id` end) STORED NULL,
  `pending_operation` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `request_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `operation_started_at` datetime NULL DEFAULT NULL,
  `last_synced_at` datetime NULL DEFAULT NULL,
  `version` bigint NOT NULL DEFAULT 0,
  `consecutive_not_found` int NOT NULL DEFAULT 0,
  `reconciliation_attempts` int NOT NULL DEFAULT 0,
  `last_reconciliation_at` datetime NULL DEFAULT NULL,
  `next_reconciliation_at` datetime NULL DEFAULT NULL,
  `last_reconciliation_error` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `manual_review_required` tinyint(1) NOT NULL DEFAULT 0,
  `reconciliation_note` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reconciliation_resolved_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reconciliation_resolved_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_shipments_client_code`(`provider` ASC, `client_order_code` ASC) USING BTREE,
  UNIQUE INDEX `uq_shipments_tracking`(`provider` ASC, `tracking_code` ASC) USING BTREE,
  UNIQUE INDEX `uq_shipments_active_order`(`active_order_id` ASC) USING BTREE,
  INDEX `idx_shipments_order`(`order_id` ASC) USING BTREE,
  INDEX `idx_shipments_status`(`status` ASC) USING BTREE,
  CONSTRAINT `fk_shipments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_shipments_dimensions` CHECK (`weight` > 0 and `length` > 0 and `width` > 0 and `height` > 0),
  CONSTRAINT `chk_shipments_amount` CHECK (`shipping_fee` >= 0 and `cod_amount` >= 0 and `insurance_value` >= 0),
  CONSTRAINT `chk_shipments_status` CHECK (`status` in ('PENDING','CREATING','CREATED','CREATE_FAILED','RECONCILIATION_REQUIRED','CANCELLING','PICKING_UP','PICKED_UP','IN_TRANSIT','DELIVERING','DELIVERED','DELIVERY_FAILED','RETURNING','RETURNED','CANCELLED')),
  CONSTRAINT `chk_shipments_pending_operation` CHECK (`pending_operation` is null or `pending_operation` in ('CREATE','CANCEL'))
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shipments
-- ----------------------------
INSERT INTO `shipments` VALUES ('10c13fe0-32e9-4429-889e-515d057ddfec', 'cf88ec2f-06d3-4ff9-a917-aa31758b2cbb', 'GHN', 'DELIVERED', 'LY63NK', 'HL-8c5396f5defa4a9f9520271e1972cb08', 'delivered', 53322, 2, 80850.00, 0.00, 1870000.00, 500, 20, 15, 10, '2026-12-07 23:59:59', '2026-12-09 01:50:22', '2026-12-09 01:52:12', NULL, NULL, '{\"order_code\":\"LY63NK\",\"client_order_code\":\"HL-8c5396f5defa4a9f9520271e1972cb08\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', 'Conflicting GHN shipment status: ready_to_pick', '2026-12-06 16:35:54', '2026-12-09 02:35:29', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-8c5396f5defa4a9f9520271e1972cb08\",\"to_name\":\"Đơn\",\"to_phone\":\"0978121918\",\"to_address\":\"12 Hoà\",\"to_ward_code\":\"550804\",\"to_district_id\":1576,\"service_id\":53322,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1870000,\"cod_amount\":0,\"content\":\"HORLOGE - ORD-20261206-87407E8A30D743D78A1A38BEB2D6121E\",\"items\":[{\"name\":\"Orient Star Retrograde SDE00002W0\",\"code\":\"ORI-STAR-RETROGRADE\",\"quantity\":1,\"price\":1870000}]}', NULL, '2026-12-09 02:35:29', 563, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('1b7a63aa-87b1-4d1a-a596-ac48b92f181d', '11f0b8f8-beb9-4f0a-8f83-9c0a9b4d6826', 'GHN', 'RETURNED', 'LY6V3V', 'HL-bc396195f6f549598af6398e2a8d6374', 'returned', 53322, 2, 113000.00, 19653000.00, 5000000.00, 900, 20, 15, 20, '2026-12-08 23:59:59', '2026-12-04 02:21:49', NULL, '2026-12-04 02:40:02', NULL, '{\"order_code\":\"LY6V3V\",\"client_order_code\":\"HL-bc396195f6f549598af6398e2a8d6374\",\"status\":\"returned\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', NULL, '2026-12-04 02:19:48', '2026-12-04 02:40:02', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-bc396195f6f549598af6398e2a8d6374\",\"to_name\":\"Test đơn\",\"to_phone\":\"0978124165\",\"to_address\":\"56 Đường số 2\",\"to_ward_code\":\"180904\",\"to_district_id\":1763,\"service_id\":53322,\"weight\":900,\"length\":20,\"width\":15,\"height\":20,\"insurance_value\":5000000,\"cod_amount\":19653000,\"content\":\"HORLOGE - ORD-20261204-6180FA5BAECD45F0B380A2AD173DE595\",\"items\":[{\"name\":\"Orient Sun & Moon Gen 3 FAK00002S0\",\"code\":\"ORI-SUNMOON-GEN3-WHITE\",\"quantity\":2,\"price\":9770000}]}', NULL, '2026-12-04 02:40:02', 9, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('2fb11b39-e7a7-411b-9fe6-77dc6d9d0101', 'afeda528-7d9f-4503-8228-c731689ebf87', 'GHN', 'CANCELLED', 'LYVY8T', 'HL-c0e22db433884bf0a4a16169b21cb2a8', 'cancel', 53321, 2, 78900.00, 15198900.00, 5000000.00, 500, 20, 15, 10, '2026-12-04 23:59:59', NULL, NULL, NULL, '2026-12-02 03:38:59', '{\"order_code\":\"LYVY8T\",\"client_order_code\":\"\",\"status\":\"cancel\",\"service_id\":53321,\"service_type_id\":2,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"cod_amount\":15198900,\"insurance_value\":5000000,\"leadtime\":\"2026-12-04T16:59:59Z\",\"created_date\":\"2026-12-01T20:33:50.738Z\",\"updated_date\":\"2026-12-01T20:34:38.959Z\"}', NULL, '2026-12-02 03:38:09', '2026-12-02 03:39:18', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-c0e22db433884bf0a4a16169b21cb2a8\",\"to_name\":\"Như\",\"to_phone\":\"0989121417\",\"to_address\":\"13 Toà A\",\"to_ward_code\":\"40505\",\"to_district_id\":1530,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":5000000,\"cod_amount\":15198900,\"content\":\"HORLOGE - ORD-20261202-4BB5669E484E46BAA549897082DED048\",\"items\":[{\"name\":\"Citizen Promaster Land CB5034-82E\",\"code\":\"CIT-PROMASTER-LAND-RADIO\",\"quantity\":1,\"price\":15120000}]}', NULL, '2026-12-02 03:39:18', 5, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('3e6eb8c4-b6fa-4625-89e1-cc215a0d9038', '48d91d7f-8535-4dac-8b06-31f8f1fa615c', 'GHN', 'DELIVERED', 'LY6VCP', 'HL-de309e83211a486d883512d65ffce94a', 'delivered', 53322, 2, 107500.00, 0.00, 5000000.00, 500, 20, 15, 10, '2026-12-08 23:59:59', '2026-12-04 01:22:07', '2026-12-04 01:25:03', NULL, NULL, '{\"order_code\":\"LY6VCP\",\"client_order_code\":\"HL-de309e83211a486d883512d65ffce94a\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', NULL, '2026-12-04 01:19:18', '2026-12-04 01:25:03', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-de309e83211a486d883512d65ffce94a\",\"to_name\":\"Tiến\",\"to_phone\":\"0979121516\",\"to_address\":\"12 Hoa Thơm\",\"to_ward_code\":\"620902\",\"to_district_id\":2170,\"service_id\":53322,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":5000000,\"cod_amount\":0,\"content\":\"HORLOGE - ORD-20261204-0C5AC9AC94CB419B8179ED7F49D1A274\",\"items\":[{\"name\":\"Orient Sun & Moon Gen 3 FAK00002S0\",\"code\":\"ORI-SUNMOON-GEN3-WHITE\",\"quantity\":1,\"price\":9770000}]}', NULL, '2026-12-04 01:25:03', 7, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('64a84cd4-9b1f-403b-9430-b2b08902f095', '30c2751c-c1a9-4635-a7c6-1cb53cbc94a8', 'GHN', 'DELIVERED', 'LY63VA', 'HL-c92e1342af1a4bcabf56ca9ef539ebfe', 'delivered', 53321, 2, 60290.00, 1338290.00, 1278000.00, 500, 20, 15, 10, '2026-12-08 23:59:59', '2026-12-06 13:08:49', '2026-12-06 13:11:42', NULL, NULL, '{\"order_code\":\"LY63VA\",\"client_order_code\":\"HL-c92e1342af1a4bcabf56ca9ef539ebfe\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', NULL, '2026-12-06 13:00:50', '2026-12-09 03:49:43', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-c92e1342af1a4bcabf56ca9ef539ebfe\",\"to_name\":\"WebHook\",\"to_phone\":\"0934512314\",\"to_address\":\"12 Đường làng Hoa\",\"to_ward_code\":\"40503\",\"to_district_id\":1530,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1278000,\"cod_amount\":1338290,\"content\":\"HORLOGE - ORD-20261206-031D94457B7D4F08B26A53FF74C9534A\",\"items\":[{\"name\":\"Seiko Presage Style 60s SRPH93J1\",\"code\":\"SEI-PRESAGE-60S-WHITE\",\"quantity\":1,\"price\":1278000}]}', NULL, '2026-12-09 03:49:43', 972, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('6feb8473-bccf-4a79-8267-4ec8848f8116', 'afeda528-7d9f-4503-8228-c731689ebf87', 'GHN', 'DELIVERED', 'LYVY8X', 'HL-03f8ce473ac64ec58068f5b81dfb6956', 'delivered', 53321, 2, 78900.00, 15198900.00, 5000000.00, 500, 20, 15, 10, '2026-12-04 23:59:59', '2026-12-02 08:46:08', '2026-12-04 00:22:41', NULL, NULL, '{\"order_code\":\"LYVY8X\",\"client_order_code\":\"HL-03f8ce473ac64ec58068f5b81dfb6956\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', NULL, '2026-12-02 03:39:11', '2026-12-04 00:22:41', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-03f8ce473ac64ec58068f5b81dfb6956\",\"to_name\":\"Như\",\"to_phone\":\"0989121417\",\"to_address\":\"13 Toà A\",\"to_ward_code\":\"40505\",\"to_district_id\":1530,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":5000000,\"cod_amount\":15198900,\"content\":\"HORLOGE - ORD-20261202-4BB5669E484E46BAA549897082DED048\",\"items\":[{\"name\":\"Citizen Promaster Land CB5034-82E\",\"code\":\"CIT-PROMASTER-LAND-RADIO\",\"quantity\":1,\"price\":15120000}]}', NULL, '2026-12-04 00:22:41', 10, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('73cc96e3-e6ee-4789-b420-802b1c671f7c', '9ad1ec09-e36e-4846-8db6-e4ea95e7e8c4', 'GHN', 'DELIVERED', 'LY63VE', 'HL-da16f6523f864378b350751e6093e881', 'delivered', 53322, NULL, 107500.00, 8927500.00, 5000000.00, 500, 20, 15, 10, '2026-12-09 23:59:59', '2026-12-06 13:36:42', '2026-12-06 13:52:19', NULL, NULL, '{\"order_code\":\"LY63VE\",\"client_order_code\":\"HL-da16f6523f864378b350751e6093e881\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', NULL, '2026-12-06 13:23:09', '2026-12-09 03:24:15', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-da16f6523f864378b350751e6093e881\",\"to_name\":\"Test 4.8\",\"to_phone\":\"0912171819\",\"to_address\":\"Hoa Thanh\",\"to_ward_code\":\"61305\",\"to_district_id\":1997,\"service_id\":53322,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":5000000,\"cod_amount\":8927500,\"content\":\"HORLOGE - ORD-20261206-89BB9F0983BC45E3A3A4A9606EB883BC\",\"items\":[{\"name\":\"Citizen Super Titanium AW1240-57L\",\"code\":\"CIT-TITANIUM-BLUE\",\"quantity\":1,\"price\":8820000}]}', NULL, '2026-12-09 03:24:15', 918, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('745065bc-96b2-4a4a-b626-2d974b77ab4d', '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 'GHN', 'RECONCILIATION_REQUIRED', NULL, 'HL-92deda1e47944259b2ac7c69039fcd51', NULL, 53321, NULL, 63250.00, 1933250.00, 1870000.00, 500, 20, 15, 10, NULL, NULL, NULL, NULL, NULL, NULL, 'GHN creation result requires reconciliation', '2026-12-06 14:59:33', '2026-12-06 15:31:29', DEFAULT, 'CREATE', '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-92deda1e47944259b2ac7c69039fcd51\",\"to_name\":\"Nhung\",\"to_phone\":\"0987121415\",\"to_address\":\"An Hoà\",\"to_ward_code\":\"40303\",\"to_district_id\":1528,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1870000,\"cod_amount\":1933250,\"content\":\"HORLOGE - ORD-20261206-BCE8515E09B54A87BF0785D030FA4D84\",\"items\":[{\"name\":\"Orient Star Retrograde SDE00002W0\",\"code\":\"ORI-STAR-RETROGRADE\",\"quantity\":1,\"price\":1870000}]}', '2026-12-06 14:59:33', NULL, 6, 5, 5, '2026-12-06 15:31:29', NULL, 'NOT_FOUND', 1, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('c2907699-619d-45a1-9ee9-7c5cf2f0ab02', '938478a1-58fd-4796-958e-d65c5d54c41a', 'GHN', 'CREATED', 'LY636P', 'HL-3df700b684e44f9993196d87b61e741d', 'ready_to_pick', 53321, 2, 66250.00, 1216250.00, 1150000.00, 500, 20, 15, 10, '2026-12-08 23:59:59', NULL, NULL, NULL, NULL, '{\"order_code\":\"LY636P\",\"client_order_code\":\"HL-3df700b684e44f9993196d87b61e741d\",\"status\":\"ready_to_pick\",\"service_id\":53321,\"service_type_id\":2,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"cod_amount\":1216250,\"insurance_value\":1150000,\"leadtime\":\"2026-12-08T16:59:59Z\",\"created_date\":\"2026-12-06T08:01:31.287Z\",\"updated_date\":\"2026-12-06T08:01:33.931Z\"}', NULL, '2026-12-06 15:05:56', '2026-12-13 03:26:05', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-3df700b684e44f9993196d87b61e741d\",\"to_name\":\"Hoa\",\"to_phone\":\"0912131418\",\"to_address\":\"Đường số 2\",\"to_ward_code\":\"610602\",\"to_district_id\":1922,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1150000,\"cod_amount\":1216250,\"content\":\"HORLOGE - ORD-20261206-BFCC7EC506654852971CC4CAC199D1F2\",\"items\":[{\"name\":\"Tissot Bellissima Small Lady T126.010.16.013.00\",\"code\":\"TIS-BELLISSIMA-LADY\",\"quantity\":1,\"price\":1150000}]}', NULL, '2026-12-13 03:26:05', 2947, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('efcc91ea-c9b7-4727-b19f-1f0eb1c4b73f', 'cb4171fa-ea14-4edf-902d-9cf2a1c2619c', 'GHN', 'DELIVERED', 'LY6E6R', 'HL-828b9d5f786f45048e9b3ddcc6346446', 'delivered', 53321, 2, 58750.00, 0.00, 1850000.00, 500, 20, 15, 10, '2026-12-12 23:59:59', '2026-12-09 00:58:55', '2026-12-09 01:00:56', NULL, NULL, '{\"order_code\":\"LY6E6R\",\"client_order_code\":\"HL-828b9d5f786f45048e9b3ddcc6346446\",\"status\":\"delivered\",\"service_id\":null,\"service_type_id\":null,\"weight\":null,\"length\":null,\"width\":null,\"height\":null,\"cod_amount\":null,\"insurance_value\":null,\"leadtime\":null,\"created_date\":null,\"updated_date\":null}', 'Conflicting GHN shipment status: ready_to_pick', '2026-12-09 00:55:44', '2026-12-13 03:26:05', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-828b9d5f786f45048e9b3ddcc6346446\",\"to_name\":\"You\",\"to_phone\":\"0912171819\",\"to_address\":\"Mường Thanh\",\"to_ward_code\":\"400603\",\"to_district_id\":1785,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1850000,\"cod_amount\":0,\"content\":\"HORLOGE - ORD-20261206-098EB40D8C3249EEB908B6AE698842D2\",\"items\":[{\"name\":\"Tissot PRX Powermatic 80 T137.407.11.041.00\",\"code\":\"TIS-PRX-AUTO-BLUE\",\"quantity\":1,\"price\":1850000}]}', NULL, '2026-12-13 03:26:05', 2480, 0, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL);
INSERT INTO `shipments` VALUES ('f0c44561-03fd-4105-862c-158b55120ed5', '3fd2ff57-55f2-4eaf-8830-17e7fbe04436', 'GHN', 'CREATE_FAILED', NULL, 'HL-c18eaffe4f6a4ecfa830f2b6b7de8aa2', NULL, 53321, NULL, 63250.00, 1933250.00, 1870000.00, 500, 20, 15, 10, NULL, NULL, NULL, NULL, NULL, NULL, 'Sandbox creation absence manually confirmed', '2026-12-06 13:17:41', '2026-12-06 14:59:24', DEFAULT, NULL, '{\"payment_type_id\":1,\"required_note\":\"CHOXEMHANGKHONGTHU\",\"client_order_code\":\"HL-c18eaffe4f6a4ecfa830f2b6b7de8aa2\",\"to_name\":\"Nhung\",\"to_phone\":\"0987121415\",\"to_address\":\"An Hoà\",\"to_ward_code\":\"40303\",\"to_district_id\":1528,\"service_id\":53321,\"weight\":500,\"length\":20,\"width\":15,\"height\":10,\"insurance_value\":1870000,\"cod_amount\":1933250,\"content\":\"HORLOGE - ORD-20261206-BCE8515E09B54A87BF0785D030FA4D84\",\"items\":[{\"name\":\"Orient Star Retrograde SDE00002W0\",\"code\":\"ORI-STAR-RETROGRADE\",\"quantity\":1,\"price\":1870000}]}', NULL, NULL, 7, 5, 5, '2026-12-06 14:48:01', NULL, 'NOT_FOUND', 0, 'Không có kết quả phù hợp với\nHL-c18eaffe4f6a4ecfa830f2b6b7de8aa2', '1540e71d-4390-450e-885c-71921b6b9f3b', '2026-12-06 14:59:24');

-- ----------------------------
-- Table structure for specifications
-- ----------------------------
DROP TABLE IF EXISTS `specifications`;
CREATE TABLE `specifications`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `data_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of specifications
-- ----------------------------
INSERT INTO `specifications` VALUES (1, 'Kích thước màn hình', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (2, 'Thời lượng pin', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (3, 'Chống sốc', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (4, 'Chức năng đặc biệt', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (5, 'Kết nối Bluetooth', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (6, 'Năng lượng mặt trời', NULL, 'TEXT', '2026-11-02 00:10:22');
INSERT INTO `specifications` VALUES (7, 'Chất liệu vỏ', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (8, 'Đường kính mặt', 'mm', 'NUMBER', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (9, 'Độ dày mặt', 'mm', 'NUMBER', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (10, 'Màu mặt số', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (11, 'Chất liệu dây', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (12, 'Màu dây', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (13, 'Mặt kính', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (14, 'Độ chống nước', 'm', 'NUMBER', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (15, 'Loại khóa', NULL, 'TEXT', '2026-11-15 00:00:00');
INSERT INTO `specifications` VALUES (16, 'Dòng máy', NULL, 'TEXT', '2026-11-21 17:21:13');
INSERT INTO `specifications` VALUES (17, 'Chất liệu kính', NULL, 'TEXT', '2026-11-21 17:21:13');
INSERT INTO `specifications` VALUES (18, 'Kháng nước', NULL, 'TEXT', '2026-11-21 17:21:13');
INSERT INTO `specifications` VALUES (19, 'Xuất xứ', NULL, 'TEXT', '2026-11-21 17:21:13');
INSERT INTO `specifications` VALUES (20, 'Tính năng', NULL, 'TEXT', '2026-11-21 17:21:13');
INSERT INTO `specifications` VALUES (21, 'Bảo hành chính hãng', NULL, 'TEXT', '2026-11-22 09:25:14');
INSERT INTO `specifications` VALUES (22, 'Loại máy', NULL, 'TEXT', '2026-11-22 09:25:14');
INSERT INTO `specifications` VALUES (23, 'Tính năng khác', NULL, 'TEXT', '2026-11-22 09:25:14');
INSERT INTO `specifications` VALUES (24, 'Xuất xứ thương hiệu', NULL, 'TEXT', '2026-11-22 09:25:14');

-- ----------------------------
-- Table structure for staff_profiles
-- ----------------------------
DROP TABLE IF EXISTS `staff_profiles`;
CREATE TABLE `staff_profiles`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `employee_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `position` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `hire_date` date NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_staff_user_id`(`user_id` ASC) USING BTREE,
  UNIQUE INDEX `uk_staff_employee_codee`(`employee_code` ASC) USING BTREE,
  CONSTRAINT `fk_staff_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of staff_profiles
-- ----------------------------

-- ----------------------------
-- Table structure for stock_receipt_lines
-- ----------------------------
DROP TABLE IF EXISTS `stock_receipt_lines`;
CREATE TABLE `stock_receipt_lines`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `receipt_id` bigint NOT NULL,
  `variant_id` bigint NOT NULL,
  `product_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `unit_cost` decimal(15, 2) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_receipt_lines_variant`(`receipt_id` ASC, `variant_id` ASC) USING BTREE,
  INDEX `fk_receipt_lines_variant`(`variant_id` ASC) USING BTREE,
  CONSTRAINT `fk_receipt_lines_receipt` FOREIGN KEY (`receipt_id`) REFERENCES `stock_receipts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_receipt_lines_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_receipt_line_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `chk_receipt_line_cost` CHECK (`unit_cost` >= 0)
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of stock_receipt_lines
-- ----------------------------
INSERT INTO `stock_receipt_lines` VALUES (1, 1, 44, 'Orient 30mm Nữ RF-QA0008S10B', 'ORIENT-30MM-NU-RF-QA0008S10B-DAY-DA-NAU-TRANG', 2, 1800000.00);
INSERT INTO `stock_receipt_lines` VALUES (2, 1, 31, 'Orient Sun & Moon Gen 3 FAK00002S0', 'ORI-SUNMOON-GEN3-WHITE', 3, 800000.00);

-- ----------------------------
-- Table structure for stock_receipt_serials
-- ----------------------------
DROP TABLE IF EXISTS `stock_receipt_serials`;
CREATE TABLE `stock_receipt_serials`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `receipt_line_id` bigint NOT NULL,
  `serial_number` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_receipt_line_serial`(`receipt_line_id` ASC, `serial_number` ASC) USING BTREE,
  CONSTRAINT `fk_receipt_serials_line` FOREIGN KEY (`receipt_line_id`) REFERENCES `stock_receipt_lines` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of stock_receipt_serials
-- ----------------------------
INSERT INTO `stock_receipt_serials` VALUES (1, 1, 'ORI-RF-QA-001');
INSERT INTO `stock_receipt_serials` VALUES (2, 1, 'ORI-RF-QA-002');
INSERT INTO `stock_receipt_serials` VALUES (3, 2, 'ORI-SUN-005');
INSERT INTO `stock_receipt_serials` VALUES (4, 2, 'ORI-SUN-006');
INSERT INTO `stock_receipt_serials` VALUES (5, 2, 'ORI-SUN-007');

-- ----------------------------
-- Table structure for stock_receipts
-- ----------------------------
DROP TABLE IF EXISTS `stock_receipts`;
CREATE TABLE `stock_receipts`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `receipt_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `supplier_id` bigint NULL DEFAULT NULL,
  `supplier_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `operator_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_by` bigint NULL DEFAULT NULL,
  `completed_by` bigint NULL DEFAULT NULL,
  `cancelled_by` bigint NULL DEFAULT NULL,
  `cancel_reason` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `completed_at` datetime(6) NULL DEFAULT NULL,
  `cancelled_at` datetime(6) NULL DEFAULT NULL,
  `version` bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_stock_receipts_code`(`receipt_code` ASC) USING BTREE,
  INDEX `fk_stock_receipts_supplier`(`supplier_id` ASC) USING BTREE,
  CONSTRAINT `fk_stock_receipts_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of stock_receipts
-- ----------------------------
INSERT INTO `stock_receipts` VALUES (1, 'PN-D517511D3C3F4DB3832CEC1AA486F427', NULL, NULL, 'Quản trị viên', 'COMPLETED', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-09 06:17:00.000000', '2026-12-09 06:17:00.000000', NULL, 0);

-- ----------------------------
-- Table structure for suppliers
-- ----------------------------
DROP TABLE IF EXISTS `suppliers`;
CREATE TABLE `suppliers`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `tax_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_suppliers_code`(`code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of suppliers
-- ----------------------------
INSERT INTO `suppliers` VALUES (1, 'SUP-011', 'Minh Phát Watch Distribution', 'Nguyễn Văn Minh', NULL, NULL, 'Quận 5, TP. Hồ Chí Minh', NULL, 'Nhà cung cấp mẫu đã ngừng hợp tác.', 'INACTIVE', '2026-12-09 07:02:30.732982', '2026-12-09 07:02:30.732982');
INSERT INTO `suppliers` VALUES (2, 'SUP-012', 'An Thịnh Watch Trading', 'Trần Hoàng An', NULL, NULL, 'Hà Nội, Việt Nam', NULL, 'Nhà cung cấp mẫu tạm ngừng hoạt động.', 'ACTIVE', '2026-12-09 07:02:30.732982', '2026-12-09 07:02:51.000000');

-- ----------------------------
-- Table structure for user_permissions
-- ----------------------------
DROP TABLE IF EXISTS `user_permissions`;
CREATE TABLE `user_permissions`  (
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` bigint NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`, `permission_id`) USING BTREE,
  INDEX `fk_user_permissions_permission`(`permission_id` ASC) USING BTREE,
  CONSTRAINT `fk_user_permissions_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_user_permissions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_permissions
-- ----------------------------
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 1, '2026-11-16 16:13:13');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 4, '2026-11-16 16:11:54');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 5, '2026-11-23 18:52:41');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 8, '2026-11-16 16:11:54');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 9, '2026-11-16 16:11:54');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 10, '2026-11-16 16:11:54');
INSERT INTO `user_permissions` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 17, '2026-11-24 14:08:05');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 1, '2026-11-24 14:46:26');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 4, '2026-11-24 14:46:26');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 5, '2026-11-24 14:46:26');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 10, '2026-11-24 14:46:26');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 11, '2026-11-24 14:46:26');
INSERT INTO `user_permissions` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 17, '2026-11-24 14:46:26');

-- ----------------------------
-- Table structure for user_roles
-- ----------------------------
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles`  (
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role_id` bigint NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`, `role_id`) USING BTREE,
  INDEX `fk_user_roles_role`(`role_id` ASC) USING BTREE,
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_roles
-- ----------------------------
INSERT INTO `user_roles` VALUES ('1540e71d-4390-450e-885c-71921b6b9f3b', 2, '2026-11-16 16:10:21');
INSERT INTO `user_roles` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 3, '2026-11-16 16:09:04');
INSERT INTO `user_roles` VALUES ('39411a71-7a66-4f03-9263-9db7245eb1d9', 1, '2026-11-24 14:35:12');
INSERT INTO `user_roles` VALUES ('53f76ed7-b2f2-40f9-a432-1317b7f5542d', 1, '2026-12-12 00:36:56');
INSERT INTO `user_roles` VALUES ('69dba26d-cf24-4768-b581-176c3c45cae9', 1, '2026-12-12 01:52:26');
INSERT INTO `user_roles` VALUES ('838c6662-1dbc-4865-9b1e-d807825770fa', 1, '2026-11-24 14:36:51');
INSERT INTO `user_roles` VALUES ('a66623f4-510d-47d6-b8d5-6ce0aab61235', 1, '2026-12-12 00:53:44');
INSERT INTO `user_roles` VALUES ('b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 1, '2026-12-12 02:48:39');
INSERT INTO `user_roles` VALUES ('bb732b02-39d7-441d-a560-a8dd8eeb1a60', 1, '2026-12-12 01:05:27');
INSERT INTO `user_roles` VALUES ('c1d428c4-c045-4042-a553-d6dfa7a8b84f', 1, '2026-11-16 10:45:01');
INSERT INTO `user_roles` VALUES ('f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c202-7b6e-4d90-8f13-26b0e6c98a02', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c203-7b6e-4d90-8f13-26b0e6c98a03', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c204-7b6e-4d90-8f13-26b0e6c98a04', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c205-7b6e-4d90-8f13-26b0e6c98a05', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c206-7b6e-4d90-8f13-26b0e6c98a06', 3, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c207-7b6e-4d90-8f13-26b0e6c98a07', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c208-7b6e-4d90-8f13-26b0e6c98a08', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c209-7b6e-4d90-8f13-26b0e6c98a09', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c210-7b6e-4d90-8f13-26b0e6c98a10', 3, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c211-7b6e-4d90-8f13-26b0e6c98a11', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c212-7b6e-4d90-8f13-26b0e6c98a12', 3, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c213-7b6e-4d90-8f13-26b0e6c98a13', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c214-7b6e-4d90-8f13-26b0e6c98a14', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c215-7b6e-4d90-8f13-26b0e6c98a15', 3, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c216-7b6e-4d90-8f13-26b0e6c98a16', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c217-7b6e-4d90-8f13-26b0e6c98a17', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c218-7b6e-4d90-8f13-26b0e6c98a18', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 3, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f1a5c220-7b6e-4d90-8f13-26b0e6c98a20', 1, '2026-11-24 09:00:00');
INSERT INTO `user_roles` VALUES ('f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 3, '2026-11-24 01:41:31');
INSERT INTO `user_roles` VALUES ('f528135d-a6b5-494b-b411-7eaa97de5fc4', 1, '2026-12-02 01:11:27');

-- ----------------------------
-- Table structure for user_sessions
-- ----------------------------
DROP TABLE IF EXISTS `user_sessions`;
CREATE TABLE `user_sessions`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token_family_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ACTIVE','REVOKED','EXPIRED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `device_info` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `last_used_at` datetime NULL DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_sessions_token_family`(`token_family_id` ASC) USING BTREE,
  INDEX `idx_sessions_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_sessions_status`(`status` ASC) USING BTREE,
  INDEX `idx_sessions_expires_at`(`expires_at` ASC) USING BTREE,
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_sessions
-- ----------------------------
INSERT INTO `user_sessions` VALUES ('0254e9b6-627d-4463-aa82-6c11c40febab', '69dba26d-cf24-4768-b581-176c3c45cae9', '6188579a-5818-4ac2-9387-59c7d6212a6e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 01:52:26', '2026-12-12 01:52:26', '2026-12-19 01:52:26', '2026-12-12 01:55:03');
INSERT INTO `user_sessions` VALUES ('03adca22-59a1-4651-8768-e79f659fc1ea', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7aa4d358-d9df-493a-baa6-3a8a1d0d5287', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:47:29', '2026-12-01 23:47:29', '2026-12-08 23:47:29', '2026-12-02 01:10:24');
INSERT INTO `user_sessions` VALUES ('04ac9dcc-44c0-4d1e-b032-d2e0a64b305f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e9388c04-8540-49b7-b111-94eb3ffd3ccf', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 08:38:55', '2026-12-02 08:38:55', '2026-12-09 08:38:55', '2026-12-02 08:39:00');
INSERT INTO `user_sessions` VALUES ('06d0ae44-f664-4eeb-bc0d-ede1bdce7070', '1540e71d-4390-450e-885c-71921b6b9f3b', '07c2683d-6d26-4ad8-9e5f-81bc20bb4dc3', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 17:57:28', '2026-11-23 18:13:55', '2026-11-30 17:57:28', '2026-11-23 18:13:55');
INSERT INTO `user_sessions` VALUES ('06d30787-b38c-43ab-a581-0c869cb9956d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fc6f3256-5b23-41f0-837a-f5f5a723a90a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 08:54:55', '2026-11-23 10:40:10', '2026-11-30 08:54:55', '2026-11-23 10:40:10');
INSERT INTO `user_sessions` VALUES ('086e0f5d-f46e-456b-8bca-9d84dd03eac6', '1540e71d-4390-450e-885c-71921b6b9f3b', '58c3856a-a6e6-458a-8044-fbafac853c6c', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 10:00:15', '2026-11-22 10:01:24', '2026-11-29 10:00:15', '2026-11-22 10:04:19');
INSERT INTO `user_sessions` VALUES ('08b48b70-a5c7-494f-876a-75b44febbefd', '1540e71d-4390-450e-885c-71921b6b9f3b', '08d0a1ab-a9cb-46e8-9acc-94aa7962f693', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-17 15:27:46', '2026-11-17 15:27:46', '2026-11-24 15:27:46', NULL);
INSERT INTO `user_sessions` VALUES ('09a1f72f-9ae8-47cd-ab25-534d4fe118b7', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '6680eea7-7a44-4ec9-8b7a-246e3f0c72b7', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-28 19:05:17', '2026-11-28 19:05:17', '2026-12-05 19:05:17', '2026-12-01 01:42:55');
INSERT INTO `user_sessions` VALUES ('09e10a4d-9571-400b-90eb-106609367e08', '1540e71d-4390-450e-885c-71921b6b9f3b', '22757251-fd27-410f-a5b6-7964b10803d7', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 16:40:56', '2026-12-06 16:40:56', '2026-12-13 16:40:56', NULL);
INSERT INTO `user_sessions` VALUES ('0b2320a0-3548-4af4-91c1-0f759575cd08', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '5b7b73c1-4c6a-4d65-96d3-cee725c47e46', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 02:34:09', '2026-12-01 02:34:09', '2026-12-08 02:34:09', '2026-12-01 03:07:11');
INSERT INTO `user_sessions` VALUES ('0b8a778a-bc65-4309-a7d1-39e9334a175a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0d6c520f-3366-4dc7-9a01-eb8cf8e8a9f0', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 04:35:35', '2026-12-09 04:35:35', '2026-12-16 04:35:35', '2026-12-09 21:48:56');
INSERT INTO `user_sessions` VALUES ('0c2ff729-7c1e-4ba3-a9df-4c060b0e8289', '1540e71d-4390-450e-885c-71921b6b9f3b', '5cb58ca1-fd1f-4567-a364-8545e8fc7db2', 'ACTIVE', NULL, 'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-17 15:45:36', '2026-11-17 15:45:36', '2026-11-24 15:45:36', NULL);
INSERT INTO `user_sessions` VALUES ('0c96dcdf-a0f1-41b5-8d0b-66f0a2946c54', '1540e71d-4390-450e-885c-71921b6b9f3b', '1f552c81-20d9-4113-b2c0-7a0ca1283940', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 17:17:02', '2026-12-06 17:17:02', '2026-12-13 17:17:02', NULL);
INSERT INTO `user_sessions` VALUES ('0caaaa57-b786-4f2a-ba96-c408eb5b76eb', '1540e71d-4390-450e-885c-71921b6b9f3b', '73767dfa-4a8f-48e8-bef1-932d6c409d35', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-16 16:12:50', '2026-11-16 16:12:50', '2026-11-23 16:12:50', NULL);
INSERT INTO `user_sessions` VALUES ('0d0bfd63-9e79-4f47-bb9e-ae262fdb663f', '1540e71d-4390-450e-885c-71921b6b9f3b', '372c39b0-bbd7-4a9e-b312-cd31b06c4e74', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 06:03:58', '2026-12-09 06:19:40', '2026-12-16 06:03:58', '2026-12-09 06:19:41');
INSERT INTO `user_sessions` VALUES ('0d3fc397-1a98-4977-80b3-da1ac9c86f25', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ba1e82b1-4e0a-4148-9e1f-5df43a402c51', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-22 18:56:57', '2026-11-22 19:13:28', '2026-11-29 18:56:57', '2026-11-22 19:13:28');
INSERT INTO `user_sessions` VALUES ('0d9b3660-dd96-4279-9bb8-54f0cb51234e', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c868e8ca-e845-4980-855a-8a8b00b41322', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 11:52:08', '2026-11-23 11:52:08', '2026-11-30 11:52:08', NULL);
INSERT INTO `user_sessions` VALUES ('0dbd169d-afea-4205-ad3f-b923afc61440', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'f52f369b-1bc7-4d58-9edb-31ad65d526ff', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:18:41', '2026-12-04 01:18:41', '2026-12-11 01:18:41', '2026-12-04 01:18:45');
INSERT INTO `user_sessions` VALUES ('0e3cdbe6-c838-43af-aa5d-3a95dc592bc1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2833e582-9724-470c-9de8-2b26b18e8588', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-03 23:33:11', '2026-12-03 23:33:11', '2026-12-10 23:33:11', '2026-12-04 00:22:20');
INSERT INTO `user_sessions` VALUES ('11d94468-c73a-48a4-b727-1d7e6fd1dd58', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'f9075a2f-2a07-4b9c-8f24-4ac4da0e5965', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-12-12 05:06:22', '2026-12-12 09:54:56', '2026-12-19 05:06:22', '2026-12-12 09:55:10');
INSERT INTO `user_sessions` VALUES ('12d8bcd1-67da-496f-bc0f-75ef16c54036', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ca1006f2-9864-4dc5-ab28-861265778a46', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:13:36', '2026-12-04 01:13:36', '2026-12-11 01:13:36', '2026-12-04 01:14:08');
INSERT INTO `user_sessions` VALUES ('137e7177-4517-4daa-9b69-46110656a6cd', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1731430e-ac0b-4461-871b-05791060687b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 19:01:25', '2026-12-06 19:01:25', '2026-12-13 19:01:25', '2026-12-06 19:13:41');
INSERT INTO `user_sessions` VALUES ('1619220b-b4e9-44ec-aae7-87601a1f1a47', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a3850b9f-54d9-4acc-ac12-c5cbf2301941', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 17:35:01', '2026-11-22 17:35:01', '2026-11-29 17:35:01', NULL);
INSERT INTO `user_sessions` VALUES ('18117435-5860-4c09-a02d-bfd9a03f2975', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '191b3327-fc2f-4715-a577-3dd369e7889e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 03:35:38', '2026-12-02 03:35:38', '2026-12-09 03:35:38', '2026-12-02 03:37:02');
INSERT INTO `user_sessions` VALUES ('1824c1d1-3c8a-49ec-8011-d04b0e61e879', '1540e71d-4390-450e-885c-71921b6b9f3b', '31a69c5b-e2fe-43a5-90cf-eff1610f49ab', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-21 12:22:41', '2026-11-21 12:22:41', '2026-11-28 12:22:41', NULL);
INSERT INTO `user_sessions` VALUES ('18434021-4600-4475-951b-053c4540fd92', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9caa0571-0444-4c61-9b9c-1dc8bedaff6c', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-28 18:44:02', '2026-11-28 18:44:02', '2026-12-05 18:44:02', '2026-11-28 18:54:52');
INSERT INTO `user_sessions` VALUES ('185a00c9-80b4-432c-80b4-60442b8cc35a', '1540e71d-4390-450e-885c-71921b6b9f3b', '48c2bed0-8611-4d0c-89e3-2c399a6af157', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 17:53:52', '2026-11-16 17:53:52', '2026-11-23 17:53:52', NULL);
INSERT INTO `user_sessions` VALUES ('187fe014-fc85-478a-b25b-912a5ead6d9a', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd4ca59c0-32ab-4aee-ba90-478ce709b2bb', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 07:21:51', '2026-11-23 08:39:13', '2026-11-30 07:21:51', '2026-11-23 08:39:13');
INSERT INTO `user_sessions` VALUES ('18b8bdd7-3b0d-4c58-b566-fe08eed7f0b8', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b94c9d13-0dd3-46aa-95be-f32ad2de0d42', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 11:31:39', '2026-11-22 11:32:12', '2026-11-29 11:31:39', '2026-11-22 11:32:24');
INSERT INTO `user_sessions` VALUES ('19578ddc-fe31-4772-8ccd-7a838947a52e', '1540e71d-4390-450e-885c-71921b6b9f3b', '7a1cc9b1-a1a0-484d-90ac-2ea886f5d9ca', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 00:22:26', '2026-12-04 00:22:26', '2026-12-11 00:22:26', '2026-12-04 00:22:47');
INSERT INTO `user_sessions` VALUES ('19f9c16a-5757-485b-ae94-6fd5bb64777d', '1540e71d-4390-450e-885c-71921b6b9f3b', '353aaf3a-48c4-46ad-b1b5-d250f5da7328', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-21 16:43:15', '2026-11-21 17:58:17', '2026-11-28 16:43:15', NULL);
INSERT INTO `user_sessions` VALUES ('1a6e6926-1275-4be2-b150-6b0ee01507ab', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2ae9a615-2853-4ed8-bcf4-eb3bab9a6082', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-28 19:04:43', '2026-11-28 19:04:43', '2026-12-05 19:04:43', '2026-11-28 19:04:53');
INSERT INTO `user_sessions` VALUES ('1a9d4102-00e9-4ff3-955d-9f95878d6109', '1540e71d-4390-450e-885c-71921b6b9f3b', 'db8c3535-5fd1-43f8-88a4-3fbb5cb11995', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 10:11:58', '2026-11-22 10:12:19', '2026-11-29 10:11:58', NULL);
INSERT INTO `user_sessions` VALUES ('1ac8d838-f56f-4204-981b-dc835cf6d5e7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '8defeea2-58d8-491b-af87-52ab865df8b5', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:48:23', '2026-11-24 07:48:23', '2026-12-01 07:48:23', NULL);
INSERT INTO `user_sessions` VALUES ('1bc30822-b3fd-4e51-884f-3c9d687e17ba', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e3446bd4-e193-4bc0-99d1-80d2a1471198', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 04:04:15', '2026-12-12 00:32:19', '2026-12-17 04:04:15', '2026-12-12 00:32:21');
INSERT INTO `user_sessions` VALUES ('1ce55ffb-5352-4a70-bce5-d2021aca278b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd1c846cc-5867-41cb-a460-0d3efd528ddd', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:04:58', '2026-11-24 07:04:58', '2026-12-01 07:04:58', NULL);
INSERT INTO `user_sessions` VALUES ('1cfe9673-5e37-457d-b481-09a989bb0733', '1540e71d-4390-450e-885c-71921b6b9f3b', '6482ad0d-21f9-4d7b-ae46-e75be72c597f', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:04:00', '2026-12-06 13:04:00', '2026-12-13 13:04:00', NULL);
INSERT INTO `user_sessions` VALUES ('1f8d89a5-4243-489c-9e09-248c7e6d79bc', '1540e71d-4390-450e-885c-71921b6b9f3b', '0903f55a-25b4-40c4-8083-b43c418cc250', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 22:40:03', '2026-12-09 22:55:19', '2026-12-16 22:40:03', '2026-12-09 22:55:19');
INSERT INTO `user_sessions` VALUES ('2232752d-3f8c-4d33-a391-1fc4f421a61b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c57b2359-c9ce-4609-bb44-ab222ab1304e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-22 19:14:04', '2026-11-22 20:03:00', '2026-11-29 19:14:04', NULL);
INSERT INTO `user_sessions` VALUES ('22ae5e79-a855-44ab-913c-5eba3f9d15bc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e8f59dda-f804-477d-81c4-49a95da36fba', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 15:04:53', '2026-12-06 15:04:53', '2026-12-13 15:04:53', '2026-12-06 16:33:55');
INSERT INTO `user_sessions` VALUES ('2598de88-9c21-4f2b-9eaf-0e743d5ef870', '1540e71d-4390-450e-885c-71921b6b9f3b', '1ca31645-6ee0-4906-8d1a-bafee82c79a6', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 03:20:52', '2026-12-09 03:49:22', '2026-12-16 03:20:52', '2026-12-09 03:49:22');
INSERT INTO `user_sessions` VALUES ('27b00024-10e7-4059-812d-68dc401b7235', '1540e71d-4390-450e-885c-71921b6b9f3b', 'df63177c-a2ed-4f32-ac56-8f9e448cc3ca', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 21:49:06', '2026-12-09 22:04:09', '2026-12-16 21:49:06', '2026-12-09 22:04:09');
INSERT INTO `user_sessions` VALUES ('2a79320d-195b-437d-a12a-e46368012d1a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '42dec016-40d5-4858-9519-506baace14bf', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 04:20:32', '2026-12-09 04:20:32', '2026-12-16 04:20:32', '2026-12-09 04:43:39');
INSERT INTO `user_sessions` VALUES ('2b10d989-e46e-4bd3-b507-dcb761f30e8f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'dabfe3cc-7e9e-4b44-9737-c6cfe0fb2a42', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:49:05', '2026-12-09 02:08:35', '2026-12-16 01:49:05', '2026-12-09 02:08:35');
INSERT INTO `user_sessions` VALUES ('2be59005-b360-4ce0-90bf-a11106d90cf9', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '4cc86a27-4617-426e-a7db-c17cbe1dff0c', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:15:18', '2026-12-01 23:15:18', '2026-12-08 23:15:18', '2026-12-01 23:17:34');
INSERT INTO `user_sessions` VALUES ('2c35dd6c-62ae-4216-9c2e-8b0d22682547', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a8906f88-1324-4b33-a360-25f963af05c6', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 03:55:35', '2026-12-09 03:55:35', '2026-12-16 03:55:35', '2026-12-09 04:10:11');
INSERT INTO `user_sessions` VALUES ('2c6eddea-0567-49a1-96b3-fe27a6e1a33d', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'b2ee43ae-e5a3-465f-977f-aa4cb3a2c5ee', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-07 02:51:59', '2026-12-07 02:51:59', '2026-12-14 02:51:59', '2026-12-07 02:52:39');
INSERT INTO `user_sessions` VALUES ('2d44f757-c77f-466c-ad5f-215ca239a141', '1540e71d-4390-450e-885c-71921b6b9f3b', '7d588bd1-d021-4247-b57a-fd5e667128e5', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-21 06:14:19', '2026-11-21 16:41:49', '2026-11-28 06:14:19', NULL);
INSERT INTO `user_sessions` VALUES ('2d5fc210-e93a-4dad-931d-fb2c0d991d14', '1540e71d-4390-450e-885c-71921b6b9f3b', '9dd3a016-e716-415c-a298-bf2c0519437a', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-16 10:02:37', '2026-11-16 10:02:37', '2026-11-23 10:02:37', NULL);
INSERT INTO `user_sessions` VALUES ('2d6a9f66-6f39-450f-acd0-e61036644778', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '4f09833e-2e03-4e9a-9c2e-660a38c17678', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 19:18:48', '2026-12-06 19:18:48', '2026-12-13 19:18:48', '2026-12-06 20:05:35');
INSERT INTO `user_sessions` VALUES ('2dc37eca-9b50-486b-b9cd-5fdddf93b013', '1540e71d-4390-450e-885c-71921b6b9f3b', '9e57a740-8321-49a4-8675-e9d97e6a6305', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:14:48', '2026-11-24 07:14:48', '2026-12-01 07:14:48', NULL);
INSERT INTO `user_sessions` VALUES ('2df2e9fc-bcb2-452f-92b5-11dc915c0ae3', '1540e71d-4390-450e-885c-71921b6b9f3b', '7eca285e-1596-465e-a878-cc1a4c91bafb', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 04:17:39', '2026-11-23 04:33:01', '2026-11-30 04:17:39', '2026-11-23 04:33:01');
INSERT INTO `user_sessions` VALUES ('2e4fd4bc-68f0-489b-96b4-d6d2d3c300e6', '1540e71d-4390-450e-885c-71921b6b9f3b', '8c213c99-46db-40f8-b56b-60a29137f5b1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 16:34:05', '2026-12-06 16:34:05', '2026-12-13 16:34:05', '2026-12-06 18:51:47');
INSERT INTO `user_sessions` VALUES ('2e769987-1ff3-403e-b356-7abac8e0109e', '1540e71d-4390-450e-885c-71921b6b9f3b', '1d97e9ad-281f-4675-b794-c24983d00687', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 22:20:44', '2026-12-09 22:20:44', '2026-12-16 22:20:44', NULL);
INSERT INTO `user_sessions` VALUES ('2f852092-fd1e-4270-b17e-627802587dd3', '1540e71d-4390-450e-885c-71921b6b9f3b', '42953392-bd3b-46c4-b336-fad919fea478', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 02:58:13', '2026-12-10 03:30:24', '2026-12-17 02:58:13', '2026-12-10 03:30:24');
INSERT INTO `user_sessions` VALUES ('30081a23-8681-4e71-97ab-ce5eacd31aa9', '1540e71d-4390-450e-885c-71921b6b9f3b', '8456097d-b6b5-42ff-87ca-01c1e8c8d446', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:18:53', '2026-12-04 01:18:53', '2026-12-11 01:18:53', '2026-12-04 01:20:59');
INSERT INTO `user_sessions` VALUES ('303dfead-8994-469f-a04e-8e2bb0df8967', '1540e71d-4390-450e-885c-71921b6b9f3b', 'baf710fc-6a06-49a2-b4d1-fb1a0935e0ea', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:17:23', '2026-12-06 13:47:56', '2026-12-13 13:17:23', '2026-12-06 13:47:56');
INSERT INTO `user_sessions` VALUES ('31371e91-634c-4bbc-b236-a37b7b7e0d3e', '1540e71d-4390-450e-885c-71921b6b9f3b', '3ffebfc5-d6e4-4aaf-8a4c-e7cb0816ae62', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 06:20:09', '2026-12-09 06:35:24', '2026-12-16 06:20:09', '2026-12-09 06:35:24');
INSERT INTO `user_sessions` VALUES ('31f1947d-88fb-4e64-a807-0fbb3794f811', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a2ca82cc-7170-433b-aaf7-93b731082b72', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 18:53:04', '2026-12-06 18:53:04', '2026-12-13 18:53:04', NULL);
INSERT INTO `user_sessions` VALUES ('32856b94-e973-40aa-b7bb-929f9d191647', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e5a21f83-c36c-4466-9785-2e71b9830c44', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-03 23:15:56', '2026-12-03 23:15:56', '2026-12-10 23:15:56', '2026-12-03 23:17:14');
INSERT INTO `user_sessions` VALUES ('330018d0-0210-4e05-9d31-23bc96fec1d9', '1540e71d-4390-450e-885c-71921b6b9f3b', '5ff45754-6e2a-426e-a07c-9c69f4641022', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 03:49:28', '2026-12-09 04:20:24', '2026-12-16 03:49:28', '2026-12-09 04:20:24');
INSERT INTO `user_sessions` VALUES ('3428359c-7eec-4f65-a52e-3a0032a2566a', '1540e71d-4390-450e-885c-71921b6b9f3b', '716c4d13-2165-49fa-ac57-b26eeb419a68', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-07 02:58:32', '2026-12-07 02:58:32', '2026-12-14 02:58:32', NULL);
INSERT INTO `user_sessions` VALUES ('34ca31a9-e4dd-428b-965c-febec22305d5', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e990f099-322f-4776-8c13-a2aad8c49493', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:00:07', '2026-11-24 07:00:07', '2026-12-01 07:00:07', NULL);
INSERT INTO `user_sessions` VALUES ('353043b0-0551-4b25-a180-cda1f32cfd24', '1540e71d-4390-450e-885c-71921b6b9f3b', 'adb03103-3b20-4215-ab8b-993da928262d', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 10:08:10', '2026-11-22 10:09:57', '2026-11-29 10:08:10', NULL);
INSERT INTO `user_sessions` VALUES ('355745b8-dcd3-4502-ba8e-b95b087b5f63', '1540e71d-4390-450e-885c-71921b6b9f3b', '635f57d0-566d-4a3c-ac1f-77964ebbbd6a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 15:26:14', '2026-12-01 15:26:14', '2026-12-08 15:26:14', '2026-12-01 16:38:26');
INSERT INTO `user_sessions` VALUES ('36cf5a4a-b2e9-4f58-98fc-381f385521cc', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '68b8cda5-18f5-4a94-9064-924d26515472', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 09:54:24', '2026-12-13 03:16:41', '2026-12-19 09:54:24', NULL);
INSERT INTO `user_sessions` VALUES ('36df3267-eaa7-4b2f-bd3d-53a2e1507029', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', '9807a4aa-a555-4a73-b078-c40235ed200b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 06:57:25', '2026-11-24 06:57:25', '2026-12-01 06:57:25', NULL);
INSERT INTO `user_sessions` VALUES ('381854c0-af06-4c85-ae3b-bd766ccad41a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'a96127ef-535d-4378-81aa-317f0be0c65f', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 13:40:44', '2026-12-01 13:40:44', '2026-12-08 13:40:44', '2026-12-01 13:42:30');
INSERT INTO `user_sessions` VALUES ('389c7c4b-c049-4469-8546-1a547bec5215', '25b5b383-b077-46af-bf9b-e4bd17258d31', '88afd173-fabf-463d-80c3-5c8af3197bdb', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:08:18', '2026-11-24 07:08:18', '2026-12-01 07:08:18', NULL);
INSERT INTO `user_sessions` VALUES ('38ac2ad8-4eaf-4dc9-af9e-6428b5874dd6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ca3eb9e8-83ee-4a35-b3a8-b81d3ff1d72e', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 17:40:35', '2026-11-16 17:40:35', '2026-11-23 17:40:35', NULL);
INSERT INTO `user_sessions` VALUES ('3968439c-deab-4efc-b6b7-d753e7411a71', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cb089c8f-aeb6-4ff8-8af1-6ae39a9427b1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:14:15', '2026-12-04 01:14:15', '2026-12-11 01:14:15', '2026-12-04 01:16:36');
INSERT INTO `user_sessions` VALUES ('3c683960-2e37-401c-b416-7ffa95071014', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2e07a429-28e2-40b0-84d2-7c9589d1c52b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 04:03:44', '2026-12-10 04:03:44', '2026-12-17 04:03:44', '2026-12-10 04:04:02');
INSERT INTO `user_sessions` VALUES ('3c9ad115-7f73-4fff-8ad9-45d672214abe', '1540e71d-4390-450e-885c-71921b6b9f3b', '7030c10b-cbfa-4d8b-a8f6-8babf9afc575', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 12:59:03', '2026-12-06 12:59:03', '2026-12-13 12:59:03', NULL);
INSERT INTO `user_sessions` VALUES ('3ca00090-c0bb-4d73-9eed-cb494ea27f4b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fa087ea2-21d2-4548-b063-d378a87d3113', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 10:40:32', '2026-11-23 10:40:32', '2026-11-30 10:40:32', NULL);
INSERT INTO `user_sessions` VALUES ('3db4fdc0-f20a-4cf7-be03-5204dabcf74c', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '5bbb7a2b-2d05-46db-835a-b54d582fe224', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-30 13:34:22', '2026-11-30 13:34:22', '2026-12-07 13:34:22', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('3dc71a02-a546-4bdc-b100-99216c31de07', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '02966767-7190-414a-bb3f-19ed23019e2b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 02:36:09', '2026-12-04 02:36:09', '2026-12-11 02:36:09', '2026-12-04 03:45:39');
INSERT INTO `user_sessions` VALUES ('3f27f539-1949-4fdb-b8ce-e91a9611f2b3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '971c369b-5e1a-4812-8a41-ced2d5c138d6', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 13:23:57', '2026-12-01 13:23:57', '2026-12-08 13:23:57', '2026-12-01 13:40:35');
INSERT INTO `user_sessions` VALUES ('430ced87-996a-4dad-a06b-8550a4d3a1af', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e5ed9068-0627-4244-bdd2-a3d9cc6b4592', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 03:30:39', '2026-12-10 03:30:39', '2026-12-17 03:30:39', '2026-12-10 03:54:25');
INSERT INTO `user_sessions` VALUES ('4460e903-87b2-48fa-a065-35a26cccc77d', '1540e71d-4390-450e-885c-71921b6b9f3b', '066b3a24-60c1-45bb-86f6-cb899221a623', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-21 09:12:14', '2026-11-21 09:12:14', '2026-11-28 09:12:14', NULL);
INSERT INTO `user_sessions` VALUES ('45e61b5c-942c-4162-88cc-bd07e45eef53', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '4cd084e1-6b7d-4b0a-b01d-c23fc338bdf7', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 12:52:11', '2026-12-06 12:52:11', '2026-12-13 12:52:11', '2026-12-06 12:59:55');
INSERT INTO `user_sessions` VALUES ('4642185e-25ba-488d-a007-4a0094d0f5e7', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f429998e-8e85-43e8-aefb-7c6ca0057d74', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 17:54:19', '2026-12-01 17:54:19', '2026-12-08 17:54:19', '2026-12-01 23:00:35');
INSERT INTO `user_sessions` VALUES ('482b4696-a8dc-46de-b8b8-c411f3f60498', '1540e71d-4390-450e-885c-71921b6b9f3b', '84af4f5f-c607-43fd-b40c-774b5c075c43', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 22:04:18', '2026-12-09 22:20:04', '2026-12-16 22:04:18', '2026-12-09 22:20:04');
INSERT INTO `user_sessions` VALUES ('4876cad0-160f-41ee-a9e4-3c68e5f96297', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ee7a6498-26c9-4729-b20f-6c364260e7d6', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:25:58', '2026-12-01 23:47:16', '2026-12-08 23:25:58', '2026-12-01 23:47:16');
INSERT INTO `user_sessions` VALUES ('49a105a2-132c-4be2-a30b-6f5657f2c13f', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '3cd927d7-3930-4195-bf5b-c3420c7fd209', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 02:48:39', '2026-12-12 02:48:39', '2026-12-19 02:48:39', '2026-12-12 02:48:44');
INSERT INTO `user_sessions` VALUES ('4a7c345c-517e-47c7-a784-ec61c4e6a6f4', '1540e71d-4390-450e-885c-71921b6b9f3b', '362ceab4-1185-4224-86ff-a953539f2e63', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-24 03:40:35', '2026-11-24 03:40:35', '2026-12-01 03:40:35', NULL);
INSERT INTO `user_sessions` VALUES ('4c7a0911-2864-42a0-9b70-fee2ddf84833', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '33d4db55-9c69-4000-8e26-13e56b4de7ee', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:16:12', '2026-12-06 13:16:12', '2026-12-13 13:16:12', '2026-12-06 13:17:16');
INSERT INTO `user_sessions` VALUES ('4c8c41b0-6266-42ce-a4e0-8af3a65bcb74', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ba7ba9e7-4c5d-44e1-99a8-b48f8df052f1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 00:20:46', '2026-12-10 00:20:46', '2026-12-17 00:20:46', '2026-12-10 01:58:57');
INSERT INTO `user_sessions` VALUES ('4ebbac91-cfa1-4ef0-97b5-af71b9ab46dc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '40a4c29b-a989-4cbf-ab3d-ac2e33ed61b0', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:06:03', '2026-12-01 23:06:03', '2026-12-08 23:06:03', '2026-12-01 23:15:12');
INSERT INTO `user_sessions` VALUES ('5094387c-098e-41c3-9784-3de20d7762ef', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'e6726084-5f74-475b-ada9-1938ceaaaf69', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-28 18:56:14', '2026-11-28 18:56:14', '2026-12-05 18:56:14', '2026-11-28 19:04:26');
INSERT INTO `user_sessions` VALUES ('54b25c0e-5556-4ffa-953a-58297cfdd84e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '33ef45ff-f558-4990-b62c-fac55949c3b8', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-30 16:21:45', '2026-11-30 16:21:45', '2026-12-07 16:21:45', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('558c29dc-88e0-4d6c-97c9-5330eb8983c9', '1540e71d-4390-450e-885c-71921b6b9f3b', '655fdb21-260b-4369-96a6-40d333d42a61', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 05:44:17', '2026-12-09 06:03:48', '2026-12-16 05:44:17', '2026-12-09 06:03:48');
INSERT INTO `user_sessions` VALUES ('56429f86-85e3-4aa7-983a-8f6e09f8aced', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7c63973a-96d8-4e0e-beab-5c00b96964f1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 01:12:25', '2026-12-02 01:12:25', '2026-12-09 01:12:25', '2026-12-02 01:13:20');
INSERT INTO `user_sessions` VALUES ('56506685-339b-42d4-9465-2dd12653849f', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '72286532-c528-4028-b1f6-f17ebfa7b9ff', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 02:05:23', '2026-12-01 02:05:23', '2026-12-08 02:05:23', '2026-12-01 02:33:55');
INSERT INTO `user_sessions` VALUES ('57d1c219-551f-4e6f-86cd-3f5a9866d83a', '1540e71d-4390-450e-885c-71921b6b9f3b', '987d4b83-c308-426e-8dcc-bd7dd29d2949', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:21:55', '2026-12-04 01:21:55', '2026-12-11 01:21:55', '2026-12-04 01:23:41');
INSERT INTO `user_sessions` VALUES ('59baa9b7-68cc-48be-bd13-ec63b0cf5eab', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'e0566a25-2185-4b10-81e6-ff305b2b28ad', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:47:56', '2026-12-09 01:47:56', '2026-12-16 01:47:56', '2026-12-09 02:11:48');
INSERT INTO `user_sessions` VALUES ('5acbd727-7644-4a76-a63d-ea46ee847ea5', '1540e71d-4390-450e-885c-71921b6b9f3b', 'addb938b-3d42-4487-a9b0-f1e41fa07f13', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 06:35:57', '2026-12-09 06:51:23', '2026-12-16 06:35:57', '2026-12-09 06:51:24');
INSERT INTO `user_sessions` VALUES ('5b484a28-c440-419a-8ab4-58025f0a6880', '1540e71d-4390-450e-885c-71921b6b9f3b', '7e164643-56b3-4597-987a-49afea8e9eaa', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-20 18:28:42', '2026-11-20 18:28:42', '2026-11-27 18:28:42', NULL);
INSERT INTO `user_sessions` VALUES ('5b4ba20d-86ad-45a2-92af-762a294b1165', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'bc1f1837-06e8-459b-b45c-488cf49fc78c', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 11:42:59', '2026-12-01 11:42:59', '2026-12-08 11:42:59', '2026-12-01 13:23:45');
INSERT INTO `user_sessions` VALUES ('5e35baff-737e-4173-96e5-bcac7ae53c8b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '64a408e9-7f9b-49cb-b578-c7f28da6a864', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-19 18:17:48', '2026-11-20 20:01:53', '2026-11-26 18:17:48', '2026-11-23 08:39:41');
INSERT INTO `user_sessions` VALUES ('5feca370-371d-4a36-bb24-07beafe633c8', '1540e71d-4390-450e-885c-71921b6b9f3b', '0b314892-45b1-4997-b3c3-a5bb4aa0f067', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 16:29:25', '2026-11-23 16:45:39', '2026-11-30 16:29:25', '2026-11-23 16:45:39');
INSERT INTO `user_sessions` VALUES ('63e906bf-8598-45c1-8a17-ab59c6f7a0b8', '1540e71d-4390-450e-885c-71921b6b9f3b', '18e87879-6986-4092-91b9-5e43a9e06b45', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 04:36:06', '2026-11-23 04:51:30', '2026-11-30 04:36:06', '2026-11-23 04:51:30');
INSERT INTO `user_sessions` VALUES ('6464953c-701c-4b05-9d8c-2c283dd7c197', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '987faac5-4625-4e8e-8f3b-4e4a71b38cfe', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 03:19:00', '2026-12-01 03:19:00', '2026-12-08 03:19:00', '2026-12-01 10:40:02');
INSERT INTO `user_sessions` VALUES ('6551fb9e-b245-4eec-a0d5-0e620da2ba88', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b9393922-058c-4107-aeab-c0c69823827c', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-20 20:39:11', '2026-11-20 20:39:11', '2026-11-27 20:39:11', NULL);
INSERT INTO `user_sessions` VALUES ('68010df2-7f28-4416-8f16-e267e97df4a9', '1540e71d-4390-450e-885c-71921b6b9f3b', '0c19d7d5-824d-404c-a9ed-3dd66a3ea73d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 04:57:20', '2026-12-09 04:57:20', '2026-12-16 04:57:20', '2026-12-09 05:44:09');
INSERT INTO `user_sessions` VALUES ('69a04e9a-43d0-4293-b469-7f33c86dffdf', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ed6c0ad0-f8c4-4b01-b466-5f99066b4392', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 18:59:14', '2026-12-06 18:59:14', '2026-12-13 18:59:14', '2026-12-06 19:01:19');
INSERT INTO `user_sessions` VALUES ('6ca47fe4-f6ea-4c0f-8818-0898329963f6', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '82af55de-1a62-46d2-9f70-61db44ce83cd', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 03:54:35', '2026-12-10 03:54:35', '2026-12-17 03:54:35', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('6dfa8701-97a1-4f0b-bb5e-4ed4e19da1bf', '25b5b383-b077-46af-bf9b-e4bd17258d31', '92674d4f-ec08-4f73-a79b-c74b2fefc30b', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-12-12 09:55:22', '2026-12-12 16:02:39', '2026-12-19 09:55:22', NULL);
INSERT INTO `user_sessions` VALUES ('6fb15eab-fee1-4f16-9c57-50a07031b6c7', '1540e71d-4390-450e-885c-71921b6b9f3b', '27e010e3-001e-4018-8cc5-d868cc6c43f8', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 03:41:00', '2026-11-23 03:56:06', '2026-11-30 03:41:00', '2026-11-23 03:56:06');
INSERT INTO `user_sessions` VALUES ('704b4784-a67d-474e-ae69-550d8a8e387d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f09c3c76-579c-4117-acd8-73021803a392', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-20 20:18:06', '2026-11-20 20:33:16', '2026-11-27 20:18:06', '2026-11-20 20:33:17');
INSERT INTO `user_sessions` VALUES ('759224d5-45d8-4842-98b2-d03b90dad063', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '882d4282-20fe-4de6-a2e6-fad552e12387', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 01:43:40', '2026-12-01 01:43:40', '2026-12-08 01:43:40', '2026-12-01 02:05:13');
INSERT INTO `user_sessions` VALUES ('787fc49d-60c6-47f3-a5f7-0916bcd4cbdf', '1540e71d-4390-450e-885c-71921b6b9f3b', '436aae96-2159-45ec-aa8d-69034eddc07f', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:24:35', '2026-12-09 01:24:35', '2026-12-16 01:24:35', '2026-12-09 01:48:19');
INSERT INTO `user_sessions` VALUES ('7894d07d-6bcf-4b36-8c15-3c35b3f870a3', '1540e71d-4390-450e-885c-71921b6b9f3b', '83b80ebd-a580-47a3-9c29-786516591699', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-04 02:42:15', '2026-12-04 02:42:15', '2026-12-11 02:42:15', NULL);
INSERT INTO `user_sessions` VALUES ('78b3fd1f-ffdd-4fea-abfa-fdc4918266ba', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b8c7008f-aa01-49fd-9175-712947964e70', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 22:55:26', '2026-12-09 23:11:23', '2026-12-16 22:55:26', '2026-12-09 23:11:23');
INSERT INTO `user_sessions` VALUES ('7ab8bdc1-ab43-4c40-a255-aa40c4378a9d', '1540e71d-4390-450e-885c-71921b6b9f3b', '2daa2adc-26c4-4980-96f9-5834d853b10a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 13:42:39', '2026-12-01 15:04:56', '2026-12-08 13:42:39', '2026-12-01 15:04:57');
INSERT INTO `user_sessions` VALUES ('7f8669c5-5c49-41c1-8862-66a54a2e0b27', '1540e71d-4390-450e-885c-71921b6b9f3b', '6c0aae80-06cb-449d-b426-e311e1b47bc9', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:09:00', '2026-12-09 01:24:26', '2026-12-16 01:09:00', '2026-12-09 01:24:26');
INSERT INTO `user_sessions` VALUES ('7fc54843-4db9-42d8-95df-fbcf284b71b3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9d520e8d-0f1e-47ce-adc8-078e94280b90', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 19:13:48', '2026-12-06 19:13:48', '2026-12-13 19:13:48', '2026-12-06 19:18:42');
INSERT INTO `user_sessions` VALUES ('7ff76a27-2efd-4dfe-af46-836eeb38cab9', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '04945bb3-dcc7-403a-9e68-a3fb7a6a071d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 02:48:54', '2026-12-12 05:04:57', '2026-12-19 02:48:54', '2026-12-12 05:04:59');
INSERT INTO `user_sessions` VALUES ('824bbe19-51d3-40a4-a79b-c823d72aa969', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ec51678d-5674-4e05-9445-b41a246fd725', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 04:43:49', '2026-12-09 04:43:49', '2026-12-16 04:43:49', '2026-12-09 04:57:11');
INSERT INTO `user_sessions` VALUES ('82513db2-ccbd-4fcf-8d65-b97c64dd1820', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c56f9f20-efba-4d6f-98cd-9cc4f03cd88a', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 05:08:09', '2026-12-12 15:34:49', '2026-12-19 05:08:09', NULL);
INSERT INTO `user_sessions` VALUES ('8257036f-23a2-419f-ad6b-9a98cffb01b4', '1540e71d-4390-450e-885c-71921b6b9f3b', '096dbf1f-e398-4181-bd09-8aee084ab01a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 08:45:56', '2026-12-02 08:45:56', '2026-12-09 08:45:56', '2026-12-03 23:15:46');
INSERT INTO `user_sessions` VALUES ('83ba1e50-b97b-43a1-916f-ce6d42e88e54', '25b5b383-b077-46af-bf9b-e4bd17258d31', '8262dd13-11d2-4a7a-8cd3-75bf303a86fe', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 17:52:14', '2026-12-01 17:52:14', '2026-12-08 17:52:14', '2026-12-01 17:54:11');
INSERT INTO `user_sessions` VALUES ('84c4fb05-8160-4469-a0f9-6051ab6f9f72', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '64ff2716-a04a-4d58-83f5-9046c2bf0452', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-20 20:17:30', '2026-11-20 20:17:30', '2026-11-27 20:17:30', NULL);
INSERT INTO `user_sessions` VALUES ('84f62c16-f8c5-44e3-a480-4e34b1225c80', '25b5b383-b077-46af-bf9b-e4bd17258d31', '27a1f50e-9813-48ae-b154-7ec3e27f044d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 09:09:47', '2026-11-16 09:09:47', '2026-11-23 09:09:47', '2026-11-23 10:41:30');
INSERT INTO `user_sessions` VALUES ('860ebd70-4615-459c-8508-f86106793f24', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c8f6c151-a143-4362-b30d-56e5f5d97a8f', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 06:56:11', '2026-12-09 06:56:11', '2026-12-16 06:56:11', NULL);
INSERT INTO `user_sessions` VALUES ('867e9919-35c3-4f30-9766-9d15859d4d11', '1540e71d-4390-450e-885c-71921b6b9f3b', '3f17c14b-9a34-462d-a9de-50352a7e7b04', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 02:08:46', '2026-12-09 02:26:52', '2026-12-16 02:08:46', '2026-12-09 02:26:53');
INSERT INTO `user_sessions` VALUES ('890efbbd-e7e4-45ff-83de-5bcaf70af7d2', '1540e71d-4390-450e-885c-71921b6b9f3b', '3b820471-5929-426b-9d5b-7806c609509c', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 16:38:35', '2026-12-01 17:45:09', '2026-12-08 16:38:35', '2026-12-01 17:45:09');
INSERT INTO `user_sessions` VALUES ('8a710e0a-c3a2-4ca6-9ec4-ec4e3a0e42e3', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '423e28e4-9dee-4582-9b6a-573236763245', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-30 15:19:42', '2026-11-30 15:19:42', '2026-12-07 15:19:42', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('8bdca307-aa4a-46b4-9ea5-566a2e3dc57f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a5c8f4b7-e0bb-4b30-aee8-6f85dd0e961a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:17:45', '2026-12-01 23:17:45', '2026-12-08 23:17:45', '2026-12-01 23:25:09');
INSERT INTO `user_sessions` VALUES ('8e1a8987-34b5-466f-8702-88ecc1f354f3', '1540e71d-4390-450e-885c-71921b6b9f3b', '1b2cb902-6b00-4679-aac8-08b42511bb08', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 01:13:28', '2026-12-02 03:35:26', '2026-12-09 01:13:28', '2026-12-02 03:35:26');
INSERT INTO `user_sessions` VALUES ('8f618493-f4fe-4fb2-a923-ae9c5bf76dfb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0c219096-53b6-4a34-aa92-7f6d92caaa63', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 03:37:30', '2026-12-09 03:37:30', '2026-12-16 03:37:30', '2026-12-09 03:55:27');
INSERT INTO `user_sessions` VALUES ('9046a6e7-3d04-4de0-aab5-f23c41d9bb3c', '1540e71d-4390-450e-885c-71921b6b9f3b', '5a83a931-608b-4ff3-ae1f-32e008bbefb0', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 00:47:20', '2026-12-04 01:12:54', '2026-12-11 00:47:20', '2026-12-04 01:12:54');
INSERT INTO `user_sessions` VALUES ('90e8ce4d-6ad8-496b-9448-a359a4c6aca2', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7c9931fd-623b-4905-939e-f0c8901e96f6', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-30 14:31:22', '2026-11-30 14:31:22', '2026-12-07 14:31:22', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('9104febe-7320-4b21-bc2a-3f00a3f8796f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '0ca0cbf6-cc44-4288-b83c-61e0cade9d9e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:05:12', '2026-12-09 01:05:12', '2026-12-16 01:05:12', '2026-12-09 01:22:48');
INSERT INTO `user_sessions` VALUES ('921a2ab6-5c33-490d-9023-87801c8f0bda', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f0a1e105-fca9-4e39-80b9-e81da12b95d7', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 03:57:07', '2026-11-23 04:17:17', '2026-11-30 03:57:07', '2026-11-23 04:17:17');
INSERT INTO `user_sessions` VALUES ('9263bde9-8eb4-4e25-80b1-12fe9c87b768', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2cb60be9-82dc-4a20-b4ea-f6456e6f26bf', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:48:04', '2026-12-06 13:48:04', '2026-12-13 13:48:04', '2026-12-06 14:06:18');
INSERT INTO `user_sessions` VALUES ('929e1702-5e4c-41f5-86db-f7411a623bdb', '1540e71d-4390-450e-885c-71921b6b9f3b', '601e3e1d-e9f7-48e3-863e-17f1615fcd4d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 03:37:12', '2026-12-02 08:38:41', '2026-12-09 03:37:12', '2026-12-02 08:38:41');
INSERT INTO `user_sessions` VALUES ('93366a88-94af-479d-991f-b551bcb7ae9a', 'b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', '74c63be3-d478-4138-ac70-f3fbe8844c94', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 05:05:14', '2026-12-12 09:53:58', '2026-12-19 05:05:14', NULL);
INSERT INTO `user_sessions` VALUES ('949e4b33-d37d-4ebf-8cde-038de484854b', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', '27c3d79b-49cd-4ee0-82eb-be09e14fbb83', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-17 17:12:44', '2026-11-17 17:12:44', '2026-11-24 17:12:44', '2026-11-23 18:41:21');
INSERT INTO `user_sessions` VALUES ('962c26fe-a1d0-4ac2-89b8-5ae7a187808b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd7758cdb-d948-47ed-b913-12bcf9782028', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 02:34:11', '2026-12-04 03:44:43', '2026-12-11 02:34:11', '2026-12-04 03:44:43');
INSERT INTO `user_sessions` VALUES ('97f8bca7-7055-430b-a1e8-dbac670967ab', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '78d9d51b-1b16-4bd4-b217-f2108f6a06ec', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 02:23:48', '2026-12-10 02:55:15', '2026-12-17 02:23:48', '2026-12-10 02:58:05');
INSERT INTO `user_sessions` VALUES ('9b502daf-1a41-4ddc-9677-f2b678c3db33', '1540e71d-4390-450e-885c-71921b6b9f3b', '7cc337e7-ace6-456f-9691-75b92533d55a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 17:45:45', '2026-12-01 17:45:45', '2026-12-08 17:45:45', '2026-12-01 17:50:50');
INSERT INTO `user_sessions` VALUES ('9be5725a-c1a3-4a0e-a6eb-1091cbd6c9d0', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2ac8f569-2f4f-470e-81f7-bac042dbbc96', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:23:47', '2026-12-04 01:23:47', '2026-12-11 01:23:47', '2026-12-04 01:24:49');
INSERT INTO `user_sessions` VALUES ('9df83158-0d46-40e0-af5c-7179a200300e', '1540e71d-4390-450e-885c-71921b6b9f3b', 'd2c7a7d6-5e51-4d0c-83d8-3af63459c2bd', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 10:13:04', '2026-11-22 10:13:38', '2026-11-29 10:13:04', NULL);
INSERT INTO `user_sessions` VALUES ('9e1039a8-d7b9-42e7-9491-48751277cff1', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fb715dd8-6a84-4a66-86b6-ccfa55b28518', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 00:52:55', '2026-12-09 01:08:10', '2026-12-16 00:52:55', '2026-12-09 01:08:10');
INSERT INTO `user_sessions` VALUES ('a021ff56-db62-4601-b1bb-92e2368bf3a1', '1540e71d-4390-450e-885c-71921b6b9f3b', '765a17dc-6d61-474d-8d54-4d9820e21bfa', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 05:21:16', '2026-11-24 06:55:37', '2026-12-01 05:21:16', '2026-11-24 06:55:37');
INSERT INTO `user_sessions` VALUES ('a0bb057d-a602-4238-b591-c96cca51918e', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'c3612744-20f4-408e-9130-3f77b264b386', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:16:45', '2026-12-04 01:16:45', '2026-12-11 01:16:45', '2026-12-04 01:18:21');
INSERT INTO `user_sessions` VALUES ('a2828607-b127-4128-9513-fc36dcf191c5', '1540e71d-4390-450e-885c-71921b6b9f3b', '91335ff4-a1bc-493b-b1ad-45925db1aa23', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-21 18:16:38', '2026-11-21 18:16:38', '2026-11-28 18:16:38', NULL);
INSERT INTO `user_sessions` VALUES ('a39c2525-6d10-4348-af83-2047177fc061', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '349f0d02-7aea-43ff-9ca5-070a09237673', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 02:34:09', '2026-12-09 02:34:09', '2026-12-16 02:34:09', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('a3a080f3-6b65-4ca7-8ade-5e7af95adf0b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '096304f8-be06-4dfd-9431-c213612a46ad', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-01 01:52:17', '2026-12-01 01:52:17', '2026-12-08 01:52:17', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('a5420773-c1be-428c-8cbc-62f1af6acae2', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cec81f3a-9bd4-4076-ba7d-8fe3e3c5fd46', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 15:05:41', '2026-12-06 15:45:39', '2026-12-13 15:05:41', '2026-12-06 15:45:39');
INSERT INTO `user_sessions` VALUES ('a7a74e35-c6bd-4eda-a82e-aca6af8e659f', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '8e38dcdb-b8b8-42b9-89a3-4e0f680d9aec', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 14:06:26', '2026-12-06 14:06:26', '2026-12-13 14:06:26', '2026-12-06 14:46:02');
INSERT INTO `user_sessions` VALUES ('aa2518fc-5346-4158-8238-e2f9d89335a2', '1540e71d-4390-450e-885c-71921b6b9f3b', '010ed59a-3e69-43cd-ad83-56db1cb08415', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 19:16:47', '2026-12-06 19:16:47', '2026-12-13 19:16:47', NULL);
INSERT INTO `user_sessions` VALUES ('ad45077e-f8d0-479d-91ad-915ae9b1ad17', '1540e71d-4390-450e-885c-71921b6b9f3b', '980a6ddf-4658-48ee-94c8-3f40a1041b33', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 00:33:08', '2026-12-12 00:34:54', '2026-12-19 00:33:08', '2026-12-12 00:35:58');
INSERT INTO `user_sessions` VALUES ('ad964c4f-10a7-4f4a-9f30-fa2db8e39132', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '8ef64cc1-0c14-4906-ae95-c752340d86f4', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 04:10:18', '2026-12-09 04:10:18', '2026-12-16 04:10:18', '2026-12-09 04:35:26');
INSERT INTO `user_sessions` VALUES ('ade38ed8-5802-4799-9b99-2d84f182d0b5', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9379e7ed-1891-4f9a-8394-3a10fb64877b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 00:48:39', '2026-12-09 00:48:39', '2026-12-16 00:48:39', '2026-12-09 01:05:05');
INSERT INTO `user_sessions` VALUES ('adf84e81-b73d-48e2-8c6f-00c45b05a21e', '1540e71d-4390-450e-885c-71921b6b9f3b', '44b3ee90-1dac-4430-b135-2175620447e4', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 08:43:38', '2026-12-02 08:43:38', '2026-12-09 08:43:38', '2026-12-02 08:45:45');
INSERT INTO `user_sessions` VALUES ('b0df9c73-94da-47ea-9f06-570a42071485', '25b5b383-b077-46af-bf9b-e4bd17258d31', '7e7b469c-c65e-4c22-a154-28fe5261c4ff', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 09:13:34', '2026-11-16 09:13:34', '2026-11-23 09:13:34', '2026-11-23 10:41:30');
INSERT INTO `user_sessions` VALUES ('b192f5f0-65ba-4a47-994b-2d507038fba3', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b79aa83e-d9db-4821-98d5-e59057ed98d2', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-22 08:41:02', '2026-11-22 10:45:33', '2026-11-29 08:41:02', '2026-11-22 11:56:24');
INSERT INTO `user_sessions` VALUES ('b24bbe68-c0c3-4105-915f-813200bc9af1', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cb4ed2d5-7953-4cca-9ce2-497c254e5bab', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 02:07:36', '2026-12-10 02:08:54', '2026-12-17 02:07:36', '2026-12-10 02:23:42');
INSERT INTO `user_sessions` VALUES ('b2980c45-d6e3-4983-b820-1a7a2f1e2c3d', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ee7db72b-1042-437a-bd89-e66ae7b72d82', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-22 20:03:18', '2026-11-22 20:03:18', '2026-11-29 20:03:18', NULL);
INSERT INTO `user_sessions` VALUES ('b30f2a28-09f1-4af4-bde1-dbfd9d3c1149', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '23c81091-724d-4594-8bc3-ba7f45b27581', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 01:22:54', '2026-12-09 01:22:54', '2026-12-16 01:22:54', '2026-12-09 01:47:47');
INSERT INTO `user_sessions` VALUES ('b465f15a-8210-4d25-83da-3515d8c03dad', '1540e71d-4390-450e-885c-71921b6b9f3b', '44cd46a7-10ca-484e-8006-a8b911dd9edc', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 17:31:52', '2026-11-22 17:31:52', '2026-11-29 17:31:52', NULL);
INSERT INTO `user_sessions` VALUES ('b485df1d-e3e2-4bc6-bd4c-dd067a42a226', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'd96451f5-4bbd-42b9-b40d-21c59d40fdb0', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 03:18:02', '2026-12-09 03:18:02', '2026-12-16 03:18:02', '2026-12-09 03:37:21');
INSERT INTO `user_sessions` VALUES ('b4a10c78-c797-4b0d-bfe9-7a6561da73e5', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cb8dde09-015a-4f19-9f7c-c1cebf00a052', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-22 11:56:40', '2026-11-22 18:53:55', '2026-11-29 11:56:40', '2026-11-22 18:53:56');
INSERT INTO `user_sessions` VALUES ('b57d585f-3a07-43d2-a193-4029239b3e72', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '2e1ed492-a767-46f4-8dc1-b652673761dc', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 02:11:54', '2026-12-09 02:11:54', '2026-12-16 02:11:54', '2026-12-09 02:34:02');
INSERT INTO `user_sessions` VALUES ('b7359dd8-581f-4745-b7e8-15850bb51f97', '1540e71d-4390-450e-885c-71921b6b9f3b', 'afd008be-a5bc-4647-8966-0c038de1cf2a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:00:02', '2026-12-06 13:00:02', '2026-12-13 13:00:02', '2026-12-06 13:16:04');
INSERT INTO `user_sessions` VALUES ('b77a97e1-0e94-428b-884c-10bbdc540c95', '1540e71d-4390-450e-885c-71921b6b9f3b', '42144ea8-e8be-4652-9099-f4d0d3344148', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-21 10:53:00', '2026-11-21 10:53:00', '2026-11-28 10:53:00', NULL);
INSERT INTO `user_sessions` VALUES ('b7e9b3b3-87cd-4da3-b813-27457eb20b2f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'cbe73b0e-f08a-445c-9472-10e01aa133df', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 18:02:06', '2026-11-16 18:02:06', '2026-11-23 18:02:06', NULL);
INSERT INTO `user_sessions` VALUES ('b93d8b0d-1cc1-47a2-b654-c1e1df2050ba', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ac147756-898f-4312-99f5-58511e7a6954', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 02:54:01', '2026-12-09 02:54:01', '2026-12-16 02:54:01', '2026-12-09 03:17:55');
INSERT INTO `user_sessions` VALUES ('bbc74c58-c3ce-4ef9-8ab6-8e5d7ab63348', '1540e71d-4390-450e-885c-71921b6b9f3b', 'e80ae436-90de-4e24-845e-90d4ba75a460', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 23:29:44', '2026-12-10 00:20:08', '2026-12-16 23:29:44', '2026-12-10 00:20:08');
INSERT INTO `user_sessions` VALUES ('bede9a29-6814-41e9-bd34-9b882cfcfe4b', '1540e71d-4390-450e-885c-71921b6b9f3b', '2367bc8b-f5df-485a-bbb3-78515e2dad10', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 03:44:53', '2026-12-04 03:44:53', '2026-12-11 03:44:53', NULL);
INSERT INTO `user_sessions` VALUES ('bf2f4aba-19eb-4f7f-9194-8e6656daf1b9', '1540e71d-4390-450e-885c-71921b6b9f3b', '29ae8db7-0f10-4eee-a9bf-ad0f19818431', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-17 14:27:15', '2026-11-17 14:27:15', '2026-11-24 14:27:15', NULL);
INSERT INTO `user_sessions` VALUES ('c18e10e9-ee32-4d01-bf7e-f466eb93cce7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '716cd40b-9afd-493c-9649-dd0e6da419a2', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 16:32:06', '2026-12-06 16:32:06', '2026-12-13 16:32:06', '2026-12-06 17:14:05');
INSERT INTO `user_sessions` VALUES ('c1bef6c1-db06-4895-a671-8c2861ad2172', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cdb770d1-78f7-4a06-8250-83ad6c88cfd5', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 03:45:51', '2026-11-16 03:45:51', '2026-11-23 03:45:51', '2026-11-23 08:39:41');
INSERT INTO `user_sessions` VALUES ('c3a435b3-04db-4a64-b6e9-aa9d61e353ff', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'df08f651-741c-4bc1-ac64-84bf5324364a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:25:18', '2026-12-04 01:25:18', '2026-12-11 01:25:18', '2026-12-04 02:15:45');
INSERT INTO `user_sessions` VALUES ('c452ee2a-db1f-4919-9fe1-ecd3f5191e92', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', 'f81a365a-525f-4825-90b4-3854e7e66ea2', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 00:54:47', '2026-12-12 00:54:47', '2026-12-19 00:54:47', '2026-12-12 00:54:54');
INSERT INTO `user_sessions` VALUES ('c4a9af61-9893-4a07-9c6b-3165309cd951', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '210db36c-06a3-4d0b-b0c9-95dcb78094d2', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 00:32:34', '2026-12-12 00:32:34', '2026-12-19 00:32:34', '2026-12-12 00:32:57');
INSERT INTO `user_sessions` VALUES ('c51bc938-3398-4e87-924b-588bea3e50e4', '1540e71d-4390-450e-885c-71921b6b9f3b', '9bf5851a-768b-48bf-9347-cdf936bfa6b9', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 22:24:52', '2026-12-09 22:39:55', '2026-12-16 22:24:52', '2026-12-09 22:39:55');
INSERT INTO `user_sessions` VALUES ('c65b59cf-82ba-47a4-8dc4-1dda5be25798', '1540e71d-4390-450e-885c-71921b6b9f3b', '80d2f2f6-7105-443e-8c87-32e533706e22', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 17:51:00', '2026-12-01 17:51:00', '2026-12-08 17:51:00', '2026-12-01 17:52:05');
INSERT INTO `user_sessions` VALUES ('ca9e67b3-842d-4cd7-8d5f-5f23a0c1ce68', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '2fe5cf91-f2d7-4502-8da8-fb8654718f79', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 00:55:45', '2026-12-12 00:55:45', '2026-12-19 00:55:45', '2026-12-12 00:55:49');
INSERT INTO `user_sessions` VALUES ('cbfb33e0-caf7-481c-a044-31614292fd61', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '03ac12e9-eea9-4e64-bf9e-e94353cbd603', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-07 02:52:48', '2026-12-07 02:52:48', '2026-12-14 02:52:48', '2026-12-09 00:48:30');
INSERT INTO `user_sessions` VALUES ('cca5526c-c86b-4716-8e7a-e592d7d429bd', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9ae98191-9be1-4ff8-b762-b43a845e4bf2', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 08:07:07', '2026-11-24 08:07:07', '2026-12-01 08:07:07', '2026-11-28 18:42:36');
INSERT INTO `user_sessions` VALUES ('cf7e9577-2b46-4254-88c5-09a791ce22fc', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7d464779-fcac-464b-a96b-b95314c12931', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 03:45:46', '2026-12-04 03:45:46', '2026-12-11 03:45:46', '2026-12-06 12:52:03');
INSERT INTO `user_sessions` VALUES ('cf93b7a2-ed0e-4485-b54d-bc4080654b6f', '1540e71d-4390-450e-885c-71921b6b9f3b', 'befad387-8896-4d2f-aa04-285ef99a5e0f', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 17:41:28', '2026-11-16 17:41:28', '2026-11-23 17:41:28', NULL);
INSERT INTO `user_sessions` VALUES ('cfd1a908-1a60-4d3e-94e5-3f46273e971a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'aeefdd09-b25b-4907-b346-99a903d6e095', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 00:22:56', '2026-12-04 00:22:56', '2026-12-11 00:22:56', '2026-12-04 00:47:13');
INSERT INTO `user_sessions` VALUES ('cfe4f95c-d553-4b1a-be85-f9130bee2635', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '1e34cf77-de89-4cc1-8266-7b7caf626c6b', 'REVOKED', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-30 15:40:20', '2026-11-30 15:40:20', '2026-12-07 15:40:20', '2026-12-10 04:03:35');
INSERT INTO `user_sessions` VALUES ('d0feb4b9-7fe2-463e-b4a7-4a9cbe4920ca', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fea08395-1d5d-4450-ab73-8c353ae977f4', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-17 14:58:55', '2026-11-17 14:58:55', '2026-11-24 14:58:55', NULL);
INSERT INTO `user_sessions` VALUES ('d1e44152-3545-4b40-9826-f1167ef85581', '25b5b383-b077-46af-bf9b-e4bd17258d31', '6c0bcce8-481b-4596-93fd-06923a25beef', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:47:19', '2026-11-24 07:47:19', '2026-12-01 07:47:19', NULL);
INSERT INTO `user_sessions` VALUES ('d23dbf3c-26dc-422f-98de-b1b0a9432602', '1540e71d-4390-450e-885c-71921b6b9f3b', 'dce00463-e651-42fe-b1ff-55e22505ee29', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 17:33:07', '2026-11-22 17:33:07', '2026-11-29 17:33:07', NULL);
INSERT INTO `user_sessions` VALUES ('d2a5ea74-48b8-4fc2-a28f-01c606792b9b', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ec31b960-2723-4b02-8775-049237d83f8b', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-23 06:57:04', '2026-11-23 06:57:04', '2026-11-30 06:57:04', NULL);
INSERT INTO `user_sessions` VALUES ('d3307f9a-c533-4d2e-a63c-7e0fc0dacd9b', '1540e71d-4390-450e-885c-71921b6b9f3b', '4c1a80a7-e90f-47e5-ac65-b05cea422977', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-10 01:59:08', '2026-12-10 02:07:22', '2026-12-17 01:59:08', '2026-12-10 02:07:27');
INSERT INTO `user_sessions` VALUES ('d4a5a4bf-6ddc-4a05-b05a-19312584ac80', '1540e71d-4390-450e-885c-71921b6b9f3b', '8917c744-f38a-4d2a-ab62-578d1526a7d5', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 18:15:53', '2026-11-23 18:31:08', '2026-11-30 18:15:53', '2026-11-23 18:31:08');
INSERT INTO `user_sessions` VALUES ('d59582d7-4962-472a-af91-be5149c2aba6', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a0333490-45e4-4e16-b5c4-ed7f14fa6d7f', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:43:29', '2026-11-24 07:43:29', '2026-12-01 07:43:29', NULL);
INSERT INTO `user_sessions` VALUES ('db11ac60-d3c6-4d11-a2e0-9f62d05614c1', 'bb732b02-39d7-441d-a560-a8dd8eeb1a60', '5eed1c51-6ade-453c-8b61-09cb10c2686c', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 01:09:12', '2026-12-12 01:09:12', '2026-12-19 01:09:12', '2026-12-12 01:09:54');
INSERT INTO `user_sessions` VALUES ('db9a6b8d-c254-4ee4-8cf0-ce4b72abc612', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b41b3358-b267-4336-a56c-be7ef6b2993d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 05:16:21', '2026-11-23 07:11:48', '2026-11-30 05:16:21', '2026-11-23 07:11:48');
INSERT INTO `user_sessions` VALUES ('dca41721-29bb-41ad-986c-ef6285d28bcd', '1540e71d-4390-450e-885c-71921b6b9f3b', 'a0b91e49-90a5-4a7f-913c-168cf50e6b18', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 02:17:35', '2026-12-04 02:17:35', '2026-12-11 02:17:35', NULL);
INSERT INTO `user_sessions` VALUES ('dd18185c-05d0-47ce-a184-c5a7a235e159', '1540e71d-4390-450e-885c-71921b6b9f3b', '80747faa-0b13-48c7-85ef-17c9792a5ffe', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:18:27', '2026-12-04 01:18:27', '2026-12-11 01:18:27', '2026-12-04 01:18:31');
INSERT INTO `user_sessions` VALUES ('de88f0d5-1c75-4aac-b195-5252a78c1a81', '1540e71d-4390-450e-885c-71921b6b9f3b', '268484a6-4f20-4234-9d18-916c09645723', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-02 08:39:10', '2026-12-02 08:39:10', '2026-12-09 08:39:10', '2026-12-02 08:43:29');
INSERT INTO `user_sessions` VALUES ('dee4cccb-818a-4af8-9336-ccea66d3f9f0', 'f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 'cf8fcbf4-998f-4547-961b-f81c47707f34', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-28 18:42:48', '2026-11-28 18:42:48', '2026-12-05 18:42:48', '2026-11-28 18:43:13');
INSERT INTO `user_sessions` VALUES ('df10e8c0-2396-4804-bca9-f0f8ef633215', '1540e71d-4390-450e-885c-71921b6b9f3b', '663d9598-e8d8-4bbd-822e-e28cdd652d30', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 17:47:54', '2026-11-16 17:47:54', '2026-11-23 17:47:54', NULL);
INSERT INTO `user_sessions` VALUES ('e0119e69-3b83-497f-95ad-c9006812e619', '1540e71d-4390-450e-885c-71921b6b9f3b', '34f5c087-4c18-44b9-bd3b-5223eaf6e33e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:24:55', '2026-12-04 01:24:55', '2026-12-11 01:24:55', '2026-12-04 01:25:10');
INSERT INTO `user_sessions` VALUES ('e0507720-5046-4568-88d6-3b408084f469', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ad341798-0ef6-4225-856b-a3f428148231', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 03:52:05', '2026-11-24 05:21:03', '2026-12-01 03:52:05', '2026-11-24 05:21:03');
INSERT INTO `user_sessions` VALUES ('e216de91-6401-48fc-bd54-691e12a926eb', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f3a5362d-7cc8-4560-81a9-e026f6ea2763', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 23:11:30', '2026-12-09 23:29:37', '2026-12-16 23:11:30', '2026-12-09 23:29:37');
INSERT INTO `user_sessions` VALUES ('e2dbceac-6382-4980-bbfc-612590c44a8f', '1540e71d-4390-450e-885c-71921b6b9f3b', '34ed2bd6-f279-4122-900d-3759e461d064', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 09:13:59', '2026-11-16 09:13:59', '2026-11-23 09:13:59', NULL);
INSERT INTO `user_sessions` VALUES ('e2ef12d4-1154-4357-a773-fc28da74b80e', '1540e71d-4390-450e-885c-71921b6b9f3b', '07a1dab4-4a34-4f75-8bc0-2fa5ed522d36', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 20:04:11', '2026-12-06 20:04:11', '2026-12-13 20:04:11', NULL);
INSERT INTO `user_sessions` VALUES ('e329f309-5275-4582-93f1-ee8d83b61dca', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'ac68342e-c0d3-465c-8553-3b02ed677c9d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 17:14:21', '2026-12-06 17:14:21', '2026-12-13 17:14:21', '2026-12-06 20:04:01');
INSERT INTO `user_sessions` VALUES ('e3331021-4571-4d63-ac98-966a7111e605', '1540e71d-4390-450e-885c-71921b6b9f3b', '2968d58f-d7ef-46a0-8d00-602ee37a1d8e', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-19 17:28:07', '2026-11-19 17:28:07', '2026-11-26 17:28:07', NULL);
INSERT INTO `user_sessions` VALUES ('e3900009-149a-41a5-9cdb-0331896ad121', '1540e71d-4390-450e-885c-71921b6b9f3b', 'ad745ed6-711e-4269-b7ee-653fb96ec3d6', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:13:02', '2026-12-04 01:13:02', '2026-12-11 01:13:02', '2026-12-04 01:13:29');
INSERT INTO `user_sessions` VALUES ('e3af57bb-f790-438f-8053-d68d72f11e91', '1540e71d-4390-450e-885c-71921b6b9f3b', '9fe90d4d-3f0d-4354-88d5-f46af2a01301', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:00:44', '2026-12-01 23:00:44', '2026-12-08 23:00:44', '2026-12-01 23:05:44');
INSERT INTO `user_sessions` VALUES ('e49566da-7316-48d0-bc62-51e694e5241b', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '68d6c304-930c-4c1b-a638-d13b516a39fc', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 23:25:18', '2026-12-01 23:25:18', '2026-12-08 23:25:18', '2026-12-01 23:25:51');
INSERT INTO `user_sessions` VALUES ('e4baae5d-d3ad-4e2d-86c3-ee21eeaeffe0', '1540e71d-4390-450e-885c-71921b6b9f3b', 'c95993ab-9ee7-4af2-9d82-bacae6116f9a', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 16:24:54', '2026-12-06 16:24:54', '2026-12-13 16:24:54', NULL);
INSERT INTO `user_sessions` VALUES ('e529a501-79d9-46fa-a1e8-d8ab99639b5c', '1540e71d-4390-450e-885c-71921b6b9f3b', '97268804-145d-4dda-b291-06c7991e30c1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-03 23:17:22', '2026-12-03 23:17:22', '2026-12-10 23:17:22', '2026-12-03 23:33:05');
INSERT INTO `user_sessions` VALUES ('e54b4661-c76c-4687-9584-76e57c60da52', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f0aa9a53-3539-47cb-b7f2-2e18606ac36a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 06:55:53', '2026-11-24 06:55:53', '2026-12-01 06:55:53', NULL);
INSERT INTO `user_sessions` VALUES ('e701c721-2904-4f87-9444-dca2b310c42c', '1540e71d-4390-450e-885c-71921b6b9f3b', '68269f86-ed5b-4667-b5a4-ed3fb8998be9', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 08:39:25', '2026-11-23 08:54:28', '2026-11-30 08:39:25', '2026-11-23 08:54:28');
INSERT INTO `user_sessions` VALUES ('e777f1e5-1990-40b8-ae79-5dab26b4d0bc', '1540e71d-4390-450e-885c-71921b6b9f3b', '9ba89bad-d6d6-46f2-be2f-9e08f92902c7', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '0:0:0:0:0:0:0:1', '2026-11-16 17:36:58', '2026-11-16 17:36:58', '2026-11-23 17:36:58', NULL);
INSERT INTO `user_sessions` VALUES ('e8ccffe6-79a2-4abe-b1ad-d59962099d74', '1540e71d-4390-450e-885c-71921b6b9f3b', '962f5c15-a2f8-4455-90c5-10f34e55ba9d', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 14:46:10', '2026-12-06 15:05:35', '2026-12-13 14:46:10', '2026-12-06 15:05:35');
INSERT INTO `user_sessions` VALUES ('e93bf459-dc94-49bb-a7ec-0737094fb724', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b6799267-b081-487c-90e3-381ae3cdb856', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 15:05:12', '2026-12-01 15:26:02', '2026-12-08 15:05:12', '2026-12-01 15:26:02');
INSERT INTO `user_sessions` VALUES ('e9cd3d70-bf7d-4d4c-adb0-e5f088f628fa', '25b5b383-b077-46af-bf9b-e4bd17258d31', 'adc2d7b2-aab0-4f73-9f6d-bf5121ae46f5', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-24 07:04:29', '2026-11-24 07:04:29', '2026-12-01 07:04:29', NULL);
INSERT INTO `user_sessions` VALUES ('ec0cf397-51a3-4d97-807f-d5a1ddd90d99', '1540e71d-4390-450e-885c-71921b6b9f3b', 'fed3ee39-cea6-47e3-82d1-4cb4b5b376f8', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 01:21:06', '2026-12-04 01:21:06', '2026-12-11 01:21:06', NULL);
INSERT INTO `user_sessions` VALUES ('ec1fb7cd-9397-40cf-be8d-d240425de969', '1540e71d-4390-450e-885c-71921b6b9f3b', 'f4c7bde4-1521-4d4f-874c-3e362e50022e', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-09 02:27:01', '2026-12-09 03:20:46', '2026-12-16 02:27:01', '2026-12-09 03:20:46');
INSERT INTO `user_sessions` VALUES ('ee0a5536-556a-4c10-b4aa-e611eca7e2fb', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '19fcc6a4-1bd5-4feb-a139-8db4371c971b', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-04 02:16:19', '2026-12-04 02:16:19', '2026-12-11 02:16:19', '2026-12-04 02:36:01');
INSERT INTO `user_sessions` VALUES ('eeabe087-f728-42ac-9098-cd513446e300', '1540e71d-4390-450e-885c-71921b6b9f3b', '3dc3f143-974a-464f-91ba-89d5d5997bef', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-23 06:44:14', '2026-11-23 06:44:14', '2026-11-30 06:44:14', NULL);
INSERT INTO `user_sessions` VALUES ('f1b347f2-421e-4eb2-9e49-bca58094b8a1', 'f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', '6c015ca0-96ee-4a8d-9821-55c76ca3c184', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 10:40:13', '2026-12-01 10:40:13', '2026-12-08 10:40:13', '2026-12-01 10:57:14');
INSERT INTO `user_sessions` VALUES ('f31bbbe7-9c3a-4ecb-ab03-caa7fa1c24e7', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '430c5450-563e-4dc6-b7c0-9404f79554b9', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 10:57:24', '2026-12-01 10:57:24', '2026-12-08 10:57:24', '2026-12-01 11:42:47');
INSERT INTO `user_sessions` VALUES ('f4eec3ed-b7f2-4668-a6ca-14dfcf02a20b', '1540e71d-4390-450e-885c-71921b6b9f3b', '32ee3764-2a33-41c9-8bed-1c6f81c884a2', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 06:47:42', '2026-11-22 06:47:42', '2026-11-29 06:47:42', NULL);
INSERT INTO `user_sessions` VALUES ('f4fec4f7-1ad6-4948-ba1d-f6090e8e5486', '1540e71d-4390-450e-885c-71921b6b9f3b', '79a4cdda-ec3a-474c-bd83-c13fd30fcf17', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-11-23 18:31:35', '2026-11-24 03:51:49', '2026-11-30 18:31:35', '2026-11-24 03:51:49');
INSERT INTO `user_sessions` VALUES ('f55d6271-fbac-4e11-9a6c-3d127022ec05', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '419241c6-aced-4f61-a1b5-006fc3a5f3a1', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 18:51:55', '2026-12-06 18:51:55', '2026-12-13 18:51:55', '2026-12-06 18:59:06');
INSERT INTO `user_sessions` VALUES ('f64c1db7-7628-4027-bcc5-a6391d941d1e', '1540e71d-4390-450e-885c-71921b6b9f3b', 'b0fe3e7b-b8ab-4a57-9001-60c2ba480b7b', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-12-06 19:38:00', '2026-12-06 19:38:00', '2026-12-13 19:38:00', NULL);
INSERT INTO `user_sessions` VALUES ('f7679adf-496b-4df2-b836-d547a36c484a', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '7d5168be-1e36-4f69-9f73-2c76783642af', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 13:22:06', '2026-12-06 13:22:06', '2026-12-13 13:22:06', '2026-12-06 14:45:58');
INSERT INTO `user_sessions` VALUES ('f7c9d787-1a53-4fa9-8cde-c6f195a23f5d', '39411a71-7a66-4f03-9263-9db7245eb1d9', '6a6f4449-514e-4a5e-a3b4-f2cdc4cea68a', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 01:14:57', '2026-12-12 01:51:49', '2026-12-19 01:14:57', '2026-12-12 01:52:05');
INSERT INTO `user_sessions` VALUES ('f8db2e98-7d27-478d-a76c-c5014b7f15da', '69dba26d-cf24-4768-b581-176c3c45cae9', '13a4d59c-2217-456d-b82f-c2d118783cb5', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 01:55:10', '2026-12-12 02:30:45', '2026-12-19 01:55:10', NULL);
INSERT INTO `user_sessions` VALUES ('f9e7093c-7f72-4d10-951f-d2bc81b72af1', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '9eb1fb47-9774-4c09-b251-23f8e4dd99ba', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-06 20:05:42', '2026-12-06 20:05:42', '2026-12-13 20:05:42', '2026-12-07 02:51:50');
INSERT INTO `user_sessions` VALUES ('fa0a5b5a-510c-45ed-99c4-e171b84f4eac', 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', '57d0b2a4-64b6-4cf9-be79-cd56a5668268', 'REVOKED', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-01 03:07:33', '2026-12-01 03:07:33', '2026-12-08 03:07:33', '2026-12-01 03:18:38');
INSERT INTO `user_sessions` VALUES ('fa1341cb-5b75-4a51-bdf0-9516a0e74a26', '1540e71d-4390-450e-885c-71921b6b9f3b', '7b9c8038-e62f-42ed-8447-3e6168343646', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-16 16:28:34', '2026-11-16 16:28:34', '2026-11-23 16:28:34', NULL);
INSERT INTO `user_sessions` VALUES ('fa9c6894-dae9-4067-a984-7ea3f7458dfe', '1540e71d-4390-450e-885c-71921b6b9f3b', '4e3ca74a-d58c-43aa-af17-6f2fddc02ce9', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-22 10:05:45', '2026-11-22 10:06:34', '2026-11-29 10:05:45', NULL);
INSERT INTO `user_sessions` VALUES ('fb8bfce4-a757-4c0e-98db-e5c04816b844', '1540e71d-4390-450e-885c-71921b6b9f3b', '8d2cfe5d-2c95-45aa-9367-68cc38a2730c', 'ACTIVE', NULL, 'PostmanRuntime/7.53.0', '0:0:0:0:0:0:0:1', '2026-11-16 15:56:59', '2026-11-16 15:56:59', '2026-11-23 15:56:59', NULL);
INSERT INTO `user_sessions` VALUES ('fbce3fba-8a28-4c6d-abc8-fa196db0e0e7', 'a66623f4-510d-47d6-b8d5-6ce0aab61235', '99bf13ad-ef56-49d4-b590-38126110e4a5', 'ACTIVE', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', '0:0:0:0:0:0:0:1', '2026-12-12 00:58:33', '2026-12-12 00:58:33', '2026-12-19 00:58:33', NULL);

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE','LOCKED','SUSPENDED','PENDING_VERIFICATION') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING_VERIFICATION',
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `email_verified_at` datetime NULL DEFAULT NULL,
  `auth_version` bigint NOT NULL DEFAULT 0,
  `mfa_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `mfa_enabled_at` datetime NULL DEFAULT NULL,
  `last_login_at` datetime NULL DEFAULT NULL,
  `last_login_ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `password_changed_at` datetime NULL DEFAULT NULL,
  `failed_login_attempts` int NOT NULL DEFAULT 0,
  `locked_until` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  `avatar_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `google_subject` varchar(255) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
  `facebook_subject` varchar(255) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_users_email`(`email` ASC) USING BTREE,
  UNIQUE INDEX `uk_users_google_subject`(`google_subject` ASC) USING BTREE,
  UNIQUE INDEX `uk_users_facebook_subject`(`facebook_subject` ASC) USING BTREE,
  INDEX `idx_users_status`(`status` ASC) USING BTREE,
  INDEX `idx_users_auth_version`(`id` ASC, `auth_version` ASC) USING BTREE,
  INDEX `idx_users_created_at`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES ('1540e71d-4390-450e-885c-71921b6b9f3b', 'qtv@yopmail.com', '$2a$10$vt4SXPeNGXShH1IS.dKdM.OplotSK9TUv5Kh5PvHY6bdd.mcpD74m', 'Quản trị viên', '0989098070', 'ACTIVE', 1, '2026-11-16 09:10:41', 0, 0, NULL, '2026-12-12 05:08:09', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-16 09:10:21', '2026-12-12 05:08:09', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQRLVSdWJoepwWChLQek9bAEonIehVnFflRebosS4FcN_JGo66ymgVq9I&s=10', NULL, NULL);
INSERT INTO `users` VALUES ('25b5b383-b077-46af-bf9b-e4bd17258d31', 'nnva@yopmail.com', '$2a$10$1s6LXkrV9GDyaD3f9VOWTOkjFkhZir2FDHZvJyBekrGjeWBEf7/Lu', 'Nhân viên A', '0987543456', 'ACTIVE', 1, '2026-11-16 09:09:40', 4, 0, NULL, '2026-12-12 09:55:22', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-16 09:09:03', '2026-12-12 09:55:22', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReCpePr4Xa7ImA0NueCvOL5p9dJDY05ct4AUvJVM45cF-u1OTLM20hg4Au&s=10', NULL, NULL);
INSERT INTO `users` VALUES ('39411a71-7a66-4f03-9263-9db7245eb1d9', 'nhng@yopmail.com', '$2a$10$xH2WkIOWPABfxmY8UwE54untxDuYTwFQJJ4SUnjGh5qhARj3YjAf2', 'Nhung Yến', '0987123145', 'ACTIVE', 1, '2026-12-12 01:14:46', 0, 0, NULL, '2026-12-12 01:14:57', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 07:35:12', '2026-12-12 02:50:01', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('53f76ed7-b2f2-40f9-a432-1317b7f5542d', 'ha@yopmail.com', '$2a$10$KeH60.9lOwBza7koe6fb3OpHyXuFDjY60Uum4QkJJ.lUC7FNB6lti', 'Lê Thị Hạ', '0989098907', 'PENDING_VERIFICATION', 0, NULL, 0, 0, NULL, NULL, NULL, NULL, 0, NULL, '2026-12-12 00:36:56', '2026-12-12 02:50:41', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReCpePr4Xa7ImA0NueCvOL5p9dJDY05ct4AUvJVM45cF-u1OTLM20hg4Au&s=10', NULL, NULL);
INSERT INTO `users` VALUES ('69dba26d-cf24-4768-b581-176c3c45cae9', 'leyennhung007904@gmail.com', '$2a$10$07he4zNwVA8jOzCKFJU1QuBIXzhOz28dKfap4/QwP4tKIxU4MIjrG', 'Nhung Lê Yến', NULL, 'ACTIVE', 1, '2026-12-12 01:52:26', 0, 0, NULL, '2026-12-12 01:55:10', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-12-12 01:52:26', '2026-12-12 02:50:57', 'https://cdn-media.sforum.vn/storage/app/media/ctv_seo8/ctv_phung/avatar-vo-tri/avatar-vo-tri-1.jpg', '109157153671388919391', NULL);
INSERT INTO `users` VALUES ('838c6662-1dbc-4865-9b1e-d807825770fa', 'hanh@yopmail.com', '$2a$10$.d.oSzBxSJzBXZA8qPhhKeqevZFiOwk6dJ5R/e6K6u5klvomnzY2S', 'Lê Văn Hành', '0978234167', 'PENDING_VERIFICATION', 0, NULL, 0, 0, NULL, NULL, NULL, NULL, 0, NULL, '2026-11-24 07:36:51', '2026-12-12 02:50:40', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReCpePr4Xa7ImA0NueCvOL5p9dJDY05ct4AUvJVM45cF-u1OTLM20hg4Au&s=10', NULL, NULL);
INSERT INTO `users` VALUES ('a66623f4-510d-47d6-b8d5-6ce0aab61235', 'hanminh@yopmail.com', '$2a$10$lXZAD1uYmKNhH/lEL8GIsu.1p1odldaGi9gwghb12AASs/yjInoou', 'Hàn Minh', '0912131656', 'ACTIVE', 1, '2026-12-12 00:54:16', 3, 0, NULL, '2026-12-12 00:58:33', '0:0:0:0:0:0:0:1', '2026-12-12 00:58:25', 0, NULL, '2026-12-12 00:53:44', '2026-12-12 00:58:33', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('b61a8795-e631-4f66-ab8d-c5e5b2fc4b6d', 'lynhung0790@gmail.com', '$2a$10$nacyKTTFOTeP/X4rSU6I1uxKY4trDGUHy.x34fPVDe/TmK/5OwL/K', 'Yến Nhunng', NULL, 'ACTIVE', 0, NULL, 0, 0, NULL, '2026-12-12 09:54:24', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-12-12 02:48:39', '2026-12-12 09:54:25', 'https://cdn-media.sforum.vn/storage/app/media/ctv_seo8/ctv_phung/avatar-vo-tri/avatar-vo-tri-1.jpg', NULL, '4518593618470367');
INSERT INTO `users` VALUES ('bb732b02-39d7-441d-a560-a8dd8eeb1a60', 'ngoctuyet@yopmail.com', '$2a$10$6xlKXXltdpPUli5MseF4IeOAXA5eXILDbjKWXMftQTyKQ3yUbMcFu', 'Ngọc Tuyết', '0912175647', 'ACTIVE', 1, '2026-12-12 01:08:56', 0, 0, NULL, '2026-12-12 01:09:12', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-12-12 01:05:27', '2026-12-12 01:09:12', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('c1d428c4-c045-4042-a553-d6dfa7a8b84f', 'cus@yopmail.com', '$2a$10$ljmtjbYR6aLabC7tJ7hw1OuRahQzre1CrMpxCaJ.HNJxvE3.9PAme', 'Cus.tom', '0989078907', 'ACTIVE', 1, '2026-11-16 03:45:25', 3, 0, NULL, '2026-12-12 00:32:34', '0:0:0:0:0:0:0:1', '2026-12-10 04:04:02', 0, NULL, '2026-11-16 03:45:01', '2026-12-12 00:32:34', 'https://res.cloudinary.com/kpzrxlj5/image/upload/v1796850162/watch/user/152113e0-8b62-4138-9978-3f1267d1945c.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c201-7b6e-4d90-8f13-26b0e6c98a01', 'nguyenvana@yopmail.com', '$2a$10$2QfN.4vkIWf663YmFXrJ3uESz5Vlqda7vGOw3t3zM7t.wR6fgvUp.', 'Nguyễn Văn An', '0912345601', 'ACTIVE', 1, '2026-11-24 08:00:00', 0, 0, NULL, '2026-12-01 10:40:13', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:00:00', '2026-12-01 10:40:13', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c202-7b6e-4d90-8f13-26b0e6c98a02', 'tranthibich@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Trần Thị Bích', '0912345602', 'ACTIVE', 1, '2026-11-24 08:05:00', 0, 0, NULL, '2026-11-24 08:05:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:05:00', '2026-12-12 02:50:58', 'https://cdn-media.sforum.vn/storage/app/media/ctv_seo8/ctv_phung/avatar-vo-tri/avatar-vo-tri-1.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c203-7b6e-4d90-8f13-26b0e6c98a03', 'leminhcuong@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Lê Minh Cường', '0912345603', 'ACTIVE', 1, '2026-11-24 08:10:00', 0, 0, NULL, '2026-11-24 08:10:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:10:00', '2026-12-12 02:50:02', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c204-7b6e-4d90-8f13-26b0e6c98a04', 'phamthidung@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Phạm Thị Dung', '0912345604', 'ACTIVE', 1, '2026-11-24 08:15:00', 0, 0, NULL, '2026-11-24 08:15:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:15:00', '2026-12-12 02:50:54', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReCpePr4Xa7ImA0NueCvOL5p9dJDY05ct4AUvJVM45cF-u1OTLM20hg4Au&s=10', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c205-7b6e-4d90-8f13-26b0e6c98a05', 'hoangquoce@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Hoàng Quốc Em', '0912345605', 'ACTIVE', 1, '2026-11-24 08:20:00', 0, 0, NULL, '2026-11-24 08:20:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:20:00', '2026-12-12 02:50:21', 'https://jbagy.me/wp-content/uploads/2025/03/hinh-anh-cute-avatar-vo-tri-2.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c206-7b6e-4d90-8f13-26b0e6c98a06', 'vothifung@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Võ Thị Phương', '0912345606', 'ACTIVE', 1, '2026-11-24 08:25:00', 0, 0, NULL, '2026-11-24 08:25:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:25:00', '2026-11-24 08:25:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c207-7b6e-4d90-8f13-26b0e6c98a07', 'dangminhgiang@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Đặng Minh Giang', '0912345607', 'ACTIVE', 1, '2026-11-24 08:30:00', 0, 0, NULL, '2026-11-24 08:30:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:30:00', '2026-12-12 02:50:03', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c208-7b6e-4d90-8f13-26b0e6c98a08', 'buithihanh@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Bùi Thị Hạnh', '0912345608', 'ACTIVE', 1, '2026-11-24 08:35:00', 0, 0, NULL, '2026-11-24 08:35:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:35:00', '2026-11-24 08:35:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c209-7b6e-4d90-8f13-26b0e6c98a09', 'ngothikhanh@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Ngô Thị Khánh', '0912345609', 'ACTIVE', 1, '2026-11-24 08:40:00', 0, 0, NULL, '2026-11-24 08:40:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:40:00', '2026-12-12 02:50:59', 'https://cdn-media.sforum.vn/storage/app/media/ctv_seo8/ctv_phung/avatar-vo-tri/avatar-vo-tri-1.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c210-7b6e-4d90-8f13-26b0e6c98a10', 'dophuonglinh@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Đỗ Phương Linh', '0912345610', 'ACTIVE', 1, '2026-11-24 08:45:00', 0, 0, NULL, '2026-11-24 08:45:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 08:45:00', '2026-12-12 02:50:03', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c211-7b6e-4d90-8f13-26b0e6c98a11', 'nguyenthanhnam@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Nguyễn Thành Nam', '0912345611', 'ACTIVE', 1, '2026-11-24 09:00:00', 0, 0, NULL, '2026-11-24 09:00:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:00:00', '2026-11-24 09:00:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c212-7b6e-4d90-8f13-26b0e6c98a12', 'tranhoangphuc@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Trần Hoàng Phúc', '0912345612', 'ACTIVE', 1, '2026-11-24 09:05:00', 0, 0, NULL, '2026-11-24 09:05:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:05:00', '2026-11-24 09:05:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c213-7b6e-4d90-8f13-26b0e6c98a13', 'lethithao@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Lê Thị Thảo', '0912345613', 'ACTIVE', 1, '2026-11-24 09:10:00', 0, 0, NULL, '2026-11-24 09:10:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:10:00', '2026-12-12 02:50:05', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c214-7b6e-4d90-8f13-26b0e6c98a14', 'phamquochuy@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Phạm Quốc Huy', '0912345614', 'ACTIVE', 1, '2026-11-24 09:15:00', 0, 0, NULL, '2026-11-24 09:15:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:15:00', '2026-11-24 09:15:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c215-7b6e-4d90-8f13-26b0e6c98a15', 'vominhtri@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Võ Minh Trí', '0912345615', 'ACTIVE', 1, '2026-11-24 09:20:00', 0, 0, NULL, '2026-11-24 09:20:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:20:00', '2026-12-12 02:50:17', 'https://jbagy.me/wp-content/uploads/2025/03/hinh-anh-cute-avatar-vo-tri-2.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c216-7b6e-4d90-8f13-26b0e6c98a16', 'buitrucly@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Bùi Trúc Ly', '0912345616', 'ACTIVE', 1, '2026-11-24 09:25:00', 0, 0, NULL, '2026-11-24 09:25:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:25:00', '2026-11-24 09:25:00', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c217-7b6e-4d90-8f13-26b0e6c98a17', 'danghoanglong@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Đặng Hoàng Long', '0912345617', 'ACTIVE', 1, '2026-11-24 09:30:00', 0, 0, NULL, '2026-11-24 09:30:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:30:00', '2026-12-12 02:51:01', 'https://cdn-media.sforum.vn/storage/app/media/ctv_seo8/ctv_phung/avatar-vo-tri/avatar-vo-tri-1.jpg', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c218-7b6e-4d90-8f13-26b0e6c98a18', 'ngothimyhanh@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Ngô Thị Mỹ Hạnh', '0912345618', 'ACTIVE', 1, '2026-11-24 09:35:00', 0, 0, NULL, '2026-11-24 09:35:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:35:00', '2026-12-12 02:50:16', 'https://cdn11.dienmaycholon.vn/filewebdmclnew/public/userupload/files/Image%20FP_2024/avatar-cute-60.png', NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c219-7b6e-4d90-8f13-26b0e6c98a19', 'dothanhdat@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Đỗ Thành Đạt', '0912345619', 'ACTIVE', 1, '2026-11-24 09:40:00', 1, 0, NULL, '2026-11-24 09:40:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:40:00', '2026-11-24 07:46:26', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f1a5c220-7b6e-4d90-8f13-26b0e6c98a20', 'hoangngocmai@yopmail.com', '$2a$10$xlWTuASkgqmQjV3.NVArnO91UnIBhrL0FvnVLy75qUSr/bXAzUzwS', 'Hoàng Ngọc Mai', '0912345620', 'LOCKED', 1, '2026-11-24 09:45:00', 1, 0, NULL, '2026-11-24 09:45:00', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-24 09:45:00', '2026-11-24 07:45:45', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f4d1d558-21e1-4bfc-80a7-d1d4b7b2f51c', 'khachne@yopmail.com', '$2a$10$JDhAplbFzlKSMLdwBakGZOl8yGJdGEYO2yZTpltOX.IIWMuh8x2rW', 'Khánh Ne', '0923412345', 'ACTIVE', 1, '2026-11-17 17:12:28', 4, 0, NULL, '2026-11-28 18:42:48', '0:0:0:0:0:0:0:1', NULL, 0, NULL, '2026-11-17 17:12:11', '2026-11-28 18:42:48', NULL, NULL, NULL);
INSERT INTO `users` VALUES ('f528135d-a6b5-494b-b411-7eaa97de5fc4', 'khachhang@yopmail.com', '$2a$10$o/Z6/lJLJIvTkvV1OHjYFOB07b0S2RF/S0wsqFEApD/hEWHzaLWVS', 'Khach hang', '0972317839', 'PENDING_VERIFICATION', 0, NULL, 0, 0, NULL, NULL, NULL, NULL, 0, NULL, '2026-12-02 01:11:27', '2026-12-12 02:50:20', 'https://jbagy.me/wp-content/uploads/2025/03/hinh-anh-cute-avatar-vo-tri-2.jpg', NULL, NULL);

-- ----------------------------
-- Table structure for variant_attribute_values
-- ----------------------------
DROP TABLE IF EXISTS `variant_attribute_values`;
CREATE TABLE `variant_attribute_values`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `variant_id` bigint NOT NULL,
  `attribute_id` bigint NOT NULL,
  `attribute_value_id` bigint NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_variant_attribute`(`variant_id` ASC, `attribute_id` ASC) USING BTREE,
  UNIQUE INDEX `uk_variant_attribute`(`variant_id` ASC, `attribute_id` ASC) USING BTREE,
  INDEX `idx_vav_attribute_value`(`attribute_value_id` ASC) USING BTREE,
  CONSTRAINT `fk_vav_value` FOREIGN KEY (`attribute_value_id`) REFERENCES `attribute_values` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_vav_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 143 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of variant_attribute_values
-- ----------------------------
INSERT INTO `variant_attribute_values` VALUES (1, 1, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (2, 1, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (3, 1, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (4, 2, 1, 1);
INSERT INTO `variant_attribute_values` VALUES (5, 2, 2, 4);
INSERT INTO `variant_attribute_values` VALUES (6, 2, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (7, 3, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (8, 3, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (9, 3, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (10, 4, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (11, 4, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (12, 4, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (13, 5, 1, 1);
INSERT INTO `variant_attribute_values` VALUES (14, 5, 2, 4);
INSERT INTO `variant_attribute_values` VALUES (15, 5, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (16, 6, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (17, 6, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (18, 6, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (19, 7, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (20, 7, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (21, 7, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (22, 8, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (23, 8, 1, 12);
INSERT INTO `variant_attribute_values` VALUES (24, 8, 2, 14);
INSERT INTO `variant_attribute_values` VALUES (25, 9, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (26, 9, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (27, 9, 2, 13);
INSERT INTO `variant_attribute_values` VALUES (28, 10, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (29, 10, 2, 15);
INSERT INTO `variant_attribute_values` VALUES (30, 10, 3, 17);
INSERT INTO `variant_attribute_values` VALUES (31, 11, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (32, 11, 2, 16);
INSERT INTO `variant_attribute_values` VALUES (33, 11, 3, 17);
INSERT INTO `variant_attribute_values` VALUES (34, 12, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (35, 12, 2, 15);
INSERT INTO `variant_attribute_values` VALUES (36, 12, 3, 18);
INSERT INTO `variant_attribute_values` VALUES (37, 13, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (38, 13, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (39, 13, 3, 18);
INSERT INTO `variant_attribute_values` VALUES (40, 14, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (41, 14, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (42, 14, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (43, 15, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (44, 15, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (45, 15, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (46, 16, 1, 1);
INSERT INTO `variant_attribute_values` VALUES (47, 16, 2, 4);
INSERT INTO `variant_attribute_values` VALUES (48, 16, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (49, 17, 1, 1);
INSERT INTO `variant_attribute_values` VALUES (50, 17, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (51, 17, 2, 22);
INSERT INTO `variant_attribute_values` VALUES (52, 18, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (53, 18, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (54, 18, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (55, 19, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (56, 19, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (57, 19, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (58, 20, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (59, 20, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (60, 20, 3, 24);
INSERT INTO `variant_attribute_values` VALUES (61, 21, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (62, 21, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (63, 21, 3, 24);
INSERT INTO `variant_attribute_values` VALUES (64, 22, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (65, 22, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (66, 22, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (67, 23, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (68, 23, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (69, 23, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (70, 24, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (71, 24, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (72, 24, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (73, 25, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (74, 25, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (75, 25, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (76, 26, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (77, 26, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (78, 26, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (79, 27, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (80, 27, 2, 4);
INSERT INTO `variant_attribute_values` VALUES (81, 27, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (82, 28, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (83, 28, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (84, 28, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (85, 29, 1, 20);
INSERT INTO `variant_attribute_values` VALUES (86, 29, 2, 23);
INSERT INTO `variant_attribute_values` VALUES (87, 29, 3, 26);
INSERT INTO `variant_attribute_values` VALUES (88, 30, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (89, 30, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (90, 30, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (91, 31, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (92, 31, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (93, 31, 1, 19);
INSERT INTO `variant_attribute_values` VALUES (94, 32, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (95, 32, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (96, 32, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (97, 33, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (98, 33, 1, 20);
INSERT INTO `variant_attribute_values` VALUES (99, 33, 2, 23);
INSERT INTO `variant_attribute_values` VALUES (100, 34, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (101, 34, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (102, 34, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (103, 35, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (104, 35, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (105, 35, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (106, 36, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (107, 36, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (108, 36, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (109, 37, 1, 1);
INSERT INTO `variant_attribute_values` VALUES (110, 37, 2, 5);
INSERT INTO `variant_attribute_values` VALUES (111, 37, 3, 7);
INSERT INTO `variant_attribute_values` VALUES (112, 38, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (113, 38, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (114, 38, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (115, 39, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (116, 39, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (117, 39, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (118, 39, 4, 29);
INSERT INTO `variant_attribute_values` VALUES (119, 40, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (120, 40, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (121, 40, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (122, 40, 4, 29);
INSERT INTO `variant_attribute_values` VALUES (123, 41, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (124, 41, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (125, 41, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (126, 41, 4, 30);
INSERT INTO `variant_attribute_values` VALUES (127, 42, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (128, 42, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (129, 42, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (130, 42, 4, 30);
INSERT INTO `variant_attribute_values` VALUES (131, 43, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (132, 43, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (133, 44, 2, 11);
INSERT INTO `variant_attribute_values` VALUES (134, 44, 3, 9);
INSERT INTO `variant_attribute_values` VALUES (135, 45, 3, 8);
INSERT INTO `variant_attribute_values` VALUES (136, 45, 2, 10);
INSERT INTO `variant_attribute_values` VALUES (137, 46, 3, 45);
INSERT INTO `variant_attribute_values` VALUES (138, 46, 1, 2);
INSERT INTO `variant_attribute_values` VALUES (139, 47, 1, 19);
INSERT INTO `variant_attribute_values` VALUES (140, 47, 3, 46);
INSERT INTO `variant_attribute_values` VALUES (141, 48, 1, 19);
INSERT INTO `variant_attribute_values` VALUES (142, 48, 3, 44);

-- ----------------------------
-- Table structure for warranty_policies
-- ----------------------------
DROP TABLE IF EXISTS `warranty_policies`;
CREATE TABLE `warranty_policies`  (
  `product_id` bigint NOT NULL,
  `duration` int NOT NULL,
  `unit` enum('MONTH','YEAR') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MONTH',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  PRIMARY KEY (`product_id`) USING BTREE,
  CONSTRAINT `fk_warranty_policies_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_warranty_duration` CHECK (`duration` > 0)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of warranty_policies
-- ----------------------------
INSERT INTO `warranty_policies` VALUES (1, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.');
INSERT INTO `warranty_policies` VALUES (2, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.');
INSERT INTO `warranty_policies` VALUES (3, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.');
INSERT INTO `warranty_policies` VALUES (4, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.');
INSERT INTO `warranty_policies` VALUES (5, 12, 'MONTH', 'Bảo hành theo chính sách của cửa hàng. Thời hạn và điều kiện bảo hành cần được xác nhận trước khi bán.');
INSERT INTO `warranty_policies` VALUES (6, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.');
INSERT INTO `warranty_policies` VALUES (7, 12, 'MONTH', 'Thời hạn và điều kiện bảo hành cần được xác nhận theo chính sách của cửa hàng trước khi bán.');
INSERT INTO `warranty_policies` VALUES (8, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần thay bằng chính sách bảo hành chính thức của cửa hàng và xác nhận theo phiên bản sản phẩm.');
INSERT INTO `warranty_policies` VALUES (9, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần thay bằng chính sách bảo hành chính thức của cửa hàng và xác nhận theo phiên bản sản phẩm.');
INSERT INTO `warranty_policies` VALUES (10, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.');
INSERT INTO `warranty_policies` VALUES (11, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.');
INSERT INTO `warranty_policies` VALUES (12, 12, 'MONTH', 'Bảo hành chính hãng Citizen 12 tháng.');
INSERT INTO `warranty_policies` VALUES (13, 24, 'MONTH', 'Bảo hành Thụy Sĩ Tissot 24 tháng.');
INSERT INTO `warranty_policies` VALUES (14, 24, 'MONTH', 'Bảo hành Thụy Sĩ Tissot 24 tháng.');
INSERT INTO `warranty_policies` VALUES (15, 24, 'MONTH', 'Bảo hành Thụy Sĩ Tissot 24 tháng.');
INSERT INTO `warranty_policies` VALUES (16, 12, 'MONTH', 'Bảo hành chính hãng Orient 12 tháng.');
INSERT INTO `warranty_policies` VALUES (17, 12, 'MONTH', 'Bảo hành chính hãng Orient 12 tháng.');
INSERT INTO `warranty_policies` VALUES (18, 24, 'MONTH', 'Bảo hành chính hãng Hamilton 24 tháng.');
INSERT INTO `warranty_policies` VALUES (19, 24, 'MONTH', 'Bảo hành chính hãng Hamilton 24 tháng.');
INSERT INTO `warranty_policies` VALUES (20, 60, 'MONTH', 'Bảo hành chính hãng Grand Seiko 5 năm quốc tế.');
INSERT INTO `warranty_policies` VALUES (21, 12, 'MONTH', 'Bảo hành Seiko 12 tháng.');
INSERT INTO `warranty_policies` VALUES (22, 12, 'MONTH', 'Bảo hành Orient 12 tháng.');
INSERT INTO `warranty_policies` VALUES (23, 12, 'MONTH', 'Bảo hành Casio Edifice 12 tháng.');
INSERT INTO `warranty_policies` VALUES (24, 12, 'MONTH', 'Bảo hành Citizen Titanium 12 tháng.');
INSERT INTO `warranty_policies` VALUES (25, 24, 'MONTH', 'Bảo hành Tissot 24 tháng.');
INSERT INTO `warranty_policies` VALUES (26, 12, 'MONTH', 'Bảo hành Seiko 12 tháng.');
INSERT INTO `warranty_policies` VALUES (27, 24, 'MONTH', 'Bảo hành Orient Star 24 tháng.');
INSERT INTO `warranty_policies` VALUES (28, 12, 'MONTH', 'Bảo hành Citizen Eco-Drive 12 tháng.');
INSERT INTO `warranty_policies` VALUES (29, 60, 'MONTH', 'Bảo hành Grand Seiko 5 năm quốc tế.');
INSERT INTO `warranty_policies` VALUES (31, 12, 'MONTH', 'Dữ liệu bảo hành mẫu 12 tháng. Cần xác nhận theo chính sách cửa hàng.');
INSERT INTO `warranty_policies` VALUES (32, 12, 'MONTH', 'Bảo hành chính hãng Orient 12 tháng.');
INSERT INTO `warranty_policies` VALUES (33, 2, 'YEAR', 'Chính sách  bảo hành quốc tế. Thay pin miễn phí trọn đời.');

-- ----------------------------
-- Table structure for wishlist_items
-- ----------------------------
DROP TABLE IF EXISTS `wishlist_items`;
CREATE TABLE `wishlist_items`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` bigint NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_wishlist_user_product`(`user_id` ASC, `product_id` ASC) USING BTREE,
  INDEX `fk_wishlist_product`(`product_id` ASC) USING BTREE,
  CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of wishlist_items
-- ----------------------------
INSERT INTO `wishlist_items` VALUES (4, 'c1d428c4-c045-4042-a553-d6dfa7a8b84f', 4, '2026-12-10 02:46:08.000000');

SET FOREIGN_KEY_CHECKS = 1;
