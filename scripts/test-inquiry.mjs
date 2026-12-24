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
  business_industry: "Rivera Fitness",
  need: "Consistent monthly photo & video",
  goal_timeline: "Spring campaign",
};

const business = validateInquiry(validBusiness);
assert(business.ok, "valid business inquiry should pass");
assert(business.inquiry.pipeline_tag === "DIRECT_PAID_BUSINESS", "business pipeline tag");
assert(business.inquiry.funnel === "direct_paid", "business funnel");
assert(!validateInquiry({ ...validBusiness, email: "" }).ok, "email required");
assert(validateInquiry({ ...validBusiness, fax_number: "bot" }).silent, "honeypot should stay silent");
assert(!validateInquiry({ ...validBusiness, intent: "business_90" }).ok, "retired cohort intent is not accepted");

const creator = validateInquiry({
  intent: "creator",
  name: "Riley",
  email: "riley@example.com",
  platform_handle: "@riley",
  focus: "Brand & content collaboration",
});
assert(creator.ok, "creator inquiry should pass");
assert(creator.inquiry.funnel === "creator", "creator funnel must stay separate");
assert(creator.inquiry.pipeline_tag === "CREATOR_PARTNERSHIP", "creator pipeline tag");

assert(
  validateInquiry({
    intent: "individual",
    name: "Jordan",
    email: "jordan@example.com",
    session_type: "Family / couple",
  }).ok,
  "individual inquiry should pass"
);
assert(
  validateInquiry({
    intent: "event",
    name: "Sam",
    email: "sam@example.com",
    date_city: "June 1, Providence",
    services_needed: "Instant QR Photo Gallery",
  }).ok,
  "event inquiry should pass"
);

process.env.INQUIRY_DEV_ACCEPT = "1";
const handled = await handleInquiryRequest("POST", validBusiness, { ip: "test-business" });
assert(handled.status === 200 && handled.payload.ok, "handler should accept a valid local inquiry");
assert(handled.payload.confirmation_id, "success should include a confirmation id");
assert(!handled.payload.delivered, "success should not expose delivery internals");

const silent = await handleInquiryRequest("POST", { ...validBusiness, fax_number: "bot" }, { ip: "test-bot" });
assert(silent.status === 200 && silent.payload.ok, "honeypot should return a fake success");

const rejected = await handleInquiryRequest("GET", {});
assert(rejected.status === 405, "GET should be rejected");

const retired = await handleInquiryRequest("POST", { ...validBusiness, intent: "business_90" }, { ip: "test-retired" });
assert(retired.status === 400, "handler should reject business_90");

console.log("inquiry tests passed");
