import fs from "fs";
import path from "path";
import { Suspense } from "react";
import type { ListingData } from "@/types/listing";
import BookingContent from "./BookingContent";

function getListing(): ListingData | null {
  try {
    const file = path.join(process.cwd(), "data", "listing.json");
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf-8"));
    }
  } catch {}
  return null;
}

export default function BookingPage() {
  const listing = getListing();
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <BookingContent listing={listing} />
    </Suspense>
  );
}
