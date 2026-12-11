package com.watchstore.user.repository;

import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByEmail(String email);

    boolean existsByIdAndRoles_Name(UUID id, String roleName);

    @EntityGraph(attributePaths = {"roles"})
    Optional<User> findByEmail(String email);

    @Query("SELECT u.id FROM User u WHERE u.email = :email")
    Optional<UUID> findIdByEmail(@Param("email") String email);

    @Query("SELECT u.id FROM User u WHERE u.googleSubject = :subject")
    Optional<UUID> findIdByGoogleSubject(@Param("subject") String subject);

    @Query("SELECT u.id FROM User u WHERE u.facebookSubject = :subject")
    Optional<UUID> findIdByFacebookSubject(@Param("subject") String subject);

    // Truy vấn Roles & Permissions
    @Query("SELECT DISTINCT u FROM User u " +
            "LEFT JOIN FETCH u.roles " +
            "LEFT JOIN FETCH u.permissions " +
            "WHERE u.email = :email")
    Optional<User> findByEmailWithRolesAndPermissions(@Param("email") String email);

    // Tìm tất cả user đang được gán role này
    List<User> findAllByRoles_Id(Long roleId);

    //Tìm user có role chứa permission được sửa
    List<User> findAllByPermissions_Id(Long permissionId);


    // DANH SÁCH KHÁCH HÀNG
    @Query("""
    SELECT u FROM User u
    WHERE EXISTS (
        SELECT r.id
        FROM User u2 JOIN u2.roles r
        WHERE u2 = u AND r.name = 'CUSTOMER'
    )
    AND NOT EXISTS (
        SELECT r.id
        FROM User u3 JOIN u3.roles r
        WHERE u3 = u AND r.name IN ('ADMIN', 'STAFF')
    )
    AND (:status IS NULL OR u.status = :status)
    AND (
        :keyword IS NULL
        OR LOWER(u.email) LIKE :keyword
        OR LOWER(COALESCE(u.fullName, '')) LIKE :keyword
        OR LOWER(COALESCE(u.phone, '')) LIKE :keyword
    )
    """)
    Page<User> findCustomersForAdmin(
            @Param("status") UserStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // DANH SÁCH NHÂN VIÊN (KHÔNG BAO GỒM ADMIN)
    @Query("""
    SELECT u FROM User u
    WHERE EXISTS (
        SELECT r.id
        FROM User u2 JOIN u2.roles r
        WHERE u2 = u AND r.name = 'STAFF'
    )
    AND NOT EXISTS (
        SELECT r.id
        FROM User u3 JOIN u3.roles r
        WHERE u3 = u AND r.name = 'ADMIN'
    )
    AND (:status IS NULL OR u.status = :status)
    AND (
        :keyword IS NULL
        OR LOWER(u.email) LIKE :keyword
        OR LOWER(COALESCE(u.fullName, '')) LIKE :keyword
        OR LOWER(COALESCE(u.phone, '')) LIKE :keyword
    )
    """)
    Page<User> findStaffForAdmin(
            @Param("status") UserStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // Detail thông tin tài khoản
    @EntityGraph(attributePaths = {"roles", "permissions"})
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findDetailById(@Param("id") UUID id);

    // giỏ hàng
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT u FROM User u
        WHERE u.id = :id
    """)
    Optional<User> findByIdForUpdate(@Param("id") UUID id);
}
