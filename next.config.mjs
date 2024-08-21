/** @type {import('next').NextConfig} */
const nextConfig = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
  experimental: {
    serverComponentsExternalPackages: ["fluent-ffmpeg"],
  },
};

export default nextConfig;
