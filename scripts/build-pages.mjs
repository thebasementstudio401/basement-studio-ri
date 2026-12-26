import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const LOGO = `<svg viewBox="0 0 280 72" role="img" aria-label="The Basement Studio">
  <rect x="4" y="4" width="64" height="64" rx="12" fill="#1b1b1b"/>
  <path d="M10 24V10h14" fill="none" stroke="#ffd42c" stroke-width="3"/>
  <path d="M48 10h14v14" fill="none" stroke="#ffd42c" stroke-width="3"/>
  <path d="M10 48v14h14" fill="none" stroke="#ffd42c" stroke-width="3"/>
  <path d="M48 62h14V48" fill="none" stroke="#ffd42c" stroke-width="3"/>
  <polygon points="28,46 36,24 44,46" fill="#ffd42c"/>
  <text x="80" y="28" fill="#f7f6f2" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2.4">THE</text>
  <text x="80" y="48" fill="#f7f6f2" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="800">B</text>
  <polygon points="96,49 104,29 112,49" fill="#ffd42c"/>
  <text x="114" y="48" fill="#f7f6f2" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="800">SEMENT</text>
  <text x="80" y="64" fill="#ffd42c" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="3.4">STUDIO</text>
</svg>`;

const VIEWFINDER = `<div class="viewfinder" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;

const NAV = [
  ["/businesses", "Businesses"],
  ["/creators", "Creators"],
  ["/individuals", "Individuals"],
  ["/events", "Events"],
  ["/about", "About"],
  ["/careers", "Careers"],
];

const ICONS = {
  business: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V9l8-5 8 5v11" stroke="currentColor" stroke-width="1.7"/><path d="M9 20v-6h6v6" stroke="currentColor" stroke-width="1.7"/></svg>`,
  creator: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.7"/><path d="M4 12a8 8 0 0 1 16 0 8 8 0 0 1-16 0Z" stroke="currentColor" stroke-width="1.7"/><path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20" stroke="currentColor" stroke-width="1.7"/></svg>`,
  people: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="2.4" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="10" r="2" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 18.5c.6-2.6 2.5-4 4.5-4s3.9 1.4 4.5 4" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 18.5c.4-1.8 1.7-3 3.3-3 1.5 0 2.7 1 3.2 2.6" stroke="currentColor" stroke-width="1.7"/></svg>`,
  event: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M8 4v4M16 4v4M4 10h16" stroke="currentColor" stroke-width="1.7"/></svg>`,
};

function header(current) {
  const links = NAV.map(([href, label]) => {
    const currentAttr = href === current ? ' aria-current="page"' : "";
    return `<a href="${href}"${currentAttr}>${label}</a>`;
  }).join("\n      ");
  const drawer = NAV.map(([href, label]) => {
    const currentAttr = href === current ? ' aria-current="page"' : "";
    return `<a href="${href}"${currentAttr}>${label}</a>`;
  }).join("\n    ");
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="/">${LOGO}</a>
    <nav class="nav-links" aria-label="Primary">
      ${links}
    </nav>
    <div class="header-cta">
      <a class="btn btn-primary" href="/inquire">Start a project</a>
      <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navDrawer" aria-label="Open menu"><span></span></button>
    </div>
  </div>
</header>
<div class="nav-drawer" id="navDrawer" aria-label="Mobile">
    ${drawer}
    <a class="btn btn-primary" href="/inquire">Start a project</a>
</div>`;
}

const FOOTER = `<div class="hello-band"><div class="wrap">Have a question first? Email or call us. A real person will get back to you.</div></div>
<footer class="site-footer">
  <div class="wrap foot-grid">
    <div>
      <a class="brand" href="/">${LOGO}</a>
      <p class="foot-kicker">Rhode Island &amp; Southern New England</p>
      <p>The Basement Studio · Creative media and digital growth for businesses, creators and everyday people.</p>
    </div>
    <div>
      <a href="/businesses">Businesses</a>
      <a href="/creators">Creators</a>
      <a href="/individuals">Individuals</a>
      <a href="/events">Events</a>
      <a href="/about">About</a>
      <a href="/careers">Careers</a>
      <a href="/inquire">Start a project</a>
    </div>
    <div>
      <a href="mailto:thebasementstudio401@gmail.com">thebasementstudio401@gmail.com</a>
      <a href="tel:+14012008012">401-200-8012</a>
      <a href="https://www.instagram.com/thebasementstudio401/" target="_blank" rel="noopener">@thebasementstudio401</a>
    </div>
  </div>
  <div class="wrap foot-bottom">© <span data-year>2026</span> The Basement Studio LLC</div>
</footer>`;

function page({ title, description, canonical, current, body, extraScripts = "", sticky = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#101010">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://thebasementstudio401.com/assets/logo-dark-bg.png">
<link rel="icon" type="image/svg+xml" href="/assets/logo.svg">
<link rel="apple-touch-icon" href="/assets/logo-dark-bg.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"ProfessionalService","name":"The Basement Studio","url":"https://thebasementstudio401.com","email":"thebasementstudio401@gmail.com","telephone":"+14012008012","areaServed":["Rhode Island","Southern New England"],"sameAs":["https://www.instagram.com/thebasementstudio401/"]}
</script>
</head>
<body${sticky ? ' class="has-sticky"' : ""}>
${header(current)}
<main id="main">
${body}
</main>
${sticky}
${FOOTER}
<script src="/assets/js/site.js"></script>
${extraScripts}
</body>
</html>
`;
}

