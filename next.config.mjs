/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // <CHANGE> Force rebuild by changing swcMinify setting
  swcMinify: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
}

export default nextConfig
