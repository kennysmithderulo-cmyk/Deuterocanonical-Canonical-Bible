/** @type {import('next').NextConfig} */
const nextConfig = {
reactStrictMode: true,
swcMinify: true,
// Disable static export to avoid build-time Supabase issues
output: 'standalone',
};
export default nextConfig;
