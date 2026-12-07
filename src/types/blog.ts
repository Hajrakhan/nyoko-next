export interface BlogImage {
  id: number;
  file: string;
  thumbnail?: string;
}

export interface BlogSection {
  id: number;
  title: string;
  description: string;
  image: BlogImage | null;
  order: number;
  created_at: string;
}

export interface Blog {
  id: number;
  title: string;
  description: string;
  featured_image: BlogImage | null;
  sections: BlogSection[];
  created_at: string;
  updated_at: string;
}

export interface BlogsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Blog[];
}
