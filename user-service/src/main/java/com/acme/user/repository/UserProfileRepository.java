package com.acme.user.repository;

import com.acme.user.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByUserId(Long userId);
    Optional<UserProfile> findByUsername(String username);
    List<UserProfile> findByUsernameContainingIgnoreCase(String query);
    boolean existsByUserId(Long userId);

    @Modifying
    @Query("UPDATE UserProfile p SET p.followersCount = p.followersCount + 1 WHERE p.userId = :userId")
    void incrementFollowersCount(@Param("userId") Long userId);

    @Modifying
    @Query("UPDATE UserProfile p SET p.followersCount = p.followersCount - 1 WHERE p.userId = :userId AND p.followersCount > 0")
    void decrementFollowersCount(@Param("userId") Long userId);

    @Modifying
    @Query("UPDATE UserProfile p SET p.followingCount = p.followingCount + 1 WHERE p.userId = :userId")
    void incrementFollowingCount(@Param("userId") Long userId);

    @Modifying
    @Query("UPDATE UserProfile p SET p.followingCount = p.followingCount - 1 WHERE p.userId = :userId AND p.followingCount > 0")
    void decrementFollowingCount(@Param("userId") Long userId);
}
