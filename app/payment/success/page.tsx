import { Suspense } from "react";
import { PaymentStatus } from "@/components/payment-status";
import { Loader } from "@/components/states";

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<Loader />}>
      <PaymentStatus />
    </Suspense>
  );
}
