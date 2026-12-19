# Indralok Palace & Banquet Hall — Real Venue Edition (V2)

Next.js App Router website + admin UI. All venue imagery and all five videos are from the media supplied by the owner. No generated venue photos are included. The logo and wide hero have optional 4K-width upscaled WebP exports; they are not native 4K captures. Photos are WebP and the videos are optimized H.264 MP4 with playback on demand.

## Start the project
1. Extract the ZIP and open the project folder in VS Code.
2. Install Node.js (22.15+ with node:sqlite).
3. Run `npm install`, then `npm run dev`.
4. Website: http://localhost:3000; Admin: http://localhost:3000/admin/.

Set MONGODB_URI, MONGODB_DB, ADMIN_ID and ADMIN_PASSWORD in .env or the hosting environment. Keep .env private. Use npm run build and npm start with HTTPS. Atlas must allow the application server address and the database user needs read/write access.

Enquiries use the enquiries collection. Gallery uploads use the gallery collection and galleryFiles GridFS bucket. Bundled files remain in public. Use a host supporting multipart uploads up to 111 MB for the largest video and cover.
