package com.acme.user.controller;

import com.acme.common1.dto.ApiResponse;
import com.acme.user.dto.UpdateProfileRequest;
import com.acme.user.dto.UserProfileResponse;
import com.acme.user.security.UserPrincipal;
import com.acme.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(
            @AuthenticationPrincipal UserPrincipal principal) {
        userService.getOrCreateProfile(principal.userId(), principal.username());
        UserProfileResponse profile = userService.getProfile(principal.userId(), principal.userId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody UpdateProfileRequest body) {
        UserProfileResponse profile = userService.updateProfile(principal.userId(), principal.username(), body);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", profile));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        UserProfileResponse profile = userService.getProfile(userId, principal.userId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfileByUsername(
            @PathVariable String username,
            @AuthenticationPrincipal UserPrincipal principal) {
        UserProfileResponse profile = userService.getProfileByUsername(username, principal.userId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PostMapping("/{userId}/follow")
    public ResponseEntity<ApiResponse<String>> follow(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        String message = userService.followUser(principal.userId(), principal.username(), userId);
        return ResponseEntity.ok(ApiResponse.success(message, message));
    }

    @DeleteMapping("/{userId}/follow")
    public ResponseEntity<ApiResponse<String>> unfollow(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        String message = userService.unfollowUser(principal.userId(), principal.username(), userId);
        return ResponseEntity.ok(ApiResponse.success(message, message));
    }

    @GetMapping("/{userId}/followers")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> getFollowers(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(userService.getFollowers(userId, principal.userId())));
    }

    @GetMapping("/{userId}/following")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> getFollowing(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(userService.getFollowing(userId, principal.userId())));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> search(
            @RequestParam String q,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(userService.searchUsers(q, principal.userId())));
    }
}
