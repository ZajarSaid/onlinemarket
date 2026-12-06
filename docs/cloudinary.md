# Cloudinary product photos

The Cloudinary integration covers the owner photo form, upload route, media storage, PostgreSQL image records and the existing cleanup queue. It uses the existing Sharp and Zod dependencies and the Cloudinary HTTPS APIs.

Acceptance requires owner-only add, replace and remove operations, a Cloudinary asset in the configured folder for each new photo, durable URL and public ID records, and cleanup scoped to app-generated IDs. Replacement must preserve the original if the new photo cannot be attached, including when replacing the only photo on a published product.

## Configuration

Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in the server environment. API_ENV_VARIABLE can also hold the Cloudinary cloudinary:// connection URL as a fallback for any missing credential. Leave it blank if all three individual credentials are set. When used, its value must be the connection URL alone. Both CLOUDINARY_API_SECRET and API_ENV_VARIABLE are server-only. Set CLOUDINARY_FOLDER to the full path of the dedicated folder. Keep the cloud and folder stable for a database and use distinct folders for development and production.

The server reads the folder mode from the authenticated Cloudinary configuration API. The key needs access to read configuration and to upload and destroy images. Dynamic mode uses asset_folder and public_id_prefix. Fixed mode uses folder. The app generates each public ID with an onlinemarket- UUID suffix and disables overwrites. Cleanup only sends a Cloudinary destroy request for IDs matching that exact naming pattern in the configured folder. Existing Cloudinary records outside the namespace can be detached from a product, with their provider assets left for the original project to manage.

## Database and owner workflow

Run npx prisma migrate deploy with the intended development DATABASE_URL, then restart Next.js. The migration adds a nullable URL to ProductImage. New photos store the HTTPS delivery URL, public ID, asset ID, format, version and dimensions. Existing local and older Cloudinary records can still render. Existing local files stay on the original server and can be replaced individually in the product editor.

In Product photos, upload a JPG, PNG or WebP up to 3 MB. Replace photo preserves the current description and sort order. Remove photo detaches the photo. Published products must retain at least one photo. Successful replacement or removal triggers cleanup after the response, and the maintenance job retries failures and reclaims unattached uploads after the grace period. Configure CRON_SECRET and run the existing /api/jobs/catalog-media maintenance schedule for retries. Cloudinary URLs are publicly accessible to anyone holding the URL. Product publication still controls which photos the storefront exposes.

To smoke-test against the development database, add a photo to a disposable product, confirm its folder and persisted URL and public ID, replace it and confirm the old asset is removed, then remove the replacement and check Cloudinary cleanup. Repeat an upload request while signed out and confirm it is rejected.
