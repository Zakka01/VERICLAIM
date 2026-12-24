import type { Metadata } from "next";

export const metadata: Metadata = { title: "New claim" };

export default function NewClaimLayout({ children }: { children: React.ReactNode }) {
  return children;
}
