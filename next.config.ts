import type { NextConfig } from "next";

// Fully static site: `next build` writes plain HTML/CSS/JS to ./out for GitHub Pages.
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
