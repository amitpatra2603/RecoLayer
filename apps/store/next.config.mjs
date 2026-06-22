/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@recolayer/types', '@recolayer/utils'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
