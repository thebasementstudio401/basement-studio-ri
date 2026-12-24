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

const NAV = [
  ["/businesses", "Businesses"],
  ["/creators", "Creators"],
  ["/individuals", "Individuals"],
  ["/events", "Events"],
  ["/about", "About"],
  ["/careers", "Careers"],
];

function header(current, ctaHref) {
  const links = NAV.map(([href, label]) => {
    const currentAttr = href === current ? ' aria-current="page"' : "";
    return `<a href="${href}"${currentAttr}>${label}</a>`;
  }).join("\n      ");
  const drawer = NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join("\n    ");
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="/">${LOGO}</a>
    <nav class="nav-links" aria-label="Primary">
      ${links}
    </nav>
    <div class="header-cta">
      <a class="btn btn-primary" href="${ctaHref}">Start a project</a>
      <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navDrawer" aria-label="Open menu"><span></span></button>
    </div>
  </div>
</header>
<div class="nav-drawer" id="navDrawer">
    ${drawer}
    <a href="${ctaHref}">Start a project</a>
</div>`;
}

const FOOTER = `<footer class="site-footer">
  <div class="wrap foot-grid">
    <div>
      <a class="brand" href="/">${LOGO}</a>
      <p style="margin-top:14px;color:var(--muted);">The Basement Studio<br>Creative media and digital growth<br>Providence, Rhode Island</p>
    </div>
    <div>
      <a href="/businesses">Services</a>
      <a href="/events">EMOD Instant Galleries</a>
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

function page({ title, description, canonical, current, ctaHref, body, extraScripts = "" }) {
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
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"ProfessionalService","name":"The Basement Studio","url":"https://thebasementstudio401.com","email":"thebasementstudio401@gmail.com","telephone":"+14012008012","areaServed":["Rhode Island","Southern New England"],"sameAs":["https://www.instagram.com/thebasementstudio401/"]}
</script>
</head>
<body>
${header(current, ctaHref)}
<main id="main">
${body}
</main>
${FOOTER}
<script src="/assets/js/site.js"></script>
${extraScripts}
</body>
</html>
`;
}

function hiddenFields(intent) {
  return `<input type="hidden" name="intent" value="${intent}">
        <input type="hidden" name="source_page" data-source-page>
        <input type="hidden" name="utm_source" data-utm="utm_source">
        <input type="hidden" name="utm_campaign" data-utm="utm_campaign">
        <div class="hp" aria-hidden="true"><label>Fax<input type="text" name="fax_number" tabindex="-1" autocomplete="off"></label></div>`;
}

function successBox() {
  return `<div class="form-success" hidden tabindex="-1">
          <h3>Thanks, <span data-confirm-name></span>.</h3>
          <p>We've got your request and will follow up by email.</p>
        </div>`;
}

const businessForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("business")}
        <div><label for="biz-name">Name*</label><input id="biz-name" name="name" type="text" autocomplete="name" required></div>
        <div><label for="biz-email">Email*</label><input id="biz-email" name="email" type="email" autocomplete="email" required></div>
        <div><label for="biz-industry">Business / Industry</label><input id="biz-industry" name="business_industry" type="text" autocomplete="organization"></div>
        <div><label for="biz-need">What you need</label>
          <select id="biz-need" name="need" required>
            <option value="">Select one</option>
            <option>Brand photography</option>
            <option>Content day</option>
            <option>Ongoing content</option>
            <option>Website &amp; Digital</option>
          </select>
        </div>
        <div><label for="biz-goal">Goal or timeline</label><textarea id="biz-goal" name="goal_timeline"></textarea></div>
        <button class="btn btn-dark btn-block" type="submit">Send business inquiry</button>
        <p class="form-status" hidden></p>
      </form>
      ${successBox()}`;

const creatorForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("creator")}
        <div><label for="cr-name">Name*</label><input id="cr-name" name="name" type="text" autocomplete="name" required></div>
        <div><label for="cr-email">Email*</label><input id="cr-email" name="email" type="email" autocomplete="email" required></div>
        <div><label for="cr-handle">Platform / Handle</label><input id="cr-handle" name="platform_handle" type="text"></div>
        <div><label for="cr-focus">Focus</label>
          <select id="cr-focus" name="focus" required>
            <option value="">Select one</option>
            <option>Starter</option>
            <option>Consistency</option>
            <option>Personal Brand</option>
            <option>Brand Partnership</option>
            <option>One-Off Shoot</option>
          </select>
        </div>
        <div><label for="cr-brief">Brief or timeline</label><textarea id="cr-brief" name="brief_timeline"></textarea></div>
        <button class="btn btn-dark btn-block" type="submit">Send creator inquiry</button>
        <p class="form-status" hidden></p>
      </form>
      ${successBox()}`;

const individualForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("individual")}
        <div><label for="in-name">Name*</label><input id="in-name" name="name" type="text" autocomplete="name" required></div>
        <div><label for="in-email">Email*</label><input id="in-email" name="email" type="email" autocomplete="email" required></div>
        <div><label for="in-session">Session type</label>
          <select id="in-session" name="session_type" required>
            <option value="">Select one</option>
            <option>Portraits and headshots</option>
            <option>Mini shoots</option>
            <option>Seasonal and Christmas portraits</option>
            <option>Lifestyle sessions</option>
            <option>Studio portraits</option>
            <option>Outdoor portraits</option>
            <option>Birthday portraits</option>
            <option>Graduations and milestones</option>
          </select>
        </div>
        <div><label for="in-timing">Preferred timing</label><input id="in-timing" name="preferred_timing" type="text"></div>
        <div><label for="in-notes">What is the session for?</label><textarea id="in-notes" name="notes"></textarea></div>
        <button class="btn btn-dark btn-block" type="submit">Send session inquiry</button>
        <p class="form-status" hidden></p>
      </form>
      ${successBox()}`;

