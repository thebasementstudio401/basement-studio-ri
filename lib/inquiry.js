const INTENTS = {
  business: {
    funnel: "direct_paid",
    segment: "business",
    vertical: "business",
    division: "CC/DG",
    pipeline_tag: "DIRECT_PAID_BUSINESS",
    owner: "Hunter",
    required: ["need"],
  },
  creator: {
    funnel: "creator",
    segment: "creator",
    vertical: "creator",
    division: "CP",
    pipeline_tag: "CREATOR_PARTNERSHIP",
    owner: "Echo / Hunter (Creator track)",
    required: ["focus"],
  },
  individual: {
    funnel: "direct_paid",
    segment: "individual",
    vertical: "individual",
    division: "LS",
    pipeline_tag: "INDIVIDUAL_PORTRAIT",
    owner: "Atlas + Hunter",
    required: ["session_type"],
  },
  event: {
    funnel: "direct_paid",
    segment: "emod",
    vertical: "event",
    division: "EMOD",
    pipeline_tag: "EMOD_EVENT",
    owner: "Hunter + Atlas",
    required: ["date_city", "services_needed"],
  },
};

const ALLOWED_NEEDS = [
  "Consistent monthly photo & video",
  "Launch / expansion campaign",
  "Brand & team visuals",
  "Not sure yet — let's talk",
];

const ALLOWED_TIMELINES = ["This month", "Next 1–3 months", "Planning ahead"];

const ALLOWED_FOCUS = [
  "Studio rental / session",
  "Brand & content collaboration",
  "Podcast / video production",
];

const ALLOWED_SESSION_TYPES = [
  "Personal / milestone portraits",
  "Family / couple",
  "Headshots / personal brand",
  "Something else",
];

const ALLOWED_TIMEFRAMES = ["Next few weeks", "Next 1–2 months", "Just exploring"];

const ALLOWED_EVENT_TYPES = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Graduation",
  "Sports",
  "Private Event",
  "Community",
  "Other",
];

const ALLOWED_EVENT_SERVICES = [
  "Instant QR Photo Gallery",
  "Event Recap Video",
  "Both",
];

const ALLOWED_ATTENDANCE = ["Under 150", "150–500", "500+"];

const URGENCY = ["asap", "urgent", "this week", "this weekend", "tomorrow", "today", "rush", "last minute"];

const rateBuckets = new Map();

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 500);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone(value) {
  if (!value) return true;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function confirmationId() {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 4; i += 1) tail += chars[Math.floor(Math.random() * chars.length)];
  return "TBS-" + yy + mm + dd + "-" + tail;
}

