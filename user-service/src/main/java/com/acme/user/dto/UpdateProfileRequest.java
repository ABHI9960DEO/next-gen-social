package com.acme.user.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String bio;
    private String profileUrl;
}