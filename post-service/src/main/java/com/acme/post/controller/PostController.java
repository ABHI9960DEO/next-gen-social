package com.acme.post.controller;

import com.acme.common1.dto.ApiResponse;
import com.acme.common1.utils.JwtUtils;
import com.acme.post.dto.*;
import com.acme.post.service.PostService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final JwtUtils jwtUtils;

    @PostMapping
    public ResponseEntity<ApiResponse<PostResponse>> createPost(
            @AuthenticationPrincipal Long userId,
            HttpServletRequest request,
            @Valid @RequestBody CreatePostRequest body) {
        String username = extractUsername(request);
        PostResponse post = postService.createPost(userId, username, body);
        return ResponseEntity.ok(ApiResponse.success("Post created", post));
    }

    @GetMapping("/{postId}")
    public ResponseEntity<ApiResponse<PostResponse>> getPost(
            @PathVariable Long postId,
            @AuthenticationPrincipal Long requesterId) {
        return ResponseEntity.ok(ApiResponse.success(postService.getPost(postId, requesterId)));
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<ApiResponse<Void>> deletePost(
            @PathVariable Long postId,
            @AuthenticationPrincipal Long userId) {
        postService.deletePost(postId, userId);
        return ResponseEntity.ok(ApiResponse.success("Post deleted", null));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getUserPosts(
            @PathVariable Long userId,
            @AuthenticationPrincipal Long requesterId) {
        return ResponseEntity.ok(ApiResponse.success(postService.getUserPosts(userId, requesterId)));
    }

    /**
     * Feed requires a comma-separated list of followingIds from the client.
     * In a full setup, post-service would call user-service; here the client passes them.
     */
    @GetMapping("/feed")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getFeed(
            @RequestParam String followingIds,
            @AuthenticationPrincipal Long requesterId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        List<Long> ids = Arrays.stream(followingIds.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::parseLong)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(postService.getFeed(ids, requesterId, page, size)));
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<ApiResponse<String>> toggleLike(
            @PathVariable Long postId,
            @AuthenticationPrincipal Long userId) {
        String message = postService.toggleLike(postId, userId);
        return ResponseEntity.ok(ApiResponse.success(message, message));
    }

    @GetMapping("/{postId}/comments")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(@PathVariable Long postId) {
        return ResponseEntity.ok(ApiResponse.success(postService.getComments(postId)));
    }

    @PostMapping("/{postId}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> addComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal Long userId,
            HttpServletRequest request,
            @Valid @RequestBody CommentRequest body) {
        String username = extractUsername(request);
        CommentResponse comment = postService.addComment(postId, userId, username, body);
        return ResponseEntity.ok(ApiResponse.success("Comment added", comment));
    }

    @DeleteMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<ApiResponse<Void>> deleteComment(
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @AuthenticationPrincipal Long userId) {
        postService.deleteComment(postId, commentId, userId);
        return ResponseEntity.ok(ApiResponse.success("Comment deleted", null));
    }

    private String extractUsername(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return jwtUtils.extractUsername(header.substring(7));
        }
        return "unknown";
    }
}