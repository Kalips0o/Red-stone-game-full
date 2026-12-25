import react from '@vitejs/plugin-react'
import * as path from 'path'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		react(),
		VitePWA({
			registerType: 'autoUpdate',
			includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
			manifest: {
				name: 'RedStone',
				short_name: 'RedStone',
				description: 'Best card game',
				theme_color: '#123c64',
				icons: [
					{
						src: '/public/favicons/192x192.png',
						sizes: '192x192',
						type: 'image/png',
					},
					{
						src: '/public/favicons/512x512.png',
						sizes: '512x512',
						type: 'image/png',
					},
					{
						src: '/public/favicons/192x192.png',
						sizes: '192x192',
						type: 'image/png',
						purpose: 'maskable',
					},
					{
						src: '/public/favicons/512x512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'maskable',
					},
				],
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,ico,svg,png}'],
				// The art weighs over 100 MB: load it when a screen needs it, not on the first visit.
				globIgnores: ['assets/**/*.png'],
				maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
				navigateFallbackDenylist: [/^\/api/, /^\/socket\.io/],
			},
			devOptions: {
				enabled: true,
			},
			exclude: [/bg-.*\.png$/, /start-img-.*\.png$/],
		}),
	],
	resolve: {
		alias: [{ find: '@', replacement: path.resolve(__dirname, 'src') }],
	},
	assetsInclude: ['**/*.gif'],
	server: {
		proxy: {
			'/api': {
				target: 'http://localhost:3000',
				changeOrigin: true,
			},
			'/socket.io': {
				target: 'http://localhost:3000',
				ws: true,
			},
		},
	},
})
