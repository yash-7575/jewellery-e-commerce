/** @type {import('next').NextConfig} */
const medusaUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000";
let medusaHost = "localhost";
let medusaProtocol = "http";
try {
  const parsed = new URL(medusaUrl);
  medusaHost = parsed.hostname;
  medusaProtocol = parsed.protocol.replace(":", "");
} catch {
  // Keep defaults
}

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: medusaProtocol, hostname: medusaHost },
      { protocol: "https", hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com" },
    ],
  },
};

export default nextConfig;