function etStamp(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function firstName(name) {
  return clean(name, 120).split(" ")[0] || "there";
}

function nextSteps(intent) {
  if (intent === "business") {
    return "We'll look at your goals and follow up with next steps, and a quick call if it helps, so we can recommend the right content or digital plan for your business.";
  }
  if (intent === "creator") {
    return "We'll check out your platform and reply with ideas for your shoot, content, or collaboration.";
  }
  if (intent === "individual") {
    return "We'll reply with availability for your session and answer any questions about location, timing, or what to wear.";
  }
  return "We'll confirm your date and share EMOD options, including Instant Gallery with QR access for your guests.";
}

function successPayload(record, fake) {
  return {
    ok: true,
    confirmation_id: record.confirmation_id,
    vertical: record.vertical,
    message: "Thanks, " + firstName(record.name) + ". We've got your request!",
    next_steps: nextSteps(record.intent),
    sla: "We'll reply by email.",
    fake: Boolean(fake),
  };
}

function rateLimited(ip) {
  const key = ip || "unknown";
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const hits = (rateBuckets.get(key) || []).filter((stamp) => now - stamp < windowMs);
  if (hits.length >= 5) {
    rateBuckets.set(key, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  return false;
}

function priorityFor(inquiry) {
  const reasons = [];
  const blob = [inquiry.goal_timeline, inquiry.brief_timeline, inquiry.notes, inquiry.need, inquiry.date_city]
    .join(" ")
    .toLowerCase();
  if (inquiry.intent === "business" && inquiry.need === "Consistent monthly photo & video") {
    reasons.push("recurring_content");
  }
  if (inquiry.intent === "business" && /launch|deadline/.test(blob)) {
    reasons.push("launch_or_deadline");
  }
  if (URGENCY.some((word) => blob.includes(word))) reasons.push("urgency_language");
  const dateValue = inquiry.event_date || "";
  if (inquiry.intent === "event" && dateValue) {
    const eventTime = Date.parse(dateValue);
    if (!Number.isNaN(eventTime)) {
      const days = (eventTime - Date.now()) / 86400000;
      if (days >= 0 && days <= 30) reasons.push("event_within_30_days");
      if (
        days >= 0 &&
        days <= 60 &&
        (inquiry.services_needed === "Instant QR Photo Gallery" || inquiry.services_needed === "Both")
      ) {
        reasons.push("gallery_within_60_days");
      }
    }
  }
  return { priority: reasons.length ? "high" : "standard", priority_reasons: reasons };
}

function validateInquiry(raw) {
  const body = raw && typeof raw === "object" ? raw : {};
  if (clean(body.fax_number, 80)) {
    return { ok: true, silent: true, inquiry: { name: clean(body.name, 120) || "there", intent: "business", vertical: "business" } };
  }

  const started = Number(body.form_started_at);
  if (started && Date.now() - started < 2500) {
    return { ok: true, silent: true, inquiry: { name: clean(body.name, 120) || "there", intent: "business", vertical: "business" } };
  }

  let intent = clean(body.intent, 40);
  if (intent === "events") intent = "event";
  if (intent === "studio") intent = "individual";
  const spec = INTENTS[intent];
  if (!spec) {
    return { ok: false, status: 400, error: "Please choose what you need help with." };
  }

  const inquiry = {
    intent,
    funnel: spec.funnel,
    segment: spec.segment,
    vertical: spec.vertical,
    division: spec.division,
    pipeline_tag: spec.pipeline_tag,
    owner: spec.owner,
    honeybook_stage: "New Inquiry",
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    business_industry: clean(body.business_industry, 160),
    need: clean(body.need, 80),
    target_timeline: clean(body.target_timeline, 40),
    goal_timeline: clean(body.goal_timeline, 800),
    platform_handle: clean(body.platform_handle, 160),
    focus: clean(body.focus, 80),
    brief_timeline: clean(body.brief_timeline, 800),
    session_type: clean(body.session_type, 80),
    preferred_timing: clean(body.preferred_timing, 120),
    notes: clean(body.notes, 800),
    event_type: clean(body.event_type, 80),
    organization: clean(body.organization, 160),
    date_city: clean(body.date_city, 160),
    event_date: clean(body.event_date, 40),
    attendance: clean(body.attendance, 40),
    services_needed: clean(body.services_needed, 80),
    source_page: clean(body.source_page, 300),
    utm_source: clean(body.utm_source, 120),
    utm_medium: clean(body.utm_medium, 120),
    utm_campaign: clean(body.utm_campaign, 120),
  };

  if (!inquiry.name) return { ok: false, status: 400, error: "Please add your name." };
  if (!inquiry.email) return { ok: false, status: 400, error: "Please add your email so we can reply." };
  if (!isEmail(inquiry.email)) return { ok: false, status: 400, error: "Please enter a valid email address." };
  if (!isPhone(inquiry.phone)) return { ok: false, status: 400, error: "Please enter a valid phone number." };

  for (const field of spec.required) {
    if (!inquiry[field]) {
      return { ok: false, status: 400, error: "Please complete the required fields." };
    }
  }

  if (intent === "business" && !ALLOWED_NEEDS.includes(inquiry.need)) {
    return { ok: false, status: 400, error: "Please choose what you are looking to grow." };
  }
  if (inquiry.target_timeline && !ALLOWED_TIMELINES.includes(inquiry.target_timeline)) {
    return { ok: false, status: 400, error: "Please choose a timeline." };
  }
  if (intent === "creator" && !ALLOWED_FOCUS.includes(inquiry.focus)) {
    return { ok: false, status: 400, error: "Please choose what you want to create." };
  }
  if (intent === "individual" && !ALLOWED_SESSION_TYPES.includes(inquiry.session_type)) {
    return { ok: false, status: 400, error: "Please choose a session type." };
  }
  if (inquiry.preferred_timing && intent === "individual" && !ALLOWED_TIMEFRAMES.includes(inquiry.preferred_timing)) {
    return { ok: false, status: 400, error: "Please choose a timeframe." };
  }
  if (intent === "event" && inquiry.event_type && !ALLOWED_EVENT_TYPES.includes(inquiry.event_type)) {
    return { ok: false, status: 400, error: "Please choose an event type." };
  }
  if (intent === "event" && !ALLOWED_EVENT_SERVICES.includes(inquiry.services_needed)) {
    return { ok: false, status: 400, error: "Please choose the coverage you want." };
  }
  if (inquiry.attendance && !ALLOWED_ATTENDANCE.includes(inquiry.attendance)) {
    return { ok: false, status: 400, error: "Please choose an attendance range." };
  }

  const priority = priorityFor(inquiry);
  const now = new Date();
  inquiry.confirmation_id = confirmationId();
  inquiry.received_at = now.toISOString();
  inquiry.received_at_et = etStamp(now);
  inquiry.priority = priority.priority;
  inquiry.priority_reasons = priority.priority_reasons;
  return { ok: true, inquiry };
}

function alertSubject(inquiry, backup) {
  const prefix = backup ? "[BACKUP – add to Sheet]" : "[TBS Lead]";
  const high = inquiry.priority === "high" ? "[HIGH]" : "";
  if (inquiry.intent === "event") {
    return [prefix, high, "[EVENT]", inquiry.name, "—", inquiry.event_type || inquiry.services_needed, "·", inquiry.date_city]
      .filter(Boolean)
      .join(" ");
  }
  if (inquiry.intent === "business") {
    return [prefix, high, "[BUSINESS]", inquiry.name, "—", inquiry.need].filter(Boolean).join(" ");
  }
  if (inquiry.intent === "creator") {
    return [prefix, high, "[CREATOR]", inquiry.name, "—", inquiry.focus].filter(Boolean).join(" ");
  }
  return [prefix, high, "[INDIVIDUAL]", inquiry.name, "—", inquiry.session_type].filter(Boolean).join(" ");
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function postWebhook(url, inquiry) {
  const payload = { ...inquiry };
  if (process.env.INQUIRY_WEBHOOK_SECRET) payload.secret = process.env.INQUIRY_WEBHOOK_SECRET;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    redirect: "follow",
    signal: AbortSignal.timeout(6000),
  });
  const text = await response.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch (err) {
    data = {};
  }
  if (!response.ok || data.ok !== true) {
    throw new Error("Webhook delivery failed");
  }
}

async function sendResendEmail(inquiry, backup) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_NOTIFY_EMAIL;
  if (!apiKey || !to) return false;
  const from = process.env.INQUIRY_FROM_EMAIL || "The Basement Studio <onboarding@resend.dev>";
  const lines = Object.entries(inquiry)
    .filter(([key, value]) => value && key !== "secret" && key !== "priority_reasons")
    .map(([key, value]) => key + ": " + value);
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
      subject: alertSubject(inquiry, backup),
      text: lines.join("\n"),
      html: "<pre>" + escapeHtml(lines.join("\n")) + "</pre>",
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("Email delivery failed");
  return true;
}

async function deliverInquiry(inquiry) {
  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  const wantsEmail = Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_NOTIFY_EMAIL);
  const allowLocalAccept = process.env.INQUIRY_DEV_ACCEPT === "1" || process.env.VERCEL !== "1";
  const delivered = { webhook: false, email: false, local: false };

  if (webhook) {
    try {
      await postWebhook(webhook, inquiry);
      delivered.webhook = true;
    } catch (err) {
      delivered.webhook = false;
    }
  }

  if (!delivered.webhook && wantsEmail) {
    try {
      delivered.email = await sendResendEmail(inquiry, Boolean(webhook));
    } catch (err) {
      delivered.email = false;
    }
  }

  if (!delivered.webhook && !delivered.email) {
    if (allowLocalAccept) {
      delivered.local = true;
      console.log(
        JSON.stringify({
          confirmation_id: inquiry.confirmation_id,
          vertical: inquiry.vertical,
          pipeline_tag: inquiry.pipeline_tag,
          priority: inquiry.priority,
          delivery: delivered,
        })
      );
    } else {
      const error = new Error("Inquiry routing is not configured");
      error.status = 503;
      throw error;
    }
  } else {
    console.log(
      JSON.stringify({
        confirmation_id: inquiry.confirmation_id,
        vertical: inquiry.vertical,
        pipeline_tag: inquiry.pipeline_tag,
        priority: inquiry.priority,
        delivery: delivered,
      })
    );
  }
  return delivered;
}

