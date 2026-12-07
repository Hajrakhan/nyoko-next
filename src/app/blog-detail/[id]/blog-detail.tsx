"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {  Calendar as CalendarIcon, AlertCircle, FileText } from "lucide-react";
import { format } from "date-fns";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { getBlogById } from "@/lib/services/blog-service";
import { Blog, BlogSection } from "@/types/blog";
import BlogMarkdown from "./BlogMarkdown";

export default function BlogDetailPage({ id }: { id: number }) {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBlog = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBlogById(id);
      setBlog(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load blog");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBlog();
  }, [loadBlog]);


  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar />

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={loadBlog} />
      ) : !blog ? (
        <EmptyState />
      ) : (
        <BlogContent blog={blog} />
      )}

      <BottomBar />
    </div>
  );
}

function BlogContent({
  blog,
}: {
  blog: Blog;
}) {
  const dateLabel = formatDate(blog.created_at);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 py-6">
      

      {blog.featured_image?.file && (
        <div className="relative w-full max-w-xl mx-auto aspect-[16/9] rounded-2xl overflow-hidden bg-gray-900 mb-6">
          <Image
            src={blog.featured_image.file}
            alt={blog.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 576px"
          />
        </div>
      )}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">{blog.title}</h1>

        {dateLabel && (
          <div className="flex items-center gap-1.5 mt-3 text-sm text-[var(--kBodyTextColor)]">
            <CalendarIcon className="w-4 h-4" />
            <span>{dateLabel}</span>
          </div>
        )}

        <div className="mt-6">
          <BlogMarkdown content={blog.description} />
        </div>

        {blog.sections.length > 0 && (
          <div className="mt-4">
            {[...blog.sections]
              .sort((a, b) => a.order - b.order)
              .map((section) => (
                <SectionBlock key={section.id} section={section} />
              ))}
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-xl bg-[var(--kCardsColor)] p-4">
          <AlertCircle className="w-4 h-4 text-[var(--kBodyTextColor)] shrink-0" />
          <p className="text-xs text-[var(--kBodyTextColor)]">
            Published: {dateLabel ?? "unknown date"}
          </p>
        </div>
      </div>
    </div>
  );
}

function SectionBlock({ section }: { section: BlogSection }) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-white mb-4">{section.title}</h2>

      {section.image?.file && (
        <div className="relative w-full max-w-xl mx-auto aspect-[16/9] rounded-xl overflow-hidden bg-gray-900 mb-4">
          <Image
            src={section.image.file}
            alt={section.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 576px"
          />
        </div>
      )}

      <BlogMarkdown content={section.description} muted />
    </div>
  );
}

function formatDate(isoDate: string): string | null {
  try {
    return format(new Date(isoDate), "MMM dd, yyyy");
  } catch {
    return null;
  }
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--kBlueColor)]" />
      <p className="text-[var(--kBodyTextColor)] mt-4">Loading blog...</p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <AlertCircle className="w-14 h-14 text-red-400 mb-4" />
      <p className="text-lg font-semibold text-white mb-1">Error Loading Blog</p>
      <p className="text-sm text-[var(--kBodyTextColor)] mb-6">{message}</p>
      <button
        onClick={onRetry}
        className="px-6 py-2.5 bg-[var(--kBlueColor)] text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
      >
        Retry
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <FileText className="w-14 h-14 text-[var(--kBodyTextColor)] mb-4" />
      <p className="text-lg font-semibold text-white mb-1">Blog Not Found</p>
      <p className="text-sm text-[var(--kBodyTextColor)]">
        The blog you&apos;re looking for doesn&apos;t exist
      </p>
    </div>
  );
}
