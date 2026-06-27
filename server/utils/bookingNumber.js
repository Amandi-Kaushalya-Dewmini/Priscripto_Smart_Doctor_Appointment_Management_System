import crypto from "crypto";

export function generateBookingNumber() {
  return `APT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