function hiddenFields(intent, pipeline) {
  return `<input type="hidden" name="intent" value="${intent}">
        <input type="hidden" name="pipeline_tag" value="${pipeline}">
        <input type="hidden" name="form_started_at" value="">
        <input type="hidden" name="source_page" data-source-page>
        <input type="hidden" name="utm_source" data-utm="utm_source">
        <input type="hidden" name="utm_medium" data-utm="utm_medium">
        <input type="hidden" name="utm_campaign" data-utm="utm_campaign">
        <div class="hp" aria-hidden="true"><label>Fax<input type="text" name="fax_number" tabindex="-1" autocomplete="off"></label></div>`;
}

function field(id, label, control) {
  return `<div class="field"><label for="${id}">${label}</label>${control}</div>`;
}

function successBox() {
  return `<div class="form-success" hidden tabindex="-1">
          <h3>Thanks, <span data-confirm-name></span>. We've got your request!</h3>
          <p>Your confirmation number is <strong data-confirm-id></strong>. We'll reply by email.</p>
          <p data-confirm-next></p>
        </div>`;
}

function formChrome(submitLabel) {
  return `<p class="form-help">Required fields are marked *. No account needed. We'll reply by email.</p>
        <button class="btn btn-dark btn-block" type="submit">${submitLabel}</button>
        <p class="form-help">Prefer to talk? Email <a href="mailto:thebasementstudio401@gmail.com">thebasementstudio401@gmail.com</a> or call <a href="tel:+14012008012">401-200-8012</a>.</p>
        <p class="form-status" hidden></p>`;
}

const businessForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("business", "DIRECT_PAID_BUSINESS")}
        ${field("biz-name", "Your name*", `<input id="biz-name" name="name" type="text" autocomplete="name" required>`)}
        ${field("biz-business", "Business name", `<input id="biz-business" name="business_industry" type="text" autocomplete="organization">`)}
        ${field("biz-email", "Email*", `<input id="biz-email" name="email" type="email" autocomplete="email" inputmode="email" required>`)}
        ${field("biz-phone", "Phone (optional)", `<input id="biz-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel">`)}
        ${field("biz-need", "What are you looking to grow right now?*", `<select id="biz-need" name="need" required>
            <option value="">Select one</option>
            <option>Consistent monthly photo &amp; video</option>
            <option>Launch / expansion campaign</option>
            <option>Brand &amp; team visuals</option>
            <option>Not sure yet — let's talk</option>
          </select>`)}
        ${field("biz-timeline", "Target timeline (optional)", `<select id="biz-timeline" name="target_timeline">
            <option value="">Select one</option>
            <option>This month</option>
            <option>Next 1–3 months</option>
            <option>Planning ahead</option>
          </select>`)}
        ${field("biz-goal", "Quick note or website/Instagram link (optional)", `<textarea id="biz-goal" name="goal_timeline"></textarea>`)}
        ${formChrome("Start a Business Conversation")}
      </form>
      ${successBox()}`;

const creatorForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("creator", "CREATOR_PARTNERSHIP")}
        ${field("cr-name", "Your name*", `<input id="cr-name" name="name" type="text" autocomplete="name" required>`)}
        ${field("cr-email", "Email*", `<input id="cr-email" name="email" type="email" autocomplete="email" inputmode="email" required>`)}
        ${field("cr-handle", "Primary platform and handle / link (optional)", `<input id="cr-handle" name="platform_handle" type="text">`)}
        ${field("cr-focus", "What are you looking to create or collaborate on?*", `<select id="cr-focus" name="focus" required>
            <option value="">Select one</option>
            <option>Studio rental / session</option>
            <option>Brand &amp; content collaboration</option>
            <option>Podcast / video production</option>
          </select>`)}
        ${field("cr-brief", "One-line note (optional)", `<textarea id="cr-brief" name="brief_timeline"></textarea>`)}
        ${formChrome("Send creator inquiry")}
      </form>
      ${successBox()}`;

const individualForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("individual", "INDIVIDUAL_PORTRAIT")}
        ${field("in-name", "Your name*", `<input id="in-name" name="name" type="text" autocomplete="name" required>`)}
        ${field("in-email", "Email*", `<input id="in-email" name="email" type="email" autocomplete="email" inputmode="email" required>`)}
        ${field("in-phone", "Phone (optional)", `<input id="in-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel">`)}
        ${field("in-session", "What kind of session are you dreaming up?*", `<select id="in-session" name="session_type" required>
            <option value="">Select one</option>
            <option>Personal / milestone portraits</option>
            <option>Family / couple</option>
            <option>Headshots / personal brand</option>
            <option>Something else</option>
          </select>`)}
        ${field("in-timing", "Preferred timeframe (optional)", `<select id="in-timing" name="preferred_timing">
            <option value="">Select one</option>
            <option>Next few weeks</option>
            <option>Next 1–2 months</option>
            <option>Just exploring</option>
          </select>`)}
        ${formChrome("Send session inquiry")}
      </form>
      ${successBox()}`;

const eventForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("event", "EMOD_EVENT")}
        ${field("ev-name", "Your name*", `<input id="ev-name" name="name" type="text" autocomplete="name" required>`)}
        ${field("ev-org", "Organization (optional)", `<input id="ev-org" name="organization" type="text" autocomplete="organization">`)}
        ${field("ev-email", "Email*", `<input id="ev-email" name="email" type="email" autocomplete="email" inputmode="email" required>`)}
        ${field("ev-phone", "Phone (optional)", `<input id="ev-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel">`)}
        ${field("ev-date", "Event date (optional)", `<input id="ev-date" name="event_date" type="date">`)}
        ${field("ev-city", "Event date and city/venue*", `<input id="ev-city" name="date_city" type="text" required>`)}
        ${field("ev-attendance", "Estimated attendance (optional)", `<select id="ev-attendance" name="attendance">
            <option value="">Select one</option>
            <option>Under 150</option>
            <option>150–500</option>
            <option>500+</option>
          </select>`)}
        ${field("ev-services", "Coverage interest*", `<select id="ev-services" name="services_needed" required>
            <option value="">Select one</option>
            <option>Instant QR Photo Gallery</option>
            <option>Event Recap Video</option>
            <option>Both</option>
          </select>`)}
        ${field("ev-notes", "Anything else we should know? (optional)", `<textarea id="ev-notes" name="notes"></textarea>`)}
        ${formChrome("Check Event Availability")}
      </form>
      ${successBox()}`;

function inquiryBand(title, intro, form) {
  return `<section class="section inquiry" id="inquire">
  <div class="wrap inquiry-grid">
    <div class="reveal">
      <p class="eyebrow">Start a project</p>
      <h2>${title}</h2>
      <p class="lede">${intro}</p>
    </div>
    <div class="form-panel reveal">${form}</div>
  </div>
</section>`;
}

function sticky(label) {
  return `<div class="sticky-cta"><a class="btn btn-primary btn-block" href="#inquire">${label}</a></div>`;
}

function audienceCard(index, href, icon, title, copy) {
  return `<a class="audience-card reveal" href="${href}">
        <div class="audience-top"><span class="audience-index">${index}</span><span class="audience-mark">${icon}</span></div>
        <h3>${title}</h3>
        <p>${copy}</p>
        <span class="explore">Explore →</span>
      </a>`;
}

