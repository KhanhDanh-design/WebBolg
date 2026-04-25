// src/types/database.ts

export interface Profile {
  id: string; // UUID liên kết với auth.users
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  updated_at: string | null;
}

export interface Post {
  id: string; // UUID tự động tạo
  user_id: string; // Khóa ngoại liên kết với profiles.id
  title: string;
  content: string;
  inserted_at: string;
  updated_at: string;
  
  // Optional: Thêm profile để tiện khi join dữ liệu
  profiles?: Profile;
}

export interface Comment {
  id: string; // UUID tự động tạo
  post_id: string; // Khóa ngoại liên kết với posts.id
  user_id: string; // Khóa ngoại liên kết với profiles.id
  content: string;
  inserted_at: string;

  // Optional: Thêm thông tin liên quan khi query
  profiles?: Profile;
  posts?: Post;
}

// Kiểu dữ liệu tổng hợp cho toàn bộ Database (Sử dụng với Supabase Client)
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'updated_at'>;
        Update: Partial<Profile>;
      };
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'inserted_at' | 'updated_at'>;
        Update: Partial<Omit<Post, 'id' | 'user_id'>>;
      };
      comments: {
        Row: Comment;
        Insert: Omit<Comment, 'id' | 'inserted_at'>;
        Update: Partial<Omit<Comment, 'id' | 'user_id' | 'post_id'>>;
      };
    };
  };
};
