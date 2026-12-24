const { handleInquiryRequest } = require("../lib/inquiry");

function clientIp(req) {
  const forwarded = req.headers && (req.headers["x-forwarded-for"] || req.headers["x-real-ip"]);
  if (typeof forwarded === "string" && forwarded) return forwarded.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function readBody(req) {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve({ body: req.body, tooLarge: false });
  }
  if (typeof req.body === "string") {
    if (req.body.length > 20000) return Promise.resolve({ body: {}, tooLarge: true });
    try {
      return Promise.resolve({ body: JSON.parse(req.body), tooLarge: false });
    } catch (err) {
      return Promise.resolve({ body: {}, tooLarge: false });
    }
  }
  return new Promise(function (resolve) {
    let raw = "";
    let tooLarge = false;
    req.on("data", function (chunk) {
      raw += chunk;
      if (raw.length > 20000) {
        tooLarge = true;
        req.destroy();
      }
    });
    req.on("end", function () {
      if (tooLarge || !raw) return resolve({ body: {}, tooLarge });
      try {
        resolve({ body: JSON.parse(raw), tooLarge: false });
      } catch (err) {
        resolve({ body: {}, tooLarge: false });
      }
    });
    req.on("error", function () {
      resolve({ body: {}, tooLarge });
    });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const parsed = req.method === "POST" ? await readBody(req) : { body: {}, tooLarge: false };
  const result = await handleInquiryRequest(req.method, parsed.body, {
    ip: clientIp(req),
    tooLarge: parsed.tooLarge,
  });
  res.status(result.status).json(result.payload);
};
