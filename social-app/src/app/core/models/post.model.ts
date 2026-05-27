export type PrivacyType = 'PUBLIC' | 'PRIVATE' | 'PREMIUM';

export interface Post {
  id:            number;
  userId:        number;
  username:      string;
  content:       string;
  imageUrl:      string | null;
  privacyType:   PrivacyType;
  likesCount:    number;
  commentsCount: number;
  likedByMe:     boolean;
  createdAt:     string;
  updatedAt:     string;
}

export interface Comment {
  id:        number;
  postId:    number;
  userId:    number;
  username:  string;
  content:   string;
  createdAt: string;
}

export interface PagedResponse<T> {
  content:          T[];
  totalElements:    number;
  totalPages:       number;
  size:             number;
  number:           number;
  last:             boolean;
}