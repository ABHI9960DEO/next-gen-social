import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, UserProfile } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly base = environment.userServiceUrl + '/api/users';

  constructor(private http: HttpClient) {}

  getMyProfile(): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.base}/me`);
  }

  updateProfile(bio: string, profileUrl: string): Observable<ApiResponse<UserProfile>> {
    return this.http.put<ApiResponse<UserProfile>>(`${this.base}/me`, { bio, profileUrl });
  }

  getProfile(userId: number): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.base}/${userId}`);
  }

  getProfileByUsername(username: string): Observable<ApiResponse<UserProfile>> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.base}/username/${username}`);
  }

  followUser(userId: number): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.base}/${userId}/follow`, {});
  }

  unfollowUser(userId: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.base}/${userId}/follow`);
  }

  getFollowers(userId: number): Observable<ApiResponse<UserProfile[]>> {
    return this.http.get<ApiResponse<UserProfile[]>>(`${this.base}/${userId}/followers`);
  }

  getFollowing(userId: number): Observable<ApiResponse<UserProfile[]>> {
    return this.http.get<ApiResponse<UserProfile[]>>(`${this.base}/${userId}/following`);
  }

  searchUsers(query: string): Observable<ApiResponse<UserProfile[]>> {
    return this.http.get<ApiResponse<UserProfile[]>>(`${this.base}/search`, {
      params: { q: query }
    });
  }
}