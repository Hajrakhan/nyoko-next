import Link from 'next/link';

interface DynamicLinkProps {
  href: string;
  text: string;
}

export default function DynamicLink({
  href,
  text,
}: DynamicLinkProps) {
  

  return (
    <Link
      href={href}
      className="text-[var(--kHeadingsAndLogosColor)] underline font-bold text-[14px] hover:text-[white] tracking-[0.05em]"
      style={{fontFamily: 'var(--font-lato)'}}
    >
      {text}
    </Link>
  );
} 