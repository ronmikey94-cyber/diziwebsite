import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function ConfirmationPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <CheckCircle size={64} className="text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Booking Confirmed!</h1>
        <p className="text-gray-600 mb-2">
          Your payment was successful. You'll receive a confirmation email shortly.
        </p>
        <p className="text-gray-500 text-sm mb-8">
          Please check your PayPal account for the receipt.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-rose-500 text-white rounded-xl font-semibold hover:bg-rose-600 transition"
        >
          Back to Listing
        </Link>
      </div>
    </div>
  );
}
