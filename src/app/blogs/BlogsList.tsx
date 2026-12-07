"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar as CalendarIcon, Newspaper } from "lucide-react";
import { format } from "date-fns";
import { getBlogs } from "@/lib/services/blog-service";
import { Blog } from "@/types/blog";

export default function BlogsList() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (pageToLoad: number, append: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getBlogs({ page: pageToLoad });
      setBlogs((prev) => (append ? [...prev, ...response.results] : response.results));
      setHasNext(Boolean(response.next));
      setPage(pageToLoad);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  if (loading && blogs.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--kBlueColor)]" />
      </div>
    );
  }

  if (error && blogs.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  if (blogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-6">
        <div className="w-16 h-16 rounded-full bg-[var(--kCardsColor)] flex items-center justify-center mb-4">
          <Newspaper className="w-7 h-7 text-[var(--kBodyTextColor)]" />
        </div>
        <p className="text-lg font-semibold text-white">No blogs found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <BlogCard key={blog.id} blog={blog} />
        ))}
      </div>

      {hasNext && (
        <div className="pt-6 pb-4 text-center">
          <button
            onClick={() => fetchPage(page + 1, true)}
            disabled={loading}
            className="px-6 py-2.5 bg-[var(--kCardsColor)] text-white rounded-lg hover:bg-white/10 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}

function BlogCard({ blog }: { blog: Blog }) {
  const dateLabel = (() => {
    try {
      return format(new Date(blog.created_at), "MMM dd, yyyy");
    } catch {
      return null;
    }
  })();

  return (
    <Link
      href={`/blog-detail/${blog.id}`}
      className="block rounded-2xl overflow-hidden border border-white/10 bg-[var(--kCardsColor)] hover:border-white/25 transition-colors"
    >
      <div className="relative w-full aspect-[16/10] bg-gray-800">
        {blog.featured_image?.file && (
          <Image
            src={blog.featured_image.file}
            alt={blog.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 600px"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-4 pt-10 pb-3">
          <h3 className="text-white font-bold leading-snug line-clamp-2">{blog.title}</h3>
        </div>
      </div>

      <div className="p-4">
        {blog.description && (
          <p className="text-sm text-[var(--kBodyTextColor)] line-clamp-2">{blog.description}</p>
        )}
        {dateLabel && (
          <div className="flex items-center gap-1.5 mt-3 text-xs text-[var(--kBodyTextColor)]/70">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{dateLabel}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