const eventForm = `<form class="inquiry-form" novalidate>
        ${hiddenFields("event")}
        <div><label for="ev-name">Name*</label><input id="ev-name" name="name" type="text" autocomplete="name" required></div>
        <div><label for="ev-email">Email*</label><input id="ev-email" name="email" type="email" autocomplete="email" required></div>
        <div><label for="ev-type">Event type</label>
          <select id="ev-type" name="event_type" required>
            <option value="">Select one</option>
            <option>Wedding</option><option>Corporate</option><option>Birthday</option>
            <option>Graduation</option><option>Sports</option><option>Private Event</option>
            <option>Community</option><option>Other</option>
          </select>
        </div>
        <div><label for="ev-date">Date &amp; city</label><input id="ev-date" name="date_city" type="text" required></div>
        <div><label for="ev-services">Services needed</label>
          <select id="ev-services" name="services_needed" required>
            <option value="">Select one</option>
            <option>Event photography</option>
            <option>Instant Gallery</option>
            <option>Event Recap</option>
            <option>Raw clips</option>
          </select>
        </div>
        <div><label for="ev-guests">Estimated guests / hours</label><input id="ev-guests" name="guests_hours" type="text"></div>
        <button class="btn btn-dark btn-block" type="submit">Send event inquiry</button>
        <p class="form-status" hidden></p>
      </form>
      ${successBox()}`;

function inquiryBand(title, form) {
  return `<section class="section inquiry" id="inquire">
  <div class="wrap inquiry-grid">
    <div>
      <p class="eyebrow">Start a project</p>
      <h2>${title}</h2>
      <p class="lede">A short form. No account required. We reply by email.</p>
    </div>
    <div>${form}</div>
  </div>
</section>`;
}

