import fs from "fs";
import path from "path";
import Link from "next/link";
import { Star, Users, BedDouble, Bath, MapPin, ShieldCheck } from "lucide-react";
import type { ListingData } from "@/types/listing";
import PhotoGallery from "@/components/PhotoGallery";
import AmenityList from "@/components/AmenityList";
import BookingWidget from "@/components/BookingWidget";

function getListing(): ListingData | null {
  try {
    const file = path.join(process.cwd(), "data", "listing.json");
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf-8"));
    }
  } catch {}
  return null;
}

export default function HomePage() {
  const listing = getListing();

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Setup Required</h1>
          <p className="text-gray-600 mb-6">
            No listing data found. Use the admin page to import your Airbnb listing.
          </p>
          <Link
            href="/admin"
            className="inline-block px-6 py-3 bg-rose-500 text-white rounded-xl font-semibold hover:bg-rose-600 transition"
          >
            Go to Admin Setup →
          </Link>
        </div>
      </div>
    );
  }

  const descriptionParagraphs = listing.description
    .split(/\n\n+/)
    .filter(Boolean)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 sticky top-0 z-30 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900 tracking-tight">
            {listing.name.split(" ").slice(0, 3).join(" ")}
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#photos" className="hover:text-gray-900 transition">Photos</a>
            <a href="#amenities" className="hover:text-gray-900 transition">Amenities</a>
            <a href="#location" className="hover:text-gray-900 transition">Location</a>
            <a href="#host" className="hover:text-gray-900 transition">Host</a>
          </nav>
          <a
            href="#book"
            className="px-5 py-2 bg-rose-500 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 transition"
          >
            Book Now
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.name}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
            {listing.rating && (
              <span className="flex items-center gap-1 font-medium text-gray-900">
                <Star size={14} className="fill-gray-900" />
                {listing.rating.toFixed(2)}
                {listing.reviewCount && (
                  <span className="font-normal text-gray-600">
                    ({listing.reviewCount} reviews)
                  </span>
                )}
              </span>
            )}
            {listing.host.isSuperhost && (
              <span className="flex items-center gap-1 text-rose-600 font-medium">
                <ShieldCheck size={14} />
                Superhost
              </span>
            )}
            {(listing.city || listing.country) && (
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {[listing.city, listing.country].filter(Boolean).join(", ")}
              </span>
            )}
          </div>
        </div>

        {/* Photo Gallery */}
        <section id="photos" className="mb-10">
          {listing.photos.length > 0 ? (
            <PhotoGallery photos={listing.photos} name={listing.name} />
          ) : (
            <div className="h-64 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
              No photos available
            </div>
          )}
        </section>

        {/* Content + Booking Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-10">
            {/* Overview */}
            <section className="pb-10 border-b border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {listing.roomType} hosted by {listing.host.name}
                  </h2>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Users size={14} /> {listing.guestCount} guests
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1.5">
                      <BedDouble size={14} /> {listing.bedroomCount} bedroom{listing.bedroomCount > 1 ? "s" : ""}
                    </span>
                    <span>·</span>
                    <span>{listing.bedCount} bed{listing.bedCount > 1 ? "s" : ""}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1.5">
                      <Bath size={14} /> {listing.bathroomCount} bath{listing.bathroomCount > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
                {listing.host.avatar && (
                  <img
                    src={listing.host.avatar}
                    alt={listing.host.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-gray-100 flex-shrink-0"
                  />
                )}
              </div>

              {/* Highlights */}
              <div className="grid grid-cols-1 gap-4 mt-6">
                {listing.host.isSuperhost && (
                  <div className="flex gap-4 items-start">
                    <ShieldCheck size={24} className="text-rose-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">{listing.host.name} is a Superhost</p>
                      <p className="text-sm text-gray-500">Superhosts are experienced, highly rated hosts.</p>
                    </div>
                  </div>
                )}
                {listing.checkInTime && (
                  <div className="flex gap-4 items-start">
                    <span className="text-xl flex-shrink-0 mt-0.5">🔑</span>
                    <div>
                      <p className="font-medium text-gray-900">Self check-in</p>
                      <p className="text-sm text-gray-500">Check in after {listing.checkInTime}</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Description */}
            <section className="pb-10 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About this place</h2>
              <div className="text-gray-700 leading-relaxed space-y-3">
                {descriptionParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>

            {/* Amenities */}
            {listing.amenityGroups.length > 0 && (
              <section id="amenities" className="pb-10 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">What this place offers</h2>
                <AmenityList groups={listing.amenityGroups} />
              </section>
            )}

            {/* Location */}
            {(listing.city || listing.country) && (
              <section id="location" className="pb-10 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Location</h2>
                <p className="text-gray-600 mb-4">
                  {[listing.city, listing.country].filter(Boolean).join(", ")}
                </p>
                {listing.lat && listing.lng && (
                  <div className="h-64 rounded-xl overflow-hidden border border-gray-200">
                    <iframe
                      src={`https://maps.google.com/maps?q=${listing.lat},${listing.lng}&z=14&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
              </section>
            )}

            {/* House Rules */}
            {listing.houseRules.length > 0 && (
              <section className="pb-10 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">House rules</h2>
                <div className="space-y-4">
                  {listing.checkInTime && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-700">Check-in</span>
                      <span className="font-medium">After {listing.checkInTime}</span>
                    </div>
                  )}
                  {listing.checkOutTime && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-700">Checkout</span>
                      <span className="font-medium">Before {listing.checkOutTime}</span>
                    </div>
                  )}
                  {listing.houseRules.map((rule, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-700">{rule.title}</span>
                      {rule.subtitle && <span className="font-medium text-gray-600">{rule.subtitle}</span>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Host */}
            <section id="host">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Meet your host</h2>
              <div className="flex items-start gap-5">
                {listing.host.avatar ? (
                  <img
                    src={listing.host.avatar}
                    alt={listing.host.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center text-2xl font-bold text-rose-500">
                    {listing.host.name[0]}
                  </div>
                )}
                <div>
                  <p className="font-bold text-gray-900 text-lg">{listing.host.name}</p>
                  {listing.host.joinedYear && (
                    <p className="text-sm text-gray-500">Hosting since {listing.host.joinedYear}</p>
                  )}
                  {listing.host.isSuperhost && (
                    <span className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium mt-1">
                      <ShieldCheck size={12} /> Superhost
                    </span>
                  )}
                  {listing.host.about && (
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{listing.host.about}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Booking Widget */}
          <div id="book" className="lg:col-span-1">
            <BookingWidget maxGuests={listing.guestCount} listingName={listing.name} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200 bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-gray-500">
          <p>Book directly and save on service fees.</p>
          <p className="mt-1">© {new Date().getFullYear()} {listing.name}</p>
        </div>
      </footer>
    </div>
  );
}
