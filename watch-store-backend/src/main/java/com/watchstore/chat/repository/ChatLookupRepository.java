package com.watchstore.chat.repository;

import com.watchstore.order.entity.Order;
import com.watchstore.product.entity.Product;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Các truy vấn CHỈ ĐỌC trên dữ liệu của module khác (users, orders, products) phục vụ chat.
 * Đặt trong module chat để không phải chỉnh sửa repository hiện có của các module đó.
 */
public interface ChatLookupRepository extends Repository<User, UUID> {

    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findUserById(@Param("id") UUID id);

    /**
     * Khóa dòng users của khách hàng trong transaction tạo/mở lại hội thoại (SELECT ... FOR UPDATE,
     * không ghi dữ liệu). Mục đích: hai request tạo hội thoại đồng thời của cùng một khách được
     * tuần tự hóa, đảm bảo mỗi khách chỉ có một hội thoại chưa đóng.
     */
    @Query(value = "SELECT id FROM users WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<String> lockUserRow(@Param("id") String id);

    /** Nhân viên đủ điều kiện hỗ trợ: tài khoản ACTIVE và có role ADMIN hoặc một trong các permission chat. */
    @Query("""
            SELECT DISTINCT u FROM User u
            LEFT JOIN u.roles r
            LEFT JOIN u.permissions p
            WHERE u.status = :active
              AND (r.name = :adminRole OR p.name IN :permissions)
            ORDER BY u.fullName
            """)
    List<User> findSupportAgents(
            @Param("active") UserStatus active,
            @Param("adminRole") String adminRole,
            @Param("permissions") Collection<String> permissions
    );

    @Query("""
            SELECT COUNT(u) > 0 FROM User u
            LEFT JOIN u.roles r
            LEFT JOIN u.permissions p
            WHERE u.id = :userId
              AND u.status = :active
              AND (r.name = :adminRole OR p.name IN :permissions)
            """)
    boolean isSupportAgent(
            @Param("userId") UUID userId,
            @Param("active") UserStatus active,
            @Param("adminRole") String adminRole,
            @Param("permissions") Collection<String> permissions
    );

    @Query("SELECT o FROM Order o WHERE o.id = :orderId AND o.user.id = :customerId")
    Optional<Order> findCustomerOrder(@Param("orderId") UUID orderId, @Param("customerId") UUID customerId);

    @Query("SELECT o FROM Order o WHERE o.id IN :ids")
    List<Order> findOrdersByIds(@Param("ids") Collection<UUID> ids);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.user.id = :customerId")
    long countOrdersOfCustomer(@Param("customerId") UUID customerId);

    @Query("SELECT o FROM Order o WHERE o.user.id = :customerId ORDER BY o.createdAt DESC")
    List<Order> findRecentOrdersOfCustomer(@Param("customerId") UUID customerId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.id IN :ids")
    List<Product> findProductsByIds(@Param("ids") Collection<Long> ids);
}
