const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  poweredByHeader: false,
  basePath,
  ...(basePath ? {output: 'export'} : {
    async headers() {
      return [{source: '/images/:path*', headers: [{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]}]
    }
  })
}
export default config
