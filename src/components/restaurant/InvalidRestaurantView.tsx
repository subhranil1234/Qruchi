import { AlertCircle, ArrowRight } from "lucide-react";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobLink } from "@/components/ui/BlobButton";
import { QRUCHI_BRAND } from "@/config/brand";

export function InvalidRestaurantView({ slug }: { slug: string }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[var(--qruchi-bg)] px-4 py-12 text-center">
      <div className="mb-6">
        <QruchiLogo
          size="lg"
          showSubtitle
          href={`/menu/${QRUCHI_BRAND.defaultRestaurantSlug}`}
        />
      </div>

      <div className="w-full max-w-md rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-7 shadow-[var(--qruchi-shadow)]">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-accent)] text-[#D97706]">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--qruchi-text-primary)]">
          Restaurant Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--qruchi-text-secondary)]">
          We couldn&apos;t find a digital menu for{" "}
          <code className="rounded bg-[var(--qruchi-surface-secondary)] px-1.5 py-0.5 text-xs font-semibold text-[var(--qruchi-price)]">
            {slug}
          </code>
          . The QR code may be outdated or mistyped.
        </p>

        <BlobLink
          href={`/menu/${QRUCHI_BRAND.defaultRestaurantSlug}`}
          className="mt-6 inline-flex min-h-[48px] w-full rounded-[14px] px-5 text-sm font-bold"
        >
          <span>Open ABC Café Demo Menu</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </BlobLink>
      </div>
    </main>
  );
}
