export interface AuthResponse {
  token:    string;
  type:     string;
  userId:   number;
  username: string;
  email:    string;
}

export interface UserProfile {
  id:             number;
  userId:         number;
  username:       string;
  email:          string;
  profileUrl:     string | null;
  bio:            string | null;
  followersCount: number;
  followingCount: number;
  postsCount:     number;
  following:      boolean;
  createdAt:      string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data:    T;
}