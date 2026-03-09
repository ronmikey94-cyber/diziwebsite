import type { Metadata } from "next";
import "./globals.css";
import fs from "fs";
import path from "path";
import type { ListingData } from "@/types/listing";

function getListing(): ListingData | null {
  try {
    const file = path.join(process.cwd(), "data", "listing.json");
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf-8"));
    }
  } catch {}
  return null;
}

export async function generateMetadata(): Promise<Metadata> {
  const listing = getListing();
  return {
    title: listing ? `${listing.name} — Direct Booking` : "Vacation Rental",
    description: listing?.description?.slice(0, 160) ?? "Book directly and save on fees.",
    openGraph: {
      images: listing?.photos?.[0]?.url ? [listing.photos[0].url] : [],
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
