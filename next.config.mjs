/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      "images.unsplash.com",
      "pngimg.com",
      "i.pinimg.com",
      "gallery.yopriceville.com",
      "www.freepnglogos.com",
      "dukaan.b-cdn.net",
      "cpimg.tistatic.com",
      "storage.googleapis.com",
      "5.imimg.com",
      "m.media-amazon.com",
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
