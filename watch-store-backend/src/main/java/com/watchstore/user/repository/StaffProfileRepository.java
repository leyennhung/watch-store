package com.watchstore.user.repository;

import com.watchstore.user.entity.StaffProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffProfileRepository extends JpaRepository<StaffProfile, Long>{
    Optional<StaffProfile> findByUserId(String userId);
    Optional<StaffProfile> findByEmployeeCode(String employeeCode);
}
