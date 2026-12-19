/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@nexus/shared-types', '@nexus/api-contracts', '@nexus/ui'],
};

export default nextConfig;
