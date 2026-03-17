import { normalizeLimit, optionalString, optionalStringArray, uniqueStrings } from "./validation.js";

export const TEMPLATE_CATALOG = [
  {
    id: "3306243e-b2fb-4740-8ed3-453478dff4d9",
    label: "AI Tech Company",
    category: "business",
    style: "modern",
    keywords: ["ai", "saas", "software", "startup", "tech", "platform", "automation"],
  },
  {
    id: "17be2fdc-ff89-4768-ac17-b5c706d2c389",
    label: "Law Firm",
    category: "services",
    style: "minimalist",
    keywords: ["law", "legal", "attorney", "firm", "litigation", "counsel"],
  },
  {
    id: "bcbec13a-370c-4870-8738-b2ff990ff04a",
    label: "Restaurant",
    category: "services",
    style: "elegant",
    keywords: ["restaurant", "cafe", "food", "menu", "dining", "bistro"],
  },
  {
    id: "5fb20763-4b89-4f17-8f3d-d43c93453af3",
    label: "Yoga Studio",
    category: "services",
    style: "calm",
    keywords: ["yoga", "wellness", "meditation", "studio", "retreat"],
  },
  {
    id: "a7a01170-b787-458c-bb4f-42271bd0ef89",
    label: "Fitness Studio",
    category: "services",
    style: "bold",
    keywords: ["fitness", "gym", "trainer", "workout", "pilates", "coach"],
  },
  {
    id: "15185215-5c41-4230-90fe-89e5b29e92d0",
    label: "City Tours",
    category: "services",
    style: "editorial",
    keywords: ["travel", "tour", "guide", "experience", "excursion"],
  },
  {
    id: "eb282c11-f08d-4322-a6f1-6342f9afbad6",
    label: "Hair Salon",
    category: "services",
    style: "elegant",
    keywords: ["salon", "spa", "beauty", "barber", "hairstylist"],
  },
  {
    id: "250ef1dc-e2b3-40dd-bf89-7634d2f7c4da",
    label: "Online Electronics Store",
    category: "ecommerce",
    style: "modern",
    keywords: ["electronics", "gadgets", "devices", "store", "shop", "tech"],
  },
  {
    id: "ff4e96c7-0dff-4f18-ba74-17fbc960aa67",
    label: "Flower Shop",
    category: "ecommerce",
    style: "romantic",
    keywords: ["flower", "florist", "bouquet", "gift", "wedding"],
  },
  {
    id: "7225f1ff-b01d-4ac1-9f13-d0c38f120810",
    label: "Fragrances Store",
    category: "ecommerce",
    style: "luxury",
    keywords: ["fragrance", "perfume", "beauty", "premium", "luxury"],
  },
  {
    id: "0f4f0c5c-3c0d-485f-a0fd-4d7f001e4c0b",
    label: "Online Beauty Store",
    category: "ecommerce",
    style: "elegant",
    keywords: ["beauty", "cosmetics", "skincare", "makeup", "wellness"],
  },
  {
    id: "8142a5e0-b64c-4474-904f-112b6cfcc04b",
    label: "Branding Agency",
    category: "business",
    style: "editorial",
    keywords: ["agency", "brand", "marketing", "creative", "studio", "consulting", "advisory"],
  },
  {
    id: "ee7f944e-4c16-4972-9970-bd0d5ca764d6",
    label: "Designer Portfolio",
    category: "portfolio",
    style: "minimalist",
    keywords: ["designer", "portfolio", "ux", "ui", "freelance", "creative"],
  },
  {
    id: "0fb0e126-3aa7-4577-a0d8-4b893e0028a6",
    label: "Artist Portfolio",
    category: "portfolio",
    style: "artistic",
    keywords: ["artist", "gallery", "painting", "illustration", "portfolio"],
  },
  {
    id: "5f76be4a-5bb2-4e7e-b7a0-dcbfdf7fd236",
    label: "Wedding Photographer",
    category: "portfolio",
    style: "romantic",
    keywords: ["photographer", "wedding", "photo", "visual", "studio"],
  },
];

