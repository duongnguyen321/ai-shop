import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    MAIN_URL: process.env.MAIN_URL,
    SERVER_URL: process.env.SERVER_URL,
  },
  eslint: {
    // ignoreDuringBuilds: true,
  },
};

export default withNextIntl(nextConfig);
