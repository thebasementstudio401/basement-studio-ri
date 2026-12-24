import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { validateInquiry, handleInquiryRequest } = require("../lib/inquiry.js");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const validBusiness = {
  intent: "business",
  name: "Alex Rivera",
  email: "alex@example.com",
  business_industry: "Fitness",
  need: "Brand photography",
  goal_timeline: "Spring campaign",
};

assert(validateInquiry(validBusiness).ok, "valid business inquiry should pass");
assert(!validateInquiry({ ...validBusiness, email: "" }).ok, "email required");
assert(!validateInquiry({ ...validBusiness, fax_number: "bot" }).ok, "honeypot should fail");
assert(!validateInquiry({ ...validBusiness, intent: "business_90" }).ok, "retired cohort intent is not accepted");
assert(
  validateInquiry({
    intent: "creator",
    name: "Riley",
    email: "riley@example.com",
    platform_handle: "@riley",
    focus: "Starter",
  }).ok,
  "creator inquiry should pass"
);
assert(
  validateInquiry({
    intent: "individual",
    name: "Jordan",
    email: "jordan@example.com",
    session_type: "Mini shoots",
  }).ok,
  "individual inquiry should pass"
);
assert(
  validateInquiry({
    intent: "event",
    name: "Sam",
    email: "sam@example.com",
    event_type: "Wedding",
    date_city: "June 1, Providence",
    services_needed: "Instant Gallery",
  }).ok,
  "event inquiry should pass"
);

process.env.INQUIRY_DEV_ACCEPT = "1";
const handled = await handleInquiryRequest("POST", validBusiness);
assert(handled.status === 200 && handled.payload.ok, "handler should accept a valid local inquiry");

const rejected = await handleInquiryRequest("GET", {});
assert(rejected.status === 405, "GET should be rejected");

const retired = await handleInquiryRequest("POST", { ...validBusiness, intent: "business_90" });
assert(retired.status === 400, "handler should reject business_90");

console.log("inquiry tests passed");
