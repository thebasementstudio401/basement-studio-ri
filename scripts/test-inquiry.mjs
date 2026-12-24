import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { validateInquiry, handleInquiryRequest } = require("../lib/inquiry.js");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const validBusiness = {
  intent: "business",
  name: "Alex Rivera",
  business_name: "Rivera Fitness",
  email: "alex@example.com",
  need: "Content",
};

assert(validateInquiry(validBusiness).ok, "valid business inquiry should pass");
assert(!validateInquiry({ ...validBusiness, email: "", phone: "" }).ok, "contact method required");
assert(!validateInquiry({ ...validBusiness, fax_number: "bot" }).ok, "honeypot should fail");
assert(!validateInquiry({ ...validBusiness, intent: "creator" }).ok, "creator intent is not accepted");
assert(
  validateInquiry({
    intent: "events",
    name: "Sam",
    phone: "4012008012",
    event_type: "Wedding",
    event_date: "2026-06-01",
  }).ok,
  "event inquiry should pass"
);
assert(
  validateInquiry({
    intent: "studio",
    name: "Jordan",
    email: "jordan@example.com",
    session_type: "Family",
  }).ok,
  "studio inquiry should pass"
);
assert(
  validateInquiry({
    intent: "business_90",
    name: "Casey",
    business_name: "Casey Cafe",
    email: "casey@example.com",
    business_does: "Neighborhood cafe",
  }).ok,
  "business 90 application should pass"
);

process.env.INQUIRY_DEV_ACCEPT = "1";
const handled = await handleInquiryRequest("POST", validBusiness);
assert(handled.status === 200 && handled.payload.ok, "handler should accept a valid local inquiry");

const rejected = await handleInquiryRequest("GET", {});
assert(rejected.status === 405, "GET should be rejected");

console.log("inquiry tests passed");
