package com.acme.post.dto;

import com.acme.common1.constants.PrivacyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreatePostRequest {

    @NotBlank
    @Size(max = 2000, message = "Post content cannot exceed 2000 characters")
    private String content;

    private String imageUrl;

    private PrivacyType privacyType = PrivacyType.PUBLIC;
}