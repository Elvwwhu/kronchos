const headers = {
  "Content-Security-Policy": [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'",
    "frame-ancestors 'none'", "form-action 'self'", "script-src 'self'",
    "style-src 'self'", "img-src 'self' data:", "connect-src 'self'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/": ["./index.html"],
    "/quienes-somos": ["./quienes-somos.html"],
  },
  async headers() {
    return [{ source: "/:path*", headers: Object.entries(headers).map(([key, value]) => ({key, value})) }];
  },
  async redirects() {
    return [
      {source: "/index.html", destination: "/", permanent: true},
      {source: "/quienes-somos.html", destination: "/quienes-somos", permanent: true},
    ];
  },
};
