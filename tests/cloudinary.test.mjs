import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { destroyPhoto, newPhotoId, photoUrl, uploadPhoto } from "../src/server/images/cloudinary.ts";

for (const mode of ["dynamic", "fixed"]) {
  test("Cloudinary " + mode + " mode uploads and destroys scoped product photos", async (t) => {
    const env = { ...process.env };
    t.after(() => { process.env = env; });
    const cloud = "market-" + mode;
    const folder = "OnlineMarket/test photos";
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = cloud;
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY = mode === "fixed" ? "test-key" : "";
    process.env.CLOUDINARY_API_SECRET = mode === "fixed" ? "test-secret" : "";
    process.env.API_ENV_VARIABLE = mode === "fixed" ? "invalid connection URL" : "cloudinary://test-key:test-secret@" + cloud;
    process.env.CLOUDINARY_FOLDER = folder;
    const id = newPhotoId();
    const url = "https://res.cloudinary.com/" + cloud + "/image/upload/v1/" + id.replace(" ", "%20") + ".webp";
    const provider = t.mock.method(globalThis, "fetch", async (input, options) => {
      const path = new URL(input).pathname;
      if (path.endsWith("/config")) {
        assert.equal(options.headers.Authorization, "Basic " + Buffer.from("test-key:test-secret").toString("base64"));
        return Response.json({ settings: { folder_mode: mode } });
      }
      const form = options.body;
      assert.equal(form.get("api_key"), "test-key");
      assert.match(form.get("signature"), /^[a-f0-9]{64}$/);
      if (path.endsWith("/destroy")) {
        assert.equal(form.get("public_id"), id);
        assert.equal(form.get("invalidate"), "true");
        return Response.json({ result: "ok" });
      }
      assert.equal(form.get("public_id"), id.slice(folder.length + 1));
      assert.equal(form.get("overwrite"), "false");
      assert.equal(form.get("asset_folder"), mode === "dynamic" ? folder : null);
      assert.equal(form.get("public_id_prefix"), mode === "dynamic" ? folder : null);
      assert.equal(form.get("folder"), mode === "fixed" ? folder : null);
      assert.equal(form.get("file").type, "image/webp");
      return Response.json({
        public_id: id, asset_id: "test-asset", secure_url: url, version: 1,
        format: "webp", width: 2, height: 2, ...(mode === "dynamic" ? { asset_folder: folder } : {}),
      });
    });
    await assert.rejects(uploadPhoto(id, new File(["<svg/>"], "fake.png", { type: "image/png" })));
    assert.equal(provider.mock.callCount(), 0);
    const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: "#123456" } }).png().toBuffer();
    const uploaded = await uploadPhoto(id, new File([image], "sample.png", { type: "image/png" }));
    assert.equal(uploaded.publicId, id);
    assert.equal(uploaded.url, url);
    assert.equal(photoUrl(uploaded, 440), url.replace("/v1/", "/f_auto,q_auto,c_limit,w_440/v1/"));

    await assert.rejects(destroyPhoto(id.replace("OnlineMarket/", "OtherProject/")), /outside/);
    await assert.rejects(destroyPhoto(folder + "/another-project-logo"), /outside/);
    assert.equal(provider.mock.callCount(), 2);
    assert.equal(await destroyPhoto(id), "ok");
    assert.equal(provider.mock.callCount(), 3);
  });
}
