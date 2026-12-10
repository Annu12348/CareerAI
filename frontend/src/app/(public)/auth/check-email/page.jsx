import { Suspense } from "react";
import CheckEmailCard from "../../../../features/auth/components/checkEmail/CheckEmail";

export default function CheckEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0F19]" />}>
      <CheckEmailCard />
    </Suspense>
  );
}