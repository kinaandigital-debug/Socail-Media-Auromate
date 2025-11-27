import { Post, UserSettings } from '../types';

const POSTS_KEY = 'sap_posts';
const SETTINGS_KEY = 'sap_settings';

export const getPosts = (): Post[] => {
  const data = localStorage.getItem(POSTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const savePost = (post: Post): void => {
  const posts = getPosts();
  const existingIndex = posts.findIndex((p) => p.id === post.id);
  
  if (existingIndex >= 0) {
    posts[existingIndex] = post;
  } else {
    posts.push(post);
  }
  
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

export const deletePost = (id: string): void => {
  const posts = getPosts();
  const newPosts = posts.filter((p) => p.id !== id);
  localStorage.setItem(POSTS_KEY, JSON.stringify(newPosts));
};

export const getSettings = (): UserSettings => {
  const data = localStorage.getItem(SETTINGS_KEY);
  return data ? JSON.parse(data) : {
    facebookPageId: '',
    instagramBusinessId: '',
    pageAccessToken: '',
    enableFacebook: true,
    enableInstagram: false,
  };
};

export const saveSettings = (settings: UserSettings): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};
