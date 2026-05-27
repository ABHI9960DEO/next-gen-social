package com.acme.post.service;

import com.acme.common1.exception.ApiException;
import com.acme.post.dto.*;
import com.acme.post.entity.Comment;
import com.acme.post.entity.Post;
import com.acme.post.entity.PostLike;
import com.acme.post.repository.CommentRepository;
import com.acme.post.repository.PostLikeRepository;
import com.acme.post.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final PostLikeRepository likeRepository;
    private final CommentRepository commentRepository;

    public PostResponse createPost(Long userId, String username, CreatePostRequest request) {
        Post post = Post.builder()
                .userId(userId)
                .username(username)
                .content(request.getContent())
                .imageUrl(request.getImageUrl())
                .privacyType(request.getPrivacyType())
                .build();
        return toPostResponse(postRepository.save(post), userId);
    }

    public PostResponse getPost(Long postId, Long requesterId) {
        Post post = findPost(postId);
        return toPostResponse(post, requesterId);
    }

    @Transactional
    public void deletePost(Long postId, Long userId) {
        Post post = findPost(postId);
        if (!post.getUserId().equals(userId)) {
            throw new ApiException("Cannot delete another user's post", HttpStatus.FORBIDDEN);
        }
        postRepository.delete(post);
    }

    public List<PostResponse> getUserPosts(Long userId, Long requesterId) {
        return postRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(p -> toPostResponse(p, requesterId))
                .collect(Collectors.toList());
    }

    public Page<PostResponse> getFeed(List<Long> followingIds, Long requesterId, int page, int size) {
        if (followingIds.isEmpty()) {
            return Page.empty();
        }
        return postRepository.findFeedPosts(followingIds, PageRequest.of(page, size))
                .map(p -> toPostResponse(p, requesterId));
    }

    @Transactional
    public String toggleLike(Long postId, Long userId) {
        Post post = findPost(postId);
        if (likeRepository.existsByPostIdAndUserId(postId, userId)) {
            likeRepository.deleteByPostIdAndUserId(postId, userId);
            post.setLikesCount(Math.max(0, post.getLikesCount() - 1));
            postRepository.save(post);
            return "Post unliked";
        }
        likeRepository.save(PostLike.builder().postId(postId).userId(userId).build());
        post.setLikesCount(post.getLikesCount() + 1);
        postRepository.save(post);
        return "Post liked";
    }

    public List<CommentResponse> getComments(Long postId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(this::toCommentResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentResponse addComment(Long postId, Long userId, String username, CommentRequest request) {
        Post post = findPost(postId);
        Comment comment = Comment.builder()
                .postId(postId)
                .userId(userId)
                .username(username)
                .content(request.getContent())
                .build();
        comment = commentRepository.save(comment);
        post.setCommentsCount(post.getCommentsCount() + 1);
        postRepository.save(post);
        return toCommentResponse(comment);
    }

    @Transactional
    public void deleteComment(Long postId, Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ApiException("Comment not found", HttpStatus.NOT_FOUND));
        if (!comment.getPostId().equals(postId)) {
            throw new ApiException("Comment does not belong to this post", HttpStatus.BAD_REQUEST);
        }
        if (!comment.getUserId().equals(userId)) {
            throw new ApiException("Cannot delete another user's comment", HttpStatus.FORBIDDEN);
        }
        commentRepository.delete(comment);
        Post post = findPost(postId);
        post.setCommentsCount(Math.max(0, post.getCommentsCount() - 1));
        postRepository.save(post);
    }

    private Post findPost(Long postId) {
        return postRepository.findById(postId)
                .orElseThrow(() -> new ApiException("Post not found", HttpStatus.NOT_FOUND));
    }

    private PostResponse toPostResponse(Post post, Long requesterId) {
        boolean likedByMe = requesterId != null && likeRepository.existsByPostIdAndUserId(post.getId(), requesterId);
        return PostResponse.builder()
                .id(post.getId())
                .userId(post.getUserId())
                .username(post.getUsername())
                .content(post.getContent())
                .imageUrl(post.getImageUrl())
                .privacyType(post.getPrivacyType())
                .likesCount(post.getLikesCount())
                .commentsCount(post.getCommentsCount())
                .likedByMe(likedByMe)
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .build();
    }

    private CommentResponse toCommentResponse(Comment comment) {
        return CommentResponse.builder()
                .id(comment.getId())
                .postId(comment.getPostId())
                .userId(comment.getUserId())
                .username(comment.getUsername())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}