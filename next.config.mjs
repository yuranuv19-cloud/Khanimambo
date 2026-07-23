/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  // Site is mobile-first for low-bandwidth 3G users in Mozambique.
  // Keep bundles lean: avoid heavy client libraries, prefer server components.
};

export default nextConfig;
