"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Users, Home } from "lucide-react";
import type { ListingData } from "@/types/listing";
import dynamic from "next/dynamic";

const PayPalCheckout = dynamic(() => import("@/components/PayPalCheckout"), { ssr: false });

interface Props {
  listing: ListingData | null;
}

export default function BookingContent({ listing }: Props) {
  const params = useSearchParams();

  const checkIn = params.get("checkIn") ?? "";
  const checkOut = params.get("checkOut") ?? "";
  const guests = parseInt(params.get("guests") ?? "1", 10);
  const nights = parseInt(params.get("nights") ?? "0", 10);
  const total = parseFloat(params.get("total") ?? "0");

  const hasPayPal = !!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8 transition">
          <ArrowLeft size={16} /> Back to listing
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Confirm your booking</h1>

        {/* Summary card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          {listing?.photos?.[0] && (
            <div className="flex gap-4 mb-5 pb-5 border-b border-gray-100">
              <img
                src={listing.photos[0].url}
                alt={listing.name}
                className="w-24 h-20 rounded-xl object-cover flex-shrink-0"
              />
              <div>
                <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">{listing.roomType}</p>
                <p className="font-semibold text-gray-900">{listing.name}</p>
              </div>
            </div>
          )}

          <h2 className="font-semibold text-gray-900 mb-4">Your trip details</h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-3">
              <Calendar size={16} className="text-gray-400 flex-shrink-0" />
              <div>
                <p className="font-medium">{checkIn} → {checkOut}</p>
                <p className="text-gray-500">{nights} night{nights > 1 ? "s" : ""}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users size={16} className="text-gray-400 flex-shrink-0" />
              <p>{guests} guest{guests > 1 ? "s" : ""}</p>
            </div>
          </div>
        </div>

        {/* Price breakdown */}
        {total > 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Price breakdown</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Accommodation ({nights} nights)</span>
                <span>${Math.round(total * 0.88)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Service fee</span>
                <span>${Math.round(total * 0.12)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-3 border-t border-gray-200 text-base">
                <span>Total (USD)</span>
                <span>${total}</span>
              </div>
            </div>
          </div>
        )}

        {/* Payment */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-2">Pay with PayPal</h2>
          <p className="text-sm text-gray-500 mb-5">
            Secure checkout. You won't be charged until you confirm.
          </p>

          {total > 0 ? (
            <PayPalCheckout
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              total={total}
            />
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              <strong>Pricing not configured.</strong> Add{" "}
              <code className="bg-amber-100 px-1 rounded">PRICELABS_API_KEY</code> and{" "}
              <code className="bg-amber-100 px-1 rounded">PAYPAL_CLIENT_ID</code> to enable checkout.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