const pages = {
  "index.html": page({
    title: "The Basement Studio | Creative content. Intentional strategy. Real growth.",
    description: "Photography, film and digital strategy for people building something worth paying attention to.",
    canonical: "https://thebasementstudio401.com/",
    current: "/",
    ctaHref: "/inquire",
    body: `<section class="hero">
  <div class="hero-media">
    <img src="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_043319_9261e982-cc56-4cbb-94d9-f6a4f999a2f6.png" alt="">
    <video autoplay muted loop playsinline preload="metadata" id="heroVideo" poster="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_043319_9261e982-cc56-4cbb-94d9-f6a4f999a2f6.png">
      <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38MB2hcYsoi7aypTECeETsFjxbH/hf_20260902_050553_515ef4df-f070-42eb-8f61-f0f2fc5026bb.mp4" type="video/mp4">
    </video>
    <div class="hero-scrim"></div>
  </div>
  <div class="wrap hero-copy">
    <p class="eyebrow">Creative agency · Providence, Rhode Island</p>
    <h1>Creative content.<br>Intentional strategy.<br><span>Real growth.</span></h1>
    <p class="lede">Photography, film and digital strategy for people building something worth paying attention to.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="/inquire">Start a project</a></div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <p class="eyebrow">Who we work with</p>
    <h2>Find your fit.</h2>
    <p class="lede">Start with a single project or build an ongoing creative partnership around your goals.</p>
    <div class="card-grid fit-grid">
      <article class="card"><h3>Businesses</h3><p>Look as good online as you are in person.</p><p>Brand photography, content days, campaigns and recurring social content.</p><a class="explore" href="/businesses">Explore</a></article>
      <article class="card"><h3>Creators</h3><p>Find your look. Make more of it.</p><p>Creative direction, short-form video and brand partnership content.</p><a class="explore" href="/creators">Explore</a></article>
      <article class="card"><h3>Individuals</h3><p>Make the moment yours.</p><p>Mini shoots, seasonal and birthday portraits, lifestyle sessions, headshots and graduations.</p><a class="explore" href="/individuals">Explore</a></article>
      <article class="card"><h3>Events</h3><p>Event media by EMOD.</p><p>Photography, recap films and Instant Galleries powered by The Basement Studio.</p><a class="explore" href="/events">Explore</a></article>
      <article class="card"><h3>Digital Solutions</h3><p>Connect your content to the next step.</p><p>Websites, ads, social media management, digital audits and lead capture.</p><a class="explore" href="/businesses#digital-solutions">Explore</a></article>
    </div>
  </div>
</section>

<section class="section featured">
  <div class="wrap">
    <p class="eyebrow">EMOD · Event Media On Demand</p>
    <h2>Event photos.<br>During the event.</h2>
    <p class="lede">Give guests a gallery they can open as selected photos are uploaded. Explore Instant Galleries, event photography and recap films from EMOD, powered by The Basement Studio.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="/events">Explore Instant Galleries</a></div>
  </div>
</section>

<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">The Studio</p>
    <h2>From the first idea<br>to the final cut.</h2>
    <p class="lede">Based in Providence, Rhode Island, The Basement Studio creates photography, film and digital experiences with a clear purpose. For projects outside Rhode Island, share the city and dates so we can review travel and availability.</p>
    <div class="hero-actions"><a class="btn btn-dark" href="/about">Meet The Basement Studio</a></div>
    <div class="steps">
      <div class="step"><h3>Plan</h3><p>Define the audience, timeline and deliverables together.</p></div>
      <div class="step"><h3>Produce</h3><p>Create and edit the photos, films or digital assets your project needs.</p></div>
      <div class="step"><h3>Deliver</h3><p>Get assets ready for the places your audience will see them.</p></div>
    </div>
  </div>
</section>`,
  }),

  "businesses/index.html": page({
    title: "For Businesses | The Basement Studio",
    description: "Brand photography, content days, ongoing content and digital solutions for Rhode Island businesses.",
    canonical: "https://thebasementstudio401.com/businesses",
    current: "/businesses",
    ctaHref: "#inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">For businesses · Rhode Island</p>
    <h1>Show people what<br>makes you different.</h1>
    <p class="lede">Give customers a feel for your business before they walk through the door. Build a library of photos and video around the work you want to be known for.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a project</a></div>
  </div>
</section>
<section class="section" id="industries">
  <div class="wrap">
    <p class="eyebrow">Industries</p>
    <h2>Built around the work you do.</h2>
    <div class="chip-row">
      <span class="chip">Landscaping</span><span class="chip">Plumbing</span><span class="chip">HVAC</span><span class="chip">Construction</span><span class="chip">Cleaning</span>
      <span class="chip">Restaurants</span><span class="chip">Fitness</span><span class="chip">Beauty</span><span class="chip">Automotive</span><span class="chip">Real Estate</span>
    </div>
  </div>
</section>
<section class="section featured">
  <div class="wrap">
    <p class="eyebrow">Services</p>
    <h2>Build a library you'll actually use.</h2>
    <div class="service-list">
      <article class="service-item"><h3>Brand photography</h3><p class="lede">Photos of your people, space, products and finished work, made so customers can see the business before they visit.</p></article>
      <article class="service-item"><h3>Content days</h3><p class="lede">A planned shoot day that captures a set of photos and video you can use across your site, social channels and campaigns.</p></article>
      <article class="service-item"><h3>Ongoing content</h3><p class="lede">Recurring photo and video support so your business stays current with work that matches what you want to be known for.</p></article>
    </div>
  </div>
</section>
<section class="section" id="digital-solutions">
  <div class="wrap">
    <p class="eyebrow">Digital solutions</p>
    <h2>Give your content a place to work.</h2>
    <div class="service-list">
      <article class="service-item"><h3>Websites</h3><p class="lede">A clear site that shows what you do and gives people a next step.</p></article>
      <article class="service-item"><h3>Ads</h3><p class="lede">Promote a local offer, launch or event with one ad creative and campaign setup on one platform. We'll help define who the ad should reach and confirm the project quote. You set and pay the ad budget separately.</p></article>
      <article class="service-item"><h3>Social media management</h3><p class="lede">Keep your channels current with the photos and video from your content library.</p></article>
      <article class="service-item"><h3>Digital audits</h3><p class="lede">Review how your content, website and profiles are working together.</p></article>
      <article class="service-item"><h3>Lead capture</h3><p class="lede">Make it easy for interested people to reach you after they see the work.</p></article>
    </div>
    <p class="note">Basic Digital Advertising: Promote a local offer, launch or event with one ad creative and campaign setup on one platform. We'll help define who the ad should reach and confirm the project quote. You set and pay the ad budget separately.</p>
  </div>
</section>
${inquiryBand("Tell us about the business.", businessForm)}`,
  }),

  "creators/index.html": page({
    title: "For Creators | The Basement Studio",
    description: "Creative direction, short-form video and brand partnership content for Rhode Island creators.",
    canonical: "https://thebasementstudio401.com/creators",
    current: "/creators",
    ctaHref: "#inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">For creators · Rhode Island</p>
    <h1>Create work that<br>feels like you.</h1>
    <p class="lede">Turn your ideas into photos and short videos you're proud to share. Come in with a direction or work with us to find one.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a project</a></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">Monthly content</p>
    <h2>Choose a shoot rhythm.</h2>
    <div class="card-grid">
      <article class="card"><h3>Starter</h3><p>1 shoot/month</p></article>
      <article class="card"><h3>Consistency</h3><p>2 shoots/month</p></article>
      <article class="card"><h3>Personal Brand</h3><p>3 shoots/month</p></article>
    </div>
    <p class="note">Pricing depends on the shoot schedule and what you need delivered.</p>
  </div>
</section>
<section class="section featured">
  <div class="wrap">
    <p class="eyebrow">Creator services</p>
    <h2>What are you creating?</h2>
    <div class="service-list">
      <article class="service-item"><h3>Creator branding</h3><p class="lede">Creative direction for a look that feels like you, from portraits to the way the work is presented.</p></article>
      <article class="service-item"><h3>Reels and short-form video</h3><p class="lede">Short videos planned and edited for the platforms you already use.</p></article>
      <article class="service-item"><h3>Brand partnerships</h3><p class="lede">Content made for a collaboration, with a clear brief and the deliverables the partnership needs.</p></article>
    </div>
  </div>
</section>
<section class="section paper">
  <div class="wrap">
    <p class="eyebrow">Content planning</p>
    <h2>Make your next shoot count.</h2>
    <p class="lede">Share the platform, the look you want and the timing. We will help shape a shoot around what you need to publish.</p>
  </div>
</section>
${inquiryBand("Tell us what you're creating.", creatorForm)}`,
  }),

  "individuals/index.html": page({
    title: "For Individuals | The Basement Studio",
    description: "Portraits, mini shoots, seasonal sessions, lifestyle photography, headshots and graduations in Rhode Island.",
    canonical: "https://thebasementstudio401.com/individuals",
    current: "/individuals",
    ctaHref: "#inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">For individuals · Rhode Island</p>
    <h1>Good photos for<br>your kind of moment.</h1>
    <p class="lede">Plan a portrait session around your birthday, the holidays or everyday life. Choose a studio or outdoor setting, or ask about a short mini shoot.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a project</a></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">Photography sessions</p>
    <h2>Pick the session that fits.</h2>
    <div class="service-list">
      <article class="service-item"><h3>Portraits and headshots</h3><p class="lede">Clean portraits for personal use, profiles and professional introductions.</p></article>
      <article class="service-item"><h3>Mini shoots</h3><p class="lede">A short session when you want a few strong photos without a longer booking.</p></article>
      <article class="service-item"><h3>Seasonal and Christmas portraits</h3><p class="lede">Holiday and seasonal portraits planned around the time of year.</p></article>
      <article class="service-item"><h3>Lifestyle sessions</h3><p class="lede">Photos built around everyday life, movement and the places that feel like you.</p></article>
      <article class="service-item"><h3>Studio portraits</h3><p class="lede">Controlled studio portraits with a simple, focused setup.</p></article>
      <article class="service-item"><h3>Outdoor portraits</h3><p class="lede">Portraits made on location, using natural light and the setting you choose.</p></article>
      <article class="service-item"><h3>Birthday portraits</h3><p class="lede">A portrait session planned around a birthday.</p></article>
      <article class="service-item"><h3>Graduations and milestones</h3><p class="lede">Photos for graduations and other personal milestones.</p></article>
    </div>
    <p class="note">Planning party coverage instead of a portrait session? See <a class="text-link" href="/events">event media</a>.</p>
  </div>
</section>
${inquiryBand("Tell us about the session.", individualForm)}`,
  }),

  "events/index.html": page({
    title: "EMOD Event Media | The Basement Studio",
    description: "Event photography, Instant Galleries, recap films and raw clips from EMOD, powered by The Basement Studio.",
    canonical: "https://thebasementstudio401.com/events",
    current: "/events",
    ctaHref: "#inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">EMOD · Powered by The Basement Studio</p>
    <h1>Your event photos.<br>While it's happening.</h1>
    <p class="lede">Choose event photography, an Instant Gallery, an Event Recap or raw clips.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#inquire">Start a project</a></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">Instant Galleries</p>
    <h2>Guests can open the gallery as photos go up.</h2>
    <p class="lede">Guests scan a QR code to see event photos as they're uploaded. Live uploads depend on venue connectivity.</p>
    <div class="hero-actions"><a class="btn btn-outline" href="https://thebasementstudio401.mypixhome.com" target="_blank" rel="noopener">Find My Photos</a></div>
  </div>
</section>
<section class="section featured">
  <div class="wrap">
    <p class="eyebrow">Services</p>
    <h2>Four ways to cover the event.</h2>
    <div class="card-grid">
      <article class="card"><h3>Event photography</h3><p>Photo coverage of the event itself.</p></article>
      <article class="card"><h3>Instant Gallery</h3><p>A gallery guests can open as selected photos are uploaded.</p></article>
      <article class="card"><h3>Event Recap</h3><p>A short film that captures the day.</p></article>
      <article class="card"><h3>Raw clips</h3><p>Unedited footage from the event.</p></article>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">Event types</p>
    <h2>Coverage for the room you're hosting.</h2>
    <div class="chip-row">
      <span class="chip">Weddings</span><span class="chip">Corporate</span><span class="chip">Birthdays</span><span class="chip">Graduations</span>
      <span class="chip">Sports</span><span class="chip">Private events</span><span class="chip">Community</span>
    </div>
  </div>
</section>
${inquiryBand("Tell us about the event.", eventForm)}`,
  }),

  "about/index.html": page({
    title: "About | The Basement Studio",
    description: "The Basement Studio is a Providence, Rhode Island creative studio led by ZDahmond \"Monie\" Dale.",
    canonical: "https://thebasementstudio401.com/about",
    current: "/about",
    ctaHref: "#inquire",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">About The Basement Studio</p>
    <h1>Built in Rhode Island.<br>Made with intention.</h1>
    <p class="lede">Photography, film and digital experiences with a clear purpose.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <p class="eyebrow">Founder</p>
    <h2>ZDahmond "Monie" Dale</h2>
    <p class="lede">Photographer, filmmaker and creative strategist</p>
    <p class="lede">ZDahmond "Monie" Dale leads The Basement Studio from Providence, Rhode Island. The work covers photography, film and creative strategy for people building something worth paying attention to.</p>
    <p class="lede">The studio plans each project around the audience, timeline and deliverables, then produces and delivers assets ready for the places those people will see them. For projects outside Rhode Island, share the city and dates so travel and availability can be reviewed.</p>
    <div class="steps night">
      <div class="step"><h3>Plan</h3><p>Define the audience, timeline and deliverables together.</p></div>
      <div class="step"><h3>Produce</h3><p>Create and edit the photos, films or digital assets your project needs.</p></div>
      <div class="step"><h3>Deliver</h3><p>Get assets ready for the places your audience will see them.</p></div>
    </div>
    <div class="hero-actions"><a class="btn btn-outline" href="/careers">See careers</a></div>
  </div>
</section>
${inquiryBand("Start a project.", businessForm)}`,
  }),

  "careers/index.html": page({
    title: "Careers | The Basement Studio",
    description: "Future project roles at The Basement Studio in Rhode Island.",
    canonical: "https://thebasementstudio401.com/careers",
    current: "/careers",
    ctaHref: "/inquire",
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">Careers · Rhode Island</p>
    <h1>Make good work.<br>Together.</h1>
    <p class="lede">We don't have confirmed openings right now. If one of these areas fits your skills, share a portfolio for future projects.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="role-grid">
      <article class="card"><h3>Event Photographer / Second Shooter</h3><p>Event coverage support for photography days.</p><a class="explore" href="mailto:thebasementstudio401@gmail.com?subject=Portfolio%20-%20Event%20Photographer">Share a portfolio</a></article>
      <article class="card"><h3>Videographer / Camera Operator</h3><p>Camera work for films, recaps and content days.</p><a class="explore" href="mailto:thebasementstudio401@gmail.com?subject=Portfolio%20-%20Videographer">Share a portfolio</a></article>
      <article class="card"><h3>Photo &amp; Short-Form Video Editor</h3><p>Editing for photo sets and short-form video.</p><a class="explore" href="mailto:thebasementstudio401@gmail.com?subject=Portfolio%20-%20Editor">Share a portfolio</a></article>
      <article class="card"><h3>Instant Gallery Assistant</h3><p>On-site help with Instant Gallery setup and guest flow.</p><a class="explore" href="mailto:thebasementstudio401@gmail.com?subject=Portfolio%20-%20Instant%20Gallery%20Assistant">Share a portfolio</a></article>
    </div>
  </div>
</section>`,
  }),

  "inquire/index.html": page({
    title: "Start a project | The Basement Studio",
    description: "Send a short project inquiry to The Basement Studio. Choose business, creator, individual session or event.",
    canonical: "https://thebasementstudio401.com/inquire",
    current: "/inquire",
    ctaHref: "#inquireForm",
    extraScripts: '<script src="/assets/js/forms.js"></script>',
    body: `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">Start a project</p>
    <h1>What are you<br>building?</h1>
    <p class="lede">Choose one path. Each form is short, and no account is required.</p>
    <div class="intent-grid" id="intentPicker">
      <a class="intent-card" href="/inquire?intent=business" data-intent="business"><strong>Business</strong><span>Brand, content or digital work</span></a>
      <a class="intent-card" href="/inquire?intent=creator" data-intent="creator"><strong>Creator</strong><span>Shoots, reels or partnerships</span></a>
      <a class="intent-card" href="/inquire?intent=individual" data-intent="individual"><strong>Individual Session</strong><span>Portraits and personal sessions</span></a>
      <a class="intent-card" href="/inquire?intent=event" data-intent="event"><strong>Event / EMOD</strong><span>Event media and Instant Galleries</span></a>
    </div>
  </div>
</section>
<section class="section inquiry" id="inquireForm">
  <div class="wrap" style="max-width:720px;">
    <div data-intent-form="business">${businessForm}</div>
    <div data-intent-form="creator" hidden>${creatorForm}</div>
    <div data-intent-form="individual" hidden>${individualForm}</div>
    <div data-intent-form="event" hidden>${eventForm}</div>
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
