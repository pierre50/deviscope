/** @type {import('next').NextConfig} */
const nextConfig = {
	devIndicators: false,
	async redirects() {
		return [
			{
				source: "/:path*",
				has: [{ type: "host", value: "deviscope.fr" }],
				destination: "https://www.deviscope.fr/:path*",
				permanent: true,
			},
		];
	},
};

export default nextConfig;
