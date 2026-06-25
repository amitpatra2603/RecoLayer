/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@recolayer/ui', '@recolayer/types', '@recolayer/utils'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  experimental: {},
};

export default nextConfig;
