import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";

export const metadata: Metadata = {
  title: "ABOUT",
  description:
    "Profile, operating disciplines, selected archive, and contact for visual designer Tushar Kaparthi.",
};

export default function AboutPage() {
  return <AboutView />;
}
