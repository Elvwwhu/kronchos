/** @type {import('next').NextConfig} */
export default {
  async rewrites() {
    return [{ source: "/index.html", destination: "/" }];
  },
};
