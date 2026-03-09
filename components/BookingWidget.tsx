"use client";
import { useState, useEffect } from "react";
import { format, addDays, differenceInDays, parseISO, isWithinInterval, isBefore, isAfter, startOfDay } from "date-fns";
import { Calendar, Users, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";

interface BlockedRange {
  start: string;
  end: string;
}

interface NightlyPrice {
  date: string;
  price: number;
}

interface Props {
  maxGuests: number;
  listingName: string;
}

export default function BookingWidget({ maxGuests, listingName }: Props) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState(1);
  const [blockedRanges, setBlockedRanges] = useState<BlockedRange[]>([]);
  const [prices, setPrices] = useState<NightlyPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(false);
  const [step, setStep] = useState<"checkin" | "checkout" | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);

  const today = startOfDay(new Date());

  // Fetch availability
  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.ok ? r.json() : { blockedRanges: [] })
      .then((d) => setBlockedRanges(d.blockedRanges ?? []))
      .catch(() => {});
  }, []);

  // Fetch prices when dates selected
  useEffect(() => {
    if (!checkIn || !checkOut) return;
    const start = format(checkIn, "yyyy-MM-dd");
    const end = format(checkOut, "yyyy-MM-dd");
    setPricesLoading(true);
    fetch(`/api/prices?start=${start}&end=${end}`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        if (d?.prices) setPrices(d.prices);
      })
      .catch(() => {})
      .finally(() => setPricesLoading(false));
  }, [checkIn, checkOut]);

  function isBlocked(date: Date) {
    return blockedRanges.some(({ start, end }) =>
      isWithinInterval(date, { start: parseISO(start), end: addDays(parseISO(end), -1) })
    );
  }

  function handleDateClick(date: Date) {
    if (isBlocked(date) || isBefore(date, today)) return;

    if (step === "checkin" || !checkIn) {
      setCheckIn(date);
      setCheckOut(null);
      setStep("checkout");
    } else if (step === "checkout") {
      if (isBefore(date, checkIn!) || date.getTime() === checkIn!.getTime()) {
        setCheckIn(date);
        setCheckOut(null);
        setStep("checkout");
      } else {
        setCheckOut(date);
        setStep(null);
      }
    }
  }

  function isInRange(date: Date) {
    const end = hovered ?? checkOut;
    if (!checkIn || !end) return false;
    return isAfter(date, checkIn) && isBefore(date, end);
  }

  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const baseTotal = prices.length > 0
    ? prices.reduce((sum, p) => sum + p.price, 0)
    : 0;
  const serviceFee = baseTotal > 0 ? Math.round(baseTotal * 0.12) : 0;
  const total = baseTotal + serviceFee;

  function renderCalendar(monthOffset: number) {
    const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
    ];

    return (
      <div key={monthOffset}>
        <h3 className="font-semibold text-center mb-3 text-gray-800">
          {format(base, "MMMM yyyy")}
        </h3>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 mb-2">
          {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <div key={i} />;
            const past = isBefore(date, today);
            const blocked = isBlocked(date);
            const isCheckin = checkIn?.getTime() === date.getTime();
            const isCheckout = checkOut?.getTime() === date.getTime();
            const inRange = isInRange(date);
            const disabled = past || blocked;

            return (
              <button
                key={i}
                disabled={disabled}
                onClick={() => handleDateClick(date)}
                onMouseEnter={() => step === "checkout" && setHovered(date)}
                onMouseLeave={() => setHovered(null)}
                className={[
                  "relative h-9 w-full rounded-full text-sm font-medium transition-all",
                  disabled ? "text-gray-300 cursor-not-allowed line-through" : "cursor-pointer hover:bg-gray-100",
                  isCheckin || isCheckout ? "bg-gray-900 text-white hover:bg-gray-700" : "",
                  inRange && !isCheckin && !isCheckout ? "bg-gray-100 rounded-none" : "",
                ].join(" ")}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function handleBook() {
    if (!checkIn || !checkOut) return;
    const params = new URLSearchParams({
      checkIn: format(checkIn, "yyyy-MM-dd"),
      checkOut: format(checkOut, "yyyy-MM-dd"),
      guests: String(guests),
      nights: String(nights),
      total: String(total),
    });
    router.push(`/booking?${params.toString()}`);
  }

  return (
    <div className="border border-gray-200 rounded-2xl p-6 shadow-lg sticky top-24 bg-white">
      {/* Price header */}
      <div className="mb-4">
        <span className="text-2xl font-bold text-gray-900">
          {baseTotal > 0 && nights > 0
            ? `$${Math.round(baseTotal / nights)}`
            : "Check availability"}
        </span>
        {nights > 0 && <span className="text-gray-500 ml-1">/ night</span>}
      </div>

      {/* Date inputs */}
      <div
        className="grid grid-cols-2 border border-gray-300 rounded-xl overflow-hidden mb-3 cursor-pointer"
        onClick={() => setStep("checkin")}
      >
        <div className="p-3 border-r border-gray-300">
          <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Check-in</p>
          <p className="text-sm text-gray-800">{checkIn ? format(checkIn, "MMM d, yyyy") : "Add date"}</p>
        </div>
        <div className="p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Checkout</p>
          <p className="text-sm text-gray-800">{checkOut ? format(checkOut, "MMM d, yyyy") : "Add date"}</p>
        </div>
      </div>

      {/* Guests */}
      <div className="border border-gray-300 rounded-xl p-3 mb-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-600 mb-1">Guests</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-800">{guests} guest{guests > 1 ? "s" : ""}</span>
          <div className="flex gap-3 items-center">
            <button
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-gray-900 transition"
            >–</button>
            <span className="text-sm font-medium">{guests}</span>
            <button
              onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
              className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:border-gray-900 transition"
            >+</button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      {step !== null && (
        <div className="mb-4 border border-gray-100 rounded-xl p-4 bg-gray-50">
          <p className="text-sm text-center text-gray-600 mb-3 font-medium">
            {step === "checkin" ? "Select check-in date" : "Select checkout date"}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderCalendar(0)}
            {renderCalendar(1)}
          </div>
          <button
            onClick={() => { setCheckIn(null); setCheckOut(null); setStep(null); }}
            className="mt-3 text-sm text-gray-500 underline w-full text-center hover:text-gray-700"
          >
            Clear dates
          </button>
        </div>
      )}

      {/* Price breakdown */}
      {nights > 0 && (
        <div className="space-y-2 mb-4 text-sm">
          {pricesLoading ? (
            <p className="text-gray-400 text-center">Loading prices...</p>
          ) : baseTotal > 0 ? (
            <>
              <div className="flex justify-between text-gray-700">
                <span>${Math.round(baseTotal / nights)} × {nights} night{nights > 1 ? "s" : ""}</span>
                <span>${baseTotal}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Service fee</span>
                <span>${serviceFee}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>${total}</span>
              </div>
            </>
          ) : (
            <p className="text-gray-400 text-center text-xs">Pricing not configured — fill in PRICELABS_API_KEY</p>
          )}
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleBook}
        disabled={!checkIn || !checkOut}
        className="w-full py-3 rounded-xl bg-rose-500 text-white font-semibold text-base hover:bg-rose-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        {checkIn && checkOut ? `Book · ${nights} night${nights > 1 ? "s" : ""}` : "Check availability"}
      </button>

      {!checkIn && (
        <p className="text-center text-xs text-gray-400 mt-2">You won't be charged yet</p>
      )}
    </div>
  );
}
