"use client";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useRouter } from "next/navigation";

interface Props {
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  currency?: string;
}

export default function PayPalCheckout({ checkIn, checkOut, guests, total, currency = "USD" }: Props) {
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "sb";

  async function createOrder() {
    const res = await fetch("/api/checkout/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checkIn, checkOut, guests, totalAmount: total, currency }),
    });
    const data = await res.json();
    return data.id;
  }

  async function onApprove(data: { orderID: string }) {
    const res = await fetch("/api/checkout/capture-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderID: data.orderID }),
    });
    const result = await res.json();
    if (result.success) {
      router.push(`/booking/confirmation?orderID=${data.orderID}`);
    } else {
      alert("Payment failed. Please try again.");
    }
  }

  return (
    <PayPalScriptProvider options={{ clientId }}>
      <PayPalButtons
        style={{ layout: "vertical", color: "gold", shape: "rect", label: "pay" }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={(err) => {
          console.error("PayPal error", err);
          alert("PayPal encountered an error. Please try again.");
        }}
      />
    </PayPalScriptProvider>
  );
}
