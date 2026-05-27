package com.acme.user.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private Long id;
    private Long userId;
    private String username;
    private String email;
    private String profileUrl;
    private String bio;
    private int followersCount;
    private int followingCount;
    private int postsCount;
    private boolean following;
    private LocalDateTime createdAt;
}