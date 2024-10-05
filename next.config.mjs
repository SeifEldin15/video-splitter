/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    if (isServer) {
      config.externals.push('ffmpeg-static');
    }

    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
      crypto: false, // This tells webpack not to polyfill or mock crypto
    };

    return config;
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value:
              'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'credentialless',
          },
        ],
      },
      {
        source: '/output/:path*',
        headers: [
          {
            key: 'Content-Type',
            value: 'video/mp4',
          },
        ],
      },
    ];
  },

  experimental: {
    serverComponentsExternalPackages: ['openai', 'ffmpeg-static'],
  },

  serverRuntimeConfig: {
    serverTimeout: 600000, // 10 minutes
  },

  poweredByHeader: false,

  httpAgentOptions: {
    keepAlive: true,
  },
};

// Development-specific configuration
if (process.env.NODE_ENV === 'development') {
  nextConfig.reactStrictMode = false;
} else {
  // Production-specific configuration
  nextConfig.reactStrictMode = true;
  nextConfig.output = 'standalone';
  nextConfig.experimental.largePageDataBytes = 128 * 1024 * 1024; // 128MB
}

export default nextConfig;