const pages = {
  "index.html": page({
    title: "The Basement Studio | Creative content. Intentional strategy. Real growth.",
    description: "Photography, film and digital strategy for local businesses, creators and everyday people across Rhode Island and Southern New England.",
    canonical: "https://thebasementstudio401.com/",
    current: "/",
    body: `<section class="hero">
  <div class="hero-media">
    <img src="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_043319_9261e982-cc56-4cbb-94d9-f6a4f999a2f6.png" alt="">
    <video autoplay muted loop playsinline preload="metadata" id="heroVideo" poster="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_043319_9261e982-cc56-4cbb-94d9-f6a4f999a2f6.png">
      <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_050553_515ef4df-f070-42eb-8f61-f0f2fc5026bb.mp4" type="video/mp4">
    </video>
    <div class="hero-scrim"></div>
  </div>
  ${VIEWFINDER}
  <div class="wrap hero-copy">
    <p class="eyebrow">Creative studio · Rhode Island &amp; Southern New England</p>
    <h1>Creative content.<br>Intentional strategy.<br><span>Real growth.</span></h1>
    <p class="lede">Photography, film and digital projects for businesses, creators and everyday people with something worth sharing.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="/inquire">Start a project</a>
      <a class="text-link" href="#start-here">Or pick your path below</a>
    </div>
  </div>
</section>

<section class="section paper" id="start-here">
  <div class="wrap">
    <p class="eyebrow">Start here</p>
    <h2>Who are we helping today?</h2>
    <p class="lede">Pick the path that sounds like you. Each one has its own short form, and no account is needed.</p>
    <div class="audience-grid">
      ${audienceCard("01", "/businesses", ICONS.business, "Businesses &amp; Brands", "Look as good online as you are in person, with photo, film and digital work built around local customers.")}
      ${audienceCard("02", "/creators", ICONS.creator, "Creators &amp; Personal Brands", "Find a look that feels like you, then make photos and short videos you're proud to share.")}
      ${audienceCard("03", "/individuals", ICONS.people, "Everyday People &amp; Families", "Portraits, family sessions and milestones, guided so the photos feel like you.")}
      ${audienceCard("04", "/events", ICONS.event, "Events &amp; Organizations", "Event photos guests can open while it's happening, plus recap films from EMOD.")}
    </div>
    <p class="note"><a class="text-link" href="/inquire">Not sure where you fit? Tell us what you're planning →</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <p class="eyebrow">What we do</p>
    <h2>Photos, films and digital help that feel like you.</h2>
    <div class="card-grid">
      <a class="card reveal" href="/businesses"><h3>Commercial Content &amp; Digital Growth</h3><p>Brand photography, content days and ongoing content, plus websites, social and ads that help local customers find you.</p><span class="explore">Explore →</span></a>
      <a class="card reveal" href="/individuals"><h3>Lifestyle &amp; Studio Sessions</h3><p>Portraits, mini shoots, seasonal sessions, headshots and milestones for individuals, couples and families.</p><span class="explore">Explore →</span></a>
      <a class="card reveal" href="/events"><h3>EMOD Event Media</h3><p>Event photography, recap films and Instant Galleries your guests can open during the event.</p><span class="explore">Explore →</span></a>
    </div>
  </div>
</section>

<section class="section warm">
  <div class="wrap reveal">
    <p class="eyebrow">EMOD · Event Media On Demand</p>
    <h2>Event photos. During the event.</h2>
    <p class="lede">Give guests a gallery they can open as selected photos are uploaded. Explore Instant Galleries, event photography and recap films from EMOD, powered by The Basement Studio.</p>
    <div class="hero-actions"><a class="btn btn-outline" href="/events">Explore Instant Galleries</a></div>
  </div>
</section>

<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">The Studio</p>
    <h2>From the first idea to the final cut.</h2>
    <p class="lede">Based in Providence, Rhode Island, we're a local creative studio that listens first. Tell us what you're picturing, even if it's just a rough idea, and we'll help shape it with you. For projects outside Rhode Island, share the city and dates so we can check travel and availability.</p>
    <div class="steps">
      <div class="step reveal"><h3>Plan</h3><p>We talk through who it's for, your timeline and what you need, together.</p></div>
      <div class="step reveal"><h3>Produce</h3><p>We create and edit the photos, films or digital pieces your project needs.</p></div>
      <div class="step reveal"><h3>Deliver</h3><p>You get everything ready for the places your audience will see it.</p></div>
    </div>
    <p class="note"><a class="text-link" href="/about">Meet The Basement Studio</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap reveal">
    <h2>Ready when you are.</h2>
    <p class="lede">Tell us a little about what you have in mind. We'll take it from there.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="/inquire">Start a project</a></div>
  </div>
</section>`,
  }),

  "businesses/index.html": page({
    title: "For Businesses | The Basement Studio",
    description: "Commercial photo, video and digital content for Rhode Island and Southern New England businesses.",
    canonical: "https://thebasementstudio401.com/businesses",
    current: "/businesses",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    sticky: sticky("Start a Business Conversation"),
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">For businesses · Rhode Island &amp; Southern New England</p>
    <h1>Turn what makes your business worth choosing into visuals that bring local customers through the door.</h1>
    <p class="lede">We partner with Rhode Island and Southern New England businesses to create commercial photo, video, and ongoing digital content that builds trust, fills calendars, and keeps your brand top of mind, without pulling you away from running your business.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a Business Conversation</a></div>
  </div>
</section>
<section class="section paper" id="industries">
  <div class="wrap">
    <p class="eyebrow">Industries</p>
    <h2>Built around the work you do.</h2>
    <div class="chip-row">
      <span class="chip">Landscaping</span><span class="chip">Plumbing</span><span class="chip">HVAC</span><span class="chip">Construction</span><span class="chip">Cleaning</span>
      <span class="chip">Restaurants</span><span class="chip">Fitness</span><span class="chip">Beauty</span><span class="chip">Automotive</span><span class="chip">Real Estate</span>
    </div>
    <p class="note">Don't see your industry? That's okay. Tell us what you do.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">How we help</p>
    <h2>Content that works as hard as you do.</h2>
    <div class="card-grid">
      <article class="card reveal"><h3>Commercial Content Creation</h3><p>Give prospective customers a clear feel for your team, space, and craft before they ever walk in.</p></article>
      <article class="card reveal"><h3>Digital Growth Services</h3><p>Stay consistently visible across Rhode Island and Southern New England so local buyers think of you first.</p></article>
      <article class="card reveal"><h3>Lifestyle &amp; Studio</h3><p>Elevate your brand presence with polished studio portraits, product visuals, and team imagery.</p></article>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <h2>Build a library you'll actually use.</h2>
    <div class="service-list">
      <article class="service-item reveal"><span class="service-index">01</span><div><h3>Brand photography</h3><p class="lede">Photos of your people, space, products and finished work, made so customers can see the business before they visit.</p></div></article>
      <article class="service-item reveal"><span class="service-index">02</span><div><h3>Content days</h3><p class="lede">A planned shoot day that captures a set of photos and video you can use across your site, social channels and campaigns.</p></div></article>
      <article class="service-item reveal"><span class="service-index">03</span><div><h3>Ongoing content</h3><p class="lede">Recurring photo and video support so your business stays current with work that matches what you want to be known for.</p></div></article>
    </div>
    <h3 style="margin-top:36px;">Give your content a place to work.</h3>
    <div class="service-list">
      <article class="service-item reveal"><span class="service-index">04</span><div><h3>Websites</h3><p class="lede">A clear site that shows what you do and gives people a next step.</p></div></article>
      <article class="service-item reveal"><span class="service-index">05</span><div><h3>Ads</h3><p class="lede">Promote a local offer, launch or event with one ad creative and campaign setup on one platform. We'll help define who the ad should reach and confirm the project quote. You set and pay the ad budget separately.</p></div></article>
      <article class="service-item reveal"><span class="service-index">06</span><div><h3>Social media management</h3><p class="lede">Keep your channels current with the photos and video from your content library.</p></div></article>
      <article class="service-item reveal"><span class="service-index">07</span><div><h3>Digital audits</h3><p class="lede">Review how your content, website and profiles are working together.</p></div></article>
      <article class="service-item reveal"><span class="service-index">08</span><div><h3>Lead capture</h3><p class="lede">Make it easy for interested people to reach you after they see the work.</p></div></article>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="steps">
      <div class="step reveal"><h3>Tell us about your business</h3><p>Share what you do and what you want to grow.</p></div>
      <div class="step reveal"><h3>We plan the shoot or project with you</h3><p>We'll shape the work around your timeline and audience.</p></div>
      <div class="step reveal"><h3>You get content ready to use</h3><p>Photos, films or digital pieces prepared for the places customers will see them.</p></div>
    </div>
  </div>
</section>
${inquiryBand("Tell us about your business.", "A short form. No account required. We'll reply by email.", businessForm)}`,
  }),

  "creators/index.html": page({
    title: "For Creators | The Basement Studio",
    description: "Photos, short videos and collaborations for Rhode Island creators.",
    canonical: "https://thebasementstudio401.com/creators",
    current: "/creators",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    sticky: sticky("Start a Creator Conversation"),
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">For creators · Rhode Island</p>
    <h1>Create work that feels like you.</h1>
    <p class="lede">Turn your ideas into photos and short videos you're proud to share. Come in with a direction, or work with us to find one. No pressure, just a conversation between creatives.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a Creator Conversation</a></div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">What we can create together</p>
    <h2>What are you creating?</h2>
    <div class="service-list">
      <article class="service-item reveal"><span class="service-index">01</span><div><h3>Creator branding</h3><p class="lede">Creative direction for a look that feels like you, from portraits to the way the work is presented.</p></div></article>
      <article class="service-item reveal"><span class="service-index">02</span><div><h3>Reels and short-form video</h3><p class="lede">Short videos planned and edited for the platforms you already use.</p></div></article>
      <article class="service-item reveal"><span class="service-index">03</span><div><h3>Brand partnerships</h3><p class="lede">Content made for a collaboration, with a clear brief and the deliverables the partnership needs.</p></div></article>
    </div>
    <h3 style="margin-top:36px;">Your pace, your goals</h3>
    <p class="lede">Some creators want one great shoot. Others want a regular rhythm. Tell us what you're working toward and we'll suggest an approach that fits.</p>
  </div>
</section>
<section class="section">
  <div class="wrap reveal">
    <h2>Make your next shoot count.</h2>
    <p class="lede">Share the platform, the look you want and the timing. We'll help shape a shoot around what you need to publish.</p>
  </div>
</section>
${inquiryBand("Tell us what you're creating.", "A short form just for creators. No account required. We'll reply by email.", creatorForm)}`,
  }),

  "individuals/index.html": page({
    title: "For Individuals | The Basement Studio",
    description: "Portraits, mini shoots, seasonal sessions and milestones in Rhode Island.",
    canonical: "https://thebasementstudio401.com/individuals",
    current: "/individuals",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    sticky: sticky("Plan My Session"),
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">For you, your family &amp; your milestones · Rhode Island</p>
    <h1>Good photos for your kind of moment.</h1>
    <p class="lede">Plan a portrait session around your birthday, the holidays, your family or everyday life. Choose a studio or outdoor setting, or ask about a short mini shoot. We'll help you feel comfortable every step of the way.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Plan My Session</a></div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <h2>Pick the session that fits.</h2>
    <div class="card-grid four">
      <article class="card reveal"><h3>Portraits and headshots</h3><p>Clean portraits for personal use, profiles and professional introductions.</p></article>
      <article class="card reveal"><h3>Mini shoots</h3><p>A short session when you want a few strong photos without a longer booking.</p></article>
      <article class="card reveal"><h3>Seasonal and Christmas portraits</h3><p>Holiday and seasonal portraits planned around the time of year.</p></article>
      <article class="card reveal"><h3>Lifestyle sessions</h3><p>Photos built around everyday life, movement and the places that feel like you.</p></article>
      <article class="card reveal"><h3>Studio portraits</h3><p>Controlled studio portraits with a simple, focused setup.</p></article>
      <article class="card reveal"><h3>Outdoor portraits</h3><p>Portraits made on location, using natural light and the setting you choose.</p></article>
      <article class="card reveal"><h3>Birthday portraits</h3><p>A portrait session planned around a birthday.</p></article>
      <article class="card reveal"><h3>Graduations and milestones</h3><p>Photos for graduations and other personal milestones.</p></article>
    </div>
    <p class="note">Planning party coverage instead of a portrait session? <a class="text-link" href="/events">See event media →</a></p>
  </div>
</section>
<section class="section warm">
  <div class="wrap">
    <h2>Never done a photo session before? That's completely okay.</h2>
    <p class="lede">Lots of people feel a little unsure in front of the camera. We'll talk beforehand, help with outfit ideas, and guide you with easy posing so the photos feel like you.</p>
    <div class="steps">
      <div class="step reveal"><h3>Say hello</h3><p>Tell us what the session is for and when works for you.</p></div>
      <div class="step reveal"><h3>Plan together</h3><p>We'll suggest a setting, timing and simple outfit ideas.</p></div>
      <div class="step reveal"><h3>Enjoy the session</h3><p>Relax. We'll guide you through it.</p></div>
    </div>
    <p class="note">Get your photos: We'll share how and when you'll receive your edited photos.</p>
  </div>
</section>
${inquiryBand("Tell us about the session you're dreaming up.", "A short form. No account required. We'll reply by email.", individualForm)}`,
  }),

  "events/index.html": page({
    title: "EMOD Event Media | The Basement Studio",
    description: "Event photography, Instant Galleries and recap films from EMOD, powered by The Basement Studio.",
    canonical: "https://thebasementstudio401.com/events",
    current: "/events",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    sticky: sticky("Check Event Availability"),
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">EMOD · Powered by The Basement Studio</p>
    <h1>Event media your guests can share on the spot.</h1>
    <p class="lede">From Rhode Island galas, charity exhibitions, and tournaments to corporate gatherings and grand openings, EMOD Event Media delivers on-site instant QR galleries and polished highlight reels built for attendees, sponsors, and future promotions.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#inquire">Check Event Availability</a>
      <a class="btn btn-outline" href="https://thebasementstudio401.mypixhome.com" target="_blank" rel="noopener">Find My Photos</a>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">Instant Galleries</p>
    <h2>Guests can open the gallery as photos go up.</h2>
    <div class="steps">
      <div class="step reveal"><h3>Scan the QR code</h3><p>Guests scan a QR code at the event. No app required.</p></div>
      <div class="step reveal"><h3>See photos</h3><p>They can open the gallery as selected shots are uploaded.</p></div>
      <div class="step reveal"><h3>Save and share</h3><p>Guests save and share their favorites.</p></div>
    </div>
    <p class="note">Live uploads depend on venue connectivity.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">What EMOD covers</p>
    <h2>Live events, sports and community gatherings.</h2>
    <div class="card-grid two">
      <article class="card reveal"><h3>Instant QR Galleries</h3><p>Guests, athletes, and VIPs access and share professional photos right at the event.</p></article>
      <article class="card reveal"><h3>Highlight Reels &amp; Sponsor Value</h3><p>Turn one great night into months of recap content for sponsors and future promotions.</p></article>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <h2>Coverage for the room you're hosting.</h2>
    <div class="card-grid four">
      <article class="card reveal"><h3>Event photography</h3><p>Photo coverage of the event itself.</p></article>
      <article class="card reveal"><h3>Instant Gallery</h3><p>A gallery guests can open as selected photos are uploaded.</p></article>
      <article class="card reveal"><h3>Event Recap</h3><p>A short film that captures the day.</p></article>
      <article class="card reveal"><h3>Raw clips</h3><p>Unedited footage from the event.</p></article>
    </div>
    <div class="chip-row">
      <span class="chip">Weddings</span><span class="chip">Corporate</span><span class="chip">Birthdays</span><span class="chip">Graduations</span>
      <span class="chip">Sports</span><span class="chip">Private events</span><span class="chip">Community</span>
    </div>
    <p class="note">Corporate events, private parties, proms and graduations, tournaments and sports organizations, and community gatherings.</p>
  </div>
</section>
${inquiryBand("Check your event date.", "Tell us your date and city, and we'll confirm availability. A short form. No account required.", eventForm)}`,
  }),

  "about/index.html": page({
    title: "About | The Basement Studio",
    description: "The Basement Studio is a Rhode Island creative studio led by ZDahmond \"Monie\" Dale.",
    canonical: "https://thebasementstudio401.com/about",
    current: "/about",
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">About The Basement Studio</p>
    <h1>Built in Rhode Island. Made with intention.</h1>
    <p class="lede">A local creative studio for businesses, creators and everyday people, making photography, film and digital experiences with a clear purpose across Rhode Island and Southern New England.</p>
  </div>
</section>
<section class="section paper">
  <div class="wrap split">
    <div class="reveal">
      <p class="eyebrow">Founder</p>
      <h2>ZDahmond "Monie" Dale</h2>
      <p class="lede">Photographer, filmmaker and creative strategist</p>
    </div>
    <div class="founder-card reveal">
      <p class="lede">Monie started The Basement Studio to help local businesses, creators and personal brands turn their ideas into content people can connect with. That begins with understanding who's behind the work, who it's for and what it needs to do.</p>
      <p class="lede">Today, the Studio works across brand content, portraits, events and digital projects. We're based in Rhode Island. For projects farther away, tell us the city and dates so we can review travel and availability.</p>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>How working with us feels.</h2>
    <div class="card-grid">
      <article class="card reveal"><h3>We listen first.</h3><p>Every project starts with understanding who it's for and what matters to you.</p></article>
      <article class="card reveal"><h3>Real people, real moments.</h3><p>Natural, authentic photos and films, with no over-edited looks.</p></article>
      <article class="card reveal"><h3>Easy to work with.</h3><p>Clear steps, friendly communication, and no account or long forms to get started.</p></article>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">Studio standards</p>
    <h2>Plan, produce, deliver.</h2>
    <div class="steps">
      <div class="step reveal"><h3>Plan</h3><p>We talk through who it's for, your timeline and what you need, together.</p></div>
      <div class="step reveal"><h3>Produce</h3><p>We create and edit the photos, films or digital pieces your project needs.</p></div>
      <div class="step reveal"><h3>Deliver</h3><p>You get everything ready for the places your audience will see it.</p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap reveal">
    <h2>Want to work together, or join us on a future project?</h2>
    <div class="hero-actions">
      <a class="btn btn-primary" href="/inquire">Start a project</a>
      <a class="text-link" href="/careers">See careers</a>
    </div>
  </div>
</section>`,
  }),

  "careers/index.html": page({
    title: "Careers | The Basement Studio",
    description: "Future project roles at The Basement Studio in Rhode Island.",
    canonical: "https://thebasementstudio401.com/careers",
    current: "/careers",
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">Careers · Rhode Island</p>
    <h1>Make good work. Together.</h1>
    <p class="lede">We don't have confirmed openings right now, but we're always glad to meet talented local creatives. If one of these areas fits your skills, share your portfolio and we'll keep you in mind for future projects.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="mailto:thebasementstudio401@gmail.com?subject=Portfolio">Share your portfolio</a>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">Future project roles</p>
    <h2>Where extra hands help most.</h2>
    <div class="role-grid">
      <article class="card reveal"><h3>Event Photographer / Second Shooter</h3><p>Event coverage support for photography days.</p></article>
      <article class="card reveal"><h3>Videographer / Camera Operator</h3><p>Camera work for films, recaps and content days.</p></article>
      <article class="card reveal"><h3>Photo &amp; Short-Form Video Editor</h3><p>Editing for photo sets and short-form video.</p></article>
      <article class="card reveal"><h3>Instant Gallery Assistant</h3><p>On-site help with Instant Gallery setup and guest flow.</p></article>
    </div>
    <p class="note">If the email button doesn't open, write to <a href="mailto:thebasementstudio401@gmail.com">thebasementstudio401@gmail.com</a> with the subject "Portfolio" and a link to your work.</p>
  </div>
</section>`,
  }),

  "inquire/index.html": page({
    title: "Start a project | The Basement Studio",
    description: "Choose a short form for a business, event, portrait session or creator project.",
    canonical: "https://thebasementstudio401.com/inquire",
    current: "/inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  ${VIEWFINDER}
  <div class="wrap">
    <p class="eyebrow">Start a project</p>
    <h1>What are you building?</h1>
    <p class="lede">Choose the path that fits you best. Each form is short, no account is required, and a real person will reply by email.</p>
    <div id="intentPicker">
      <div class="intent-grid">
        <a class="intent-card" href="/inquire?intent=business" data-intent="business"><strong>Business</strong><span>Brand, content or digital work for your business</span></a>
        <a class="intent-card" href="/inquire?intent=event" data-intent="event"><strong>Event / EMOD</strong><span>Event media and Instant Galleries</span></a>
        <a class="intent-card" href="/inquire?intent=individual" data-intent="individual"><strong>Individual Session</strong><span>Portraits, family and personal sessions</span></a>
        <a class="intent-card" href="/inquire?intent=creator" data-intent="creator"><strong>Creator</strong><span>Shoots, reels or creator collaborations</span></a>
      </div>
    </div>
  </div>
</section>
<section class="section inquiry" id="inquireForm">
  <div class="wrap" style="max-width:720px;">
    <div class="form-panel" data-intent-form="business">${businessForm}</div>
    <div class="form-panel" data-intent-form="event" hidden>${eventForm}</div>
    <div class="form-panel" data-intent-form="individual" hidden>${individualForm}</div>
    <div class="form-panel" data-intent-form="creator" hidden>${creatorForm}</div>
  </div>
</section>`,
  }),
};

for (const [rel, html] of Object.entries(pages)) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  console.log("wrote", rel);
}

const redirects = {
  "business/index.html": ["/businesses", "Businesses"],
  "studio/index.html": ["/individuals", "Individuals"],
  "services/index.html": ["/businesses", "Businesses"],
  "contact/index.html": ["/inquire", "Start a project"],
};

for (const [rel, [href, label]] of Object.entries(redirects)) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(
    full,
    `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0;url=${href}"><link rel="canonical" href="https://thebasementstudio401.com${href}"><title>Redirecting</title></head><body><p><a href="${href}">Continue to ${label}</a></p></body></html>\n`
  );
  console.log("wrote", rel);
}