export const APP_CATALOG = [
  {
    id: "13d21c63-b5ec-5912-8397-c3a5ddb27a97",
    label: "Wix Bookings",
    group: "services",
    keywords: ["book", "booking", "appointment", "calendar", "schedule", "consultation"],
  },
  {
    id: "14bcded7-0066-7c35-14d7-466cb3f09103",
    label: "Wix Blog",
    group: "content",
    keywords: ["blog", "articles", "news", "content", "seo", "thought leadership"],
  },
  {
    id: "149c0ffb-cd0f-b02f-7042-9b7d0861f10e",
    label: "Wix CMS",
    group: "content",
    keywords: ["cms", "dynamic", "database", "collections", "directory", "content model"],
  },
  {
    id: "1380b703-ce81-ff05-f115-39571d94dfcd",
    label: "Wix eCommerce",
    group: "commerce",
    keywords: ["ecommerce", "checkout", "cart", "sell online", "catalog"],
  },
  {
    id: "13d27016-697f-b82f-7512-8e20854c09f6",
    label: "Wix Events & Tickets",
    group: "events",
    keywords: ["event", "tickets", "registration", "conference", "meetup", "webinar"],
  },
  {
    id: "14ce28f7-7eb0-3745-22f8-ad67d5672e08",
    label: "Wix Forms",
    group: "lead-gen",
    keywords: ["form", "lead", "contact", "inquiry", "quote", "newsletter"],
  },
  {
    id: "14517e1a-d0f0-f5dd-97ad-0aeb1f22e8f6",
    label: "Wix Hotels",
    group: "hospitality",
    keywords: ["hotel", "resort", "room", "stay", "hospitality", "reservation"],
  },
  {
    id: "14fd5970-8072-c276-1246-058b79e70c1a",
    label: "Wix Inbox",
    group: "communication",
    keywords: ["chat", "inbox", "message", "support", "contact"],
  },
  {
    id: "14f5b39b-6fc8-90f3-032b-e03761cd9af2",
    label: "Wix Loyalty Program",
    group: "commerce",
    keywords: ["loyalty", "rewards", "points", "retention", "members"],
  },
  {
    id: "1522827f-c56c-a5c9-2ac9-00f9e6ae12d3",
    label: "Wix Pricing Plans",
    group: "subscriptions",
    keywords: ["pricing", "membership", "plans", "subscription", "tiers"],
  },
  {
    id: "14c92d28-031e-7910-c9a8-a670011e062d",
    label: "Wix Restaurants Menus",
    group: "hospitality",
    keywords: ["restaurant", "menu", "food", "dining", "reservation"],
  },
  {
    id: "215238eb-22a5-4c36-9e7b-e7c08025e04e",
    label: "Wix Stores",
    group: "commerce",
    keywords: ["store", "shop", "products", "inventory", "catalog", "retail"],
  },
];

const CATEGORY_HINTS = {
  ecommerce: ["store", "shop", "ecommerce", "sell", "products", "catalog", "checkout", "retail"],
  services: [
    "services",
    "agency",
    "coach",
    "bookings",
    "appointment",
    "restaurant",
    "salon",
    "studio",
    "fitness",
  ],
  portfolio: ["portfolio", "designer", "artist", "photographer", "gallery", "freelancer"],
  business: ["company", "startup", "saas", "software", "business", "firm", "organization", "consulting", "advisory"],
};

const DEFAULT_PAGES = {
  ecommerce: ["Home", "Shop", "About", "FAQ", "Contact"],
  services: ["Home", "Services", "About", "Testimonials", "Contact"],
  portfolio: ["Home", "Work", "About", "Process", "Contact"],
  business: ["Home", "Solutions", "About", "Resources", "Contact"],
  other: ["Home", "About", "Services", "Contact"],
};

function normalizeText(text) {
  return optionalString(text).toLowerCase();
}

function countMatches(text, keywords) {
  return keywords.reduce((score, keyword) => score + (text.includes(keyword) ? 1 : 0), 0);
}

export function inferBusinessType(prompt) {
  const text = normalizeText(prompt);

  if (/(consulting|consultant|advisory|agency|studio)/.test(text)) {
    return "business";
  }

  if (/(law|legal|attorney|restaurant|cafe|salon|spa|fitness|yoga|coach|appointment|bookings)/.test(text)) {
    return "services";
  }

  if (/(store|shop|ecommerce|product|catalog|retail)/.test(text)) {
    return "ecommerce";
  }

  if (/(portfolio|designer|artist|photographer|gallery)/.test(text)) {
    return "portfolio";
  }

  const ranked = Object.entries(CATEGORY_HINTS)
    .map(([category, keywords]) => ({
      category,
      score: countMatches(text, keywords),
    }))
    .sort((left, right) => right.score - left.score);

  return ranked[0]?.score > 0 ? ranked[0].category : "business";
}

export function inferPreferredStyle(prompt, override = "") {
  const explicit = optionalString(override).toLowerCase();
  if (explicit) {
    return explicit;
  }

  const text = normalizeText(prompt);

  if (text.includes("minimal")) return "minimalist";
  if (text.includes("luxury") || text.includes("premium")) return "luxury";
  if (text.includes("bold")) return "bold";
  if (text.includes("elegant")) return "elegant";
  if (text.includes("editorial")) return "editorial";
  if (text.includes("calm")) return "calm";
  if (text.includes("romantic")) return "romantic";
  if (text.includes("art")) return "artistic";

  return "modern";
}

