const { handleInquiryRequest } = require("../lib/inquiry");

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch (err) {
      return Promise.resolve({});
    }
  }
  return new Promise(function (resolve) {
    let raw = "";
    req.on("data", function (chunk) {
      raw += chunk;
      if (raw.length > 20000) req.destroy();
    });
    req.on("end", function () {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        resolve({});
      }
    });
    req.on("error", function () {
      resolve({});
    });
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const body = req.method === "POST" ? await readBody(req) : {};
  const result = await handleInquiryRequest(req.method, body);
  res.status(result.status).json(result.payload);
};
