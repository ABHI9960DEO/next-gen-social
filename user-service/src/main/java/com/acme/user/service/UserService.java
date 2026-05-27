package com.acme.user.service;

import com.acme.common1.exception.ApiException;
import com.acme.user.dto.UpdateProfileRequest;
import com.acme.user.dto.UserProfileResponse;
import com.acme.user.entity.Follow;
import com.acme.user.entity.UserProfile;
import com.acme.user.repository.FollowRepository;
import com.acme.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository profileRepository;
    private final FollowRepository followRepository;

    /**
     * Gets or lazily creates a profile on first access.
     * Called with data from the JWT (userId, username) so no inter-service call is needed.
     */
    public UserProfile getOrCreateProfile(Long userId, String username) {
        return profileRepository.findByUserId(userId).orElseGet(() ->
                profileRepository.save(UserProfile.builder()
                        .userId(userId)
                        .username(username)
                        .build())
        );
    }

    public UserProfileResponse getProfile(Long targetUserId, Long requesterId) {
        UserProfile profile = profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ApiException("User profile not found", HttpStatus.NOT_FOUND));
        return toResponse(profile, requesterId);
    }

    public UserProfileResponse getProfileByUsername(String username, Long requesterId) {
        UserProfile profile = profileRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException("User profile not found", HttpStatus.NOT_FOUND));
        return toResponse(profile, requesterId);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, String username, UpdateProfileRequest request) {
        UserProfile profile = getOrCreateProfile(userId, username);
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getProfileUrl() != null) profile.setProfileUrl(request.getProfileUrl());
        return toResponse(profileRepository.save(profile), userId);
    }

    @Transactional
    public String followUser(Long followerId, String followerUsername, Long targetUserId) {
        if (followerId.equals(targetUserId)) {
            throw new ApiException("Cannot follow yourself", HttpStatus.BAD_REQUEST);
        }
        if (followRepository.existsByFollowerIdAndFollowingId(followerId, targetUserId)) {
            throw new ApiException("Already following this user", HttpStatus.CONFLICT);
        }

        profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
        getOrCreateProfile(followerId, followerUsername);

        followRepository.save(Follow.builder().followerId(followerId).followingId(targetUserId).build());
        profileRepository.incrementFollowingCount(followerId);
        profileRepository.incrementFollowersCount(targetUserId);
        return "Followed successfully";
    }

    @Transactional
    public String unfollowUser(Long followerId, String followerUsername, Long targetUserId) {
        if (!followRepository.existsByFollowerIdAndFollowingId(followerId, targetUserId)) {
            throw new ApiException("Not following this user", HttpStatus.BAD_REQUEST);
        }

        profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
        getOrCreateProfile(followerId, followerUsername);

        followRepository.deleteByFollowerIdAndFollowingId(followerId, targetUserId);
        profileRepository.decrementFollowingCount(followerId);
        profileRepository.decrementFollowersCount(targetUserId);
        return "Unfollowed successfully";
    }

    public List<UserProfileResponse> getFollowers(Long userId, Long requesterId) {
        return followRepository.findByFollowingId(userId).stream()
                .map(f -> profileRepository.findByUserId(f.getFollowerId()).orElse(null))
                .filter(p -> p != null)
                .map(p -> toResponse(p, requesterId))
                .collect(Collectors.toList());
    }

    public List<UserProfileResponse> getFollowing(Long userId, Long requesterId) {
        return followRepository.findByFollowerId(userId).stream()
                .map(f -> profileRepository.findByUserId(f.getFollowingId()).orElse(null))
                .filter(p -> p != null)
                .map(p -> toResponse(p, requesterId))
                .collect(Collectors.toList());
    }

    public List<UserProfileResponse> searchUsers(String query, Long requesterId) {
        return profileRepository.findByUsernameContainingIgnoreCase(query).stream()
                .map(p -> toResponse(p, requesterId))
                .collect(Collectors.toList());
    }

    private UserProfileResponse toResponse(UserProfile profile, Long requesterId) {
        boolean isFollowing = requesterId != null &&
                followRepository.existsByFollowerIdAndFollowingId(requesterId, profile.getUserId());
        return UserProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUserId())
                .username(profile.getUsername())
                .email(profile.getEmail())
                .profileUrl(profile.getProfileUrl())
                .bio(profile.getBio())
                .followersCount(profile.getFollowersCount())
                .followingCount(profile.getFollowingCount())
                .postsCount(profile.getPostsCount())
                .following(isFollowing)
                .createdAt(profile.getCreatedAt())
                .build();
    }
}