export type Platform = 'facebook' | 'instagram';

export type PostStatus = 'draft' | 'scheduled' | 'processing' | 'posted' | 'failed';

export interface PostLog {
  id: string;
  timestamp: string;
  status: 'success' | 'error';
  message: string;
  response?: any;
}

export interface Post {
  id: string;
  userId: string;
  imageUrl: string;
  caption: string;
  platforms: Platform[];
  scheduledTime: string; // ISO string
  status: PostStatus;
  createdAt: string;
  logs: PostLog[];
}

export interface UserSettings {
  facebookPageId: string;
  instagramBusinessId: string;
  pageAccessToken: string;
  enableFacebook: boolean;
  enableInstagram: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
}