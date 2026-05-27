import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/user.model';
import { Comment, PagedResponse, Post, PrivacyType } from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostService {

  private readonly base = environment.postServiceUrl + '/api/posts';

  constructor(private http: HttpClient) {}

  createPost(content: string, imageUrl?: string, privacyType: PrivacyType = 'PUBLIC'): Observable<ApiResponse<Post>> {
    return this.http.post<ApiResponse<Post>>(this.base, { content, imageUrl, privacyType });
  }

  getPost(postId: number): Observable<ApiResponse<Post>> {
    return this.http.get<ApiResponse<Post>>(`${this.base}/${postId}`);
  }

  deletePost(postId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${postId}`);
  }

  getUserPosts(userId: number): Observable<ApiResponse<Post[]>> {
    return this.http.get<ApiResponse<Post[]>>(`${this.base}/user/${userId}`);
  }

  getFeed(followingIds: number[], page = 0, size = 20): Observable<ApiResponse<PagedResponse<Post>>> {
    const ids = followingIds.join(',');
    return this.http.get<ApiResponse<PagedResponse<Post>>>(`${this.base}/feed`, {
      params: { followingIds: ids, page: String(page), size: String(size) }
    });
  }

  toggleLike(postId: number): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.base}/${postId}/like`, {});
  }

  getComments(postId: number): Observable<ApiResponse<Comment[]>> {
    return this.http.get<ApiResponse<Comment[]>>(`${this.base}/${postId}/comments`);
  }

  addComment(postId: number, content: string): Observable<ApiResponse<Comment>> {
    return this.http.post<ApiResponse<Comment>>(`${this.base}/${postId}/comments`, { content });
  }

  deleteComment(postId: number, commentId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${postId}/comments/${commentId}`);
  }
}