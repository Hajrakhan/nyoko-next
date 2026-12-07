import { ApiService } from "@/lib/utils/functions/api_manager";
import { Blog, BlogsResponse } from "@/types/blog";

export async function getBlogs(
  params: { page?: number; pageSize?: number; search?: string } = {}
): Promise<BlogsResponse> {
  const { page = 1, pageSize = 20, search } = params;

  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (search) {
    query.set("search", search);
  }

  const response = await ApiService.fetchWithoutAuth(`/blogs/?${query.toString()}`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch blogs: ${response.status}`);
  }

  return response.json();
}

export async function getBlogById(blogId: number): Promise<Blog> {
  const response = await ApiService.fetchWithoutAuth(`/blogs/${blogId}/`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch blog: ${response.status}`);
  }

  return response.json();
}
