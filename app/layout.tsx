import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ZotGuesser | The UCI campus guessing game",
    template: "%s | ZotGuesser",
  },
  description:
    "Recognize a UC Irvine landmark, drop a pin on the campus map, and find out how close you got.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