async function handleInquiryRequest(method, body, meta) {
  if (method !== "POST") {
    return { status: 405, payload: { ok: false, error: "Method not allowed" } };
  }
  if (meta && meta.tooLarge) {
    return { status: 400, payload: { ok: false, error: "Please shorten the form and try again." } };
  }
  const honeypot = body && typeof body === "object" ? clean(body.fax_number, 80) : "";
  const started = body && typeof body === "object" ? Number(body.form_started_at) : 0;
  if (honeypot || (started && Date.now() - started < 2500)) {
    const fake = {
      name: clean(body && body.name, 120) || "there",
      intent: "business",
      vertical: "business",
      confirmation_id: confirmationId(),
    };
    return { status: 200, payload: successPayload(fake, true) };
  }
  if (rateLimited(meta && meta.ip)) {
    return {
      status: 429,
      payload: {
        ok: false,
        error: "Too many requests. Please wait a few minutes, or email thebasementstudio401@gmail.com or call 401-200-8012.",
      },
    };
  }

  const result = validateInquiry(body);
  if (!result.ok) {
    return { status: result.status, payload: { ok: false, error: result.error } };
  }
  if (result.silent) {
    const fake = {
      ...result.inquiry,
      confirmation_id: confirmationId(),
      vertical: result.inquiry.vertical || "business",
      intent: result.inquiry.intent || "business",
    };
    return { status: 200, payload: successPayload(fake, true) };
  }

  try {
    await deliverInquiry(result.inquiry);
    return { status: 200, payload: successPayload(result.inquiry, false) };
  } catch (err) {
    return {
      status: err.status || 502,
      payload: {
        ok: false,
        error:
          "We couldn't send this automatically. Please email thebasementstudio401@gmail.com or call 401-200-8012 and we'll take care of you.",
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