export function inferFeatureTags(prompt) {
  const text = normalizeText(prompt);
  const tags = [];

  if (/(book|booking|appointment|schedule|consultation)/.test(text)) tags.push("bookings");
  if (/(blog|article|news|seo content|thought leadership)/.test(text)) tags.push("blog");
  if (/(cms|dynamic|directory|database|collection)/.test(text)) tags.push("cms");
  if (/(event|ticket|registration|conference|meetup|webinar)/.test(text)) tags.push("events");
  if (/(form|lead|contact form|quote|newsletter|inquiry)/.test(text)) tags.push("forms");
  if (/(hotel|resort|room|stay)/.test(text)) tags.push("hotels");
  if (/(chat|message|support|inbox)/.test(text)) tags.push("inbox");
  if (/(loyalty|rewards|points)/.test(text)) tags.push("loyalty");
  if (/(membership|pricing plan|subscription|tier)/.test(text)) tags.push("pricing-plans");
  if (/(restaurant|menu|food|dining)/.test(text)) tags.push("restaurants");
  if (/(shop|store|product|catalog|inventory|checkout|ecommerce|sell online)/.test(text)) {
    tags.push("stores");
  }

  return uniqueStrings(tags);
}

export function inferKeyPages({ businessType, prompt }) {
  const text = normalizeText(prompt);
  const pages = [...(DEFAULT_PAGES[businessType] ?? DEFAULT_PAGES.other)];

  if (text.includes("testimonials")) pages.push("Testimonials");
  if (text.includes("pricing")) pages.push("Pricing");
  if (text.includes("faq")) pages.push("FAQ");
  if (/(blog|articles|news)/.test(text)) pages.push("Blog");
  if (/(event|tickets)/.test(text)) pages.push("Events");
  if (/(book|appointment)/.test(text)) pages.push("Book Now");
  if (/(portfolio|gallery)/.test(text)) pages.push("Portfolio");

  return uniqueStrings(pages);
}

export function listTemplates({ businessType = "", preferredStyle = "", prompt = "", limit = 8 } = {}) {
  const text = normalizeText(prompt);
  const category = optionalString(businessType).toLowerCase();
  const style = optionalString(preferredStyle).toLowerCase();

  const ranked = [...TEMPLATE_CATALOG]
    .map((template) => {
      let score = 0;

      if (category && template.category === category) score += 6;
      if (style && template.style === style) score += 3;
      score += countMatches(text, template.keywords) * 4;

      return {
        ...template,
        score,
      };
    })
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.label.localeCompare(right.label);
    });

  const ordered = category
    ? [
        ...ranked.filter((template) => template.category === category),
        ...ranked.filter((template) => template.category !== category),
      ]
    : ranked;

  return ordered.slice(0, normalizeLimit(limit, 8, 20));
}

export function listApps({ prompt = "", needs = [], limit = 10 } = {}) {
  const text = normalizeText(prompt);
  const requestedNeeds = optionalStringArray(needs).map((item) => item.toLowerCase());

  return [...APP_CATALOG]
    .map((app) => {
      let score = 0;

      score += countMatches(text, app.keywords) * 3;
      score += requestedNeeds.some(
        (need) => app.label.toLowerCase().includes(need) || app.group.includes(need),
      )
        ? 4
        : 0;

      return {
        ...app,
        score,
      };
    })
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.label.localeCompare(right.label);
    })
    .slice(0, normalizeLimit(limit, 10, 20));
}

export function getTemplateById(templateId) {
  return TEMPLATE_CATALOG.find((template) => template.id === templateId) ?? null;
}

export function getAppById(appId) {
  return APP_CATALOG.find((app) => app.id === appId) ?? null;
}

export function mapFeatureTagsToAppIds(featureTags) {
  const tagSet = new Set(optionalStringArray(featureTags).map((tag) => tag.toLowerCase()));
  const appIds = [];

  if (tagSet.has("bookings")) appIds.push("13d21c63-b5ec-5912-8397-c3a5ddb27a97");
  if (tagSet.has("blog")) appIds.push("14bcded7-0066-7c35-14d7-466cb3f09103");
  if (tagSet.has("cms")) appIds.push("149c0ffb-cd0f-b02f-7042-9b7d0861f10e");
  if (tagSet.has("events")) appIds.push("13d27016-697f-b82f-7512-8e20854c09f6");
  if (tagSet.has("forms")) appIds.push("14ce28f7-7eb0-3745-22f8-ad67d5672e08");
  if (tagSet.has("hotels")) appIds.push("14517e1a-d0f0-f5dd-97ad-0aeb1f22e8f6");
  if (tagSet.has("inbox")) appIds.push("14fd5970-8072-c276-1246-058b79e70c1a");
  if (tagSet.has("loyalty")) appIds.push("14f5b39b-6fc8-90f3-032b-e03761cd9af2");
  if (tagSet.has("pricing-plans")) appIds.push("1522827f-c56c-a5c9-2ac9-00f9e6ae12d3");
  if (tagSet.has("restaurants")) appIds.push("14c92d28-031e-7910-c9a8-a670011e062d");
  if (tagSet.has("stores")) appIds.push("215238eb-22a5-4c36-9e7b-e7c08025e04e");

  return uniqueStrings(appIds);
}
