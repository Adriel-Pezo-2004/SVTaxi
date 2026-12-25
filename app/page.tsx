"use client"

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { Wordmark } from "@/components/brand";
import { RoadSign } from "@/components/kit/road-sign";

export default function IndexPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      router.push("/home");
    }
  }, [status, router]);

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <title>{BRAND.name}</title>
      <RoadSign className="px-10 py-9 sm:px-14">
        <Wordmark size="xl" />
        <p role="status" className="mt-6 flex items-center gap-3 text-lg text-sign-soft">
          <Loader2 aria-hidden className="size-5 animate-spin" />
          Abriendo tu panel…
        </p>
      </RoadSign>
    </main>
  );
}
