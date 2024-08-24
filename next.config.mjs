/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // Existing WebAssembly configuration
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    // Existing server-side external configuration
    if (isServer) {
      config.externals.push("ffmpeg-static");
    }

    // New Swagger-related configuration
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };

    // Optimize for large file uploads
    config.performance = {
      ...config.performance,
      maxAssetSize: 1024 * 1024 * 100, // 100 MB
      maxEntrypointSize: 1024 * 1024 * 100, // 100 MB
    };

    return config;
  },

  // Updated headers configuration
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*", // Allow all origins
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "credentialless",
          },
        ],
      },
      {
        // New configuration for serving video files
        source: "/output/:path*",
        headers: [
          {
            key: "Content-Type",
            value: "video/mp4",
          },
        ],
      },
    ];
  },

  experimental: {
    serverComponentsExternalPackages: ["openai", "ffmpeg-static"],
    largePageDataBytes: 128 * 1024 * 1024, // 128MB
  },

  // Updated API configuration
  api: {
    bodyParser: {
      sizeLimit: '100mb', // Increase the size limit for API routes
    },
    responseLimit: false, // Remove the response size limit
    externalResolver: true,
  },

  server: {
    host: "0.0.0.0",
  },

  // Increase timeouts
  serverRuntimeConfig: {
    serverTimeout: 600000, // 10 minutes
  },

  // Disable powered by header
  poweredByHeader: false,

  // Optimize for long-running connections
  httpAgentOptions: {
    keepAlive: true,
  },

  // Increase the buffer size for responses
  generateEtags: false,
};

export default nextConfig;