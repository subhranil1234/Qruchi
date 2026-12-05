/**
 * Development-only simulation gate.
 * Dev order/payment test controls are enabled only in non-production builds
 * or when explicitly opted in via NEXT_PUBLIC_QRUCHI_DEMO_CONTROLS="true".
 */
export const ENABLE_DEV_ORDER_CONTROLS =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_QRUCHI_DEMO_CONTROLS === "true";
