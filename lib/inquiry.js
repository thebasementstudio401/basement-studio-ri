const INTENTS = {
  business: {
    funnel: "direct_paid",
    segment: "business",
    required: ["business_name", "need"],
  },
  events: {
    funnel: "direct_paid",
    segment: "emod",
    required: ["event_type", "event_date"],
  },
  studio: {
    funnel: "direct_paid",
    segment: "lifestyle_studio",
    required: ["session_type"],
  },
  business_90: {
    funnel: "business_90",
    segment: "business_90",
    required: ["business_name", "business_does"],
  },
};

const ALLOWED_NEEDS = [
  "Content",
  "Social management",
  "Ads",
  "Website or landing page",
  "Not sure",
];

const ALLOWED_EVENT_TYPES = [
  "Sports",
  "Corporate",
  "Wedding",
  "Birthday",
  "Graduation",
  "School Event",
  "Community",
  "Festival / Concert",
  "Nightlife",
  "Brand Event",
  "Private Event",
  "Other",
];

const ALLOWED_SESSION_TYPES = [
  "Lifestyle / personal branding",
  "Family",
  "Couples",
  "Fitness",
  "Studio portraits / headshots",
  "Product",
  "Fashion",
  "Other",
];

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max || 500);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function validateInquiry(raw) {
  const body = raw && typeof raw === "object" ? raw : {};
  if (clean(body.fax_number, 80)) {
    return { ok: false, status: 400, error: "Unable to submit this form." };
  }

  const intent = clean(body.intent, 40);
  const spec = INTENTS[intent];
  if (!spec) {
    return { ok: false, status: 400, error: "Please choose what you need help with." };
  }

  const inquiry = {
    intent,
    funnel: spec.funnel,
    segment: spec.segment,
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    business_name: clean(body.business_name, 160),
    need: clean(body.need, 80),
    instagram_or_website: clean(body.instagram_or_website, 200),
    event_type: clean(body.event_type, 80),
    event_date: clean(body.event_date, 40),
    location: clean(body.location, 200),
    attendance: clean(body.attendance, 40),
    coverage: clean(body.coverage, 80),
    session_type: clean(body.session_type, 80),
    preferred_date: clean(body.preferred_date, 40),
    business_does: clean(body.business_does, 400),
    why_applying: clean(body.why_applying, 800),
    notes: clean(body.notes, 800),
    source_page: clean(body.source_page, 300),
    utm_source: clean(body.utm_source, 120),
    utm_campaign: clean(body.utm_campaign, 120),
    submitted_at: new Date().toISOString(),
  };

  if (!inquiry.name) {
    return { ok: false, status: 400, error: "Please add your name." };
  }
  if (!inquiry.email && !inquiry.phone) {
    return { ok: false, status: 400, error: "Please add an email or a phone number so we can reply." };
  }
  if (inquiry.email && !isEmail(inquiry.email)) {
    return { ok: false, status: 400, error: "Please enter a valid email address." };
  }
  if (inquiry.phone && !isPhone(inquiry.phone)) {
    return { ok: false, status: 400, error: "Please enter a valid phone number." };
  }

  for (const field of spec.required) {
    if (!inquiry[field]) {
      return { ok: false, status: 400, error: "Please complete the required fields." };
    }
  }

  if (intent === "business" && !ALLOWED_NEEDS.includes(inquiry.need)) {
    return { ok: false, status: 400, error: "Please choose what you need." };
  }
  if (intent === "events" && !ALLOWED_EVENT_TYPES.includes(inquiry.event_type)) {
    return { ok: false, status: 400, error: "Please choose an event type." };
  }
  if (intent === "studio" && !ALLOWED_SESSION_TYPES.includes(inquiry.session_type)) {
    return { ok: false, status: 400, error: "Please choose a session type." };
  }

  return { ok: true, inquiry };
}

async function postWebhook(url, inquiry) {
  const headers = { "Content-Type": "application/json" };
  if (process.env.INQUIRY_WEBHOOK_SECRET) {
    headers.Authorization = "Bearer " + process.env.INQUIRY_WEBHOOK_SECRET;
  }
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(inquiry),
  });
  if (!response.ok) {
    throw new Error("Webhook delivery failed");
  }
}

async function sendResendEmail(inquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_NOTIFY_EMAIL;
  const from = process.env.INQUIRY_FROM_EMAIL;
  if (!apiKey || !to || !from) return false;

  const lines = Object.entries(inquiry)
    .filter(([, value]) => value)
    .map(([key, value]) => key + ": " + value)
    .join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: inquiry.email || undefined,
      subject: "New " + inquiry.intent + " inquiry from " + inquiry.name,
      text: lines,
    }),
  });
  if (!response.ok) {
    throw new Error("Email delivery failed");
  }
  return true;
}

async function deliverInquiry(inquiry) {
  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  const wantsEmail = Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_NOTIFY_EMAIL);
  const allowLocalAccept =
    process.env.INQUIRY_DEV_ACCEPT === "1" || process.env.VERCEL !== "1";

  const delivered = { webhook: false, email: false, local: false };

  if (webhook) {
    await postWebhook(webhook, inquiry);
    delivered.webhook = true;
  }
  if (wantsEmail) {
    delivered.email = await sendResendEmail(inquiry);
  }
  if (!delivered.webhook && !delivered.email) {
    if (allowLocalAccept) {
      console.log("[inquiry]", JSON.stringify(inquiry));
      delivered.local = true;
    } else {
      const error = new Error("Inquiry routing is not configured");
      error.status = 503;
      throw error;
    }
  }
  return delivered;
}

async function handleInquiryRequest(method, body) {
  if (method !== "POST") {
    return { status: 405, payload: { ok: false, error: "Method not allowed" } };
  }
  const result = validateInquiry(body);
  if (!result.ok) {
    return { status: result.status, payload: { ok: false, error: result.error } };
  }
  try {
    const delivered = await deliverInquiry(result.inquiry);
    return {
      status: 200,
      payload: {
        ok: true,
        message: "Thanks. We've got your request.",
        delivered,
      },
    };
  } catch (err) {
    const status = err.status || 502;
    return {
      status,
      payload: {
        ok: false,
        error:
          "We couldn't send this automatically. Email thebasementstudio401@gmail.com or call (401) 200-8012.",
      },
    };
  }
}

module.exports = {
  INTENTS,
  validateInquiry,
  deliverInquiry,
  handleInquiryRequest,
};
