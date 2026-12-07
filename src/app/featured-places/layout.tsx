import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Featured Places - Get Discovered on QAP",
  description:
    "Get featured on QAP's Instagram, mobile app, and website. Reach 5,000+ locals in Qatar when they're deciding where to go. Apply for featured placement today.",
  openGraph: {
    title: "Featured Places - Get Discovered on QAP",
    description:
      "Get featured on QAP's Instagram, mobile app, and website. Reach 5,000+ locals in Qatar when they're deciding where to go.",
    url: "https://qap.qa/featured-places",
    siteName: "QAP - Qatar's Map App",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Featured Places - Get Discovered on QAP",
    description:
      "Get featured on QAP's Instagram, mobile app, and website. Reach 5,000+ locals in Qatar.",
  },
};

export default function FeaturedPlacesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
