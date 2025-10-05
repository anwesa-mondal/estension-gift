/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  assetPrefix: './',
  distDir: 'out',
  generateBuildId: () => 'build',
  exportPathMap: async function (defaultPathMap) {
    return {
      '/': { page: '/', query: {} },
    }
  }
}

module.exports = nextConfig