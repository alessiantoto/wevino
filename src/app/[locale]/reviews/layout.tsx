import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WEVINO",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
