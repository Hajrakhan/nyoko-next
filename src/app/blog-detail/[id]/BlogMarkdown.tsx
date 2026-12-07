"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function BlogMarkdown({
  content,
  muted = false,
}: {
  content: string;
  muted?: boolean;
}) {
  const textColor = muted ? "text-white/70" : "text-white";
  // Mirrors the Flutter MarkdownStyleSheet's `listBullet` (bold, larger, white
  // on the main description; plain white70 on section bodies), `listIndent: 24`,
  // and `listBulletPadding: right 8` via Tailwind's `marker:` variant.
  const bulletColor = muted ? "marker:text-white/70" : "marker:text-white marker:font-bold marker:text-lg";

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({  ...props }) => (
          <h1 className="text-2xl font-bold text-white mt-6 mb-3" {...props} />
        ),
        h2: ({  ...props }) => (
          <h2 className="text-xl font-bold text-white mt-6 mb-3" {...props} />
        ),
        h3: ({  ...props }) => (
          <h3 className="text-lg font-bold text-white mt-4 mb-2" {...props} />
        ),
        p: ({  ...props }) => (
          <p className={`${textColor} text-[15px] leading-relaxed mb-4`} {...props} />
        ),
        strong: ({  ...props }) => <strong className="text-white font-bold" {...props} />,
        em: ({  ...props }) => <em className={`${textColor} italic`} {...props} />,
        a: ({  ...props }) => (
          <a
            className="text-[var(--kBlueColor)] underline"
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          />
        ),
        ul: ({  ...props }) => (
          <ul
            className={`list-disc list-outside pl-6 space-y-1 mb-4 ${textColor} ${bulletColor}`}
            {...props}
          />
        ),
        ol: ({  ...props }) => (
          <ol
            className={`list-decimal list-outside pl-6 space-y-1 mb-4 ${textColor} ${bulletColor}`}
            {...props}
          />
        ),
        li: ({  ...props }) => (
          <li className={`${textColor} text-[15px] leading-relaxed pl-2`} {...props} />
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}