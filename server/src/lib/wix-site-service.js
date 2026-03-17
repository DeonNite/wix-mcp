import { config } from "../config.js";
import { InputError } from "./errors.js";
import { generateStructuredPlan } from "./openai-site-planner.js";
import {
  getAppById,
  getTemplateById,
  inferBusinessType,
  inferFeatureTags,
  inferKeyPages,
  inferPreferredStyle,
  listApps,
  listTemplates,
  mapFeatureTagsToAppIds,
} from "./wix-catalog.js";
import { buildCreateProjectPayload, createProject } from "./wix-api.js";
import { getAuthStatus } from "./wix-auth.js";
import {
  expectNonEmptyString,
  optionalBoolean,
  optionalString,
  optionalStringArray,
  uniqueStrings,
} from "./validation.js";

function buildHeuristicDraft({ prompt, preferredStyle = "", siteName = "" }) {
  const businessType = inferBusinessType(prompt);
  const style = inferPreferredStyle(prompt, preferredStyle);
  const featureTags = inferFeatureTags(prompt);
  const templateOptions = listTemplates({
    businessType,
    preferredStyle: style,
    prompt,
    limit: 6,
  });
  const appOptions = listApps({
    prompt,
    limit: 12,
  });
  const fallbackTemplate = templateOptions[0];
  const appIds = mapFeatureTagsToAppIds(featureTags);

  return {
    siteName: optionalString(siteName) || inferSiteName(prompt),
    businessType,
    industry: inferIndustry(prompt),
    preferredStyle: style,
    targetAudience: inferAudience(prompt),
    brandTone: inferBrandTone(prompt, style),
    goals: inferGoals(prompt),
    keyPages: inferKeyPages({ businessType, prompt }),
    featureTags,
    templateId: fallbackTemplate?.id ?? "",
    appIds,
    rationale: "Heuristic draft based on prompt keywords and the official Wix template/app catalogs.",
    templateOptions,
    appOptions,
  };
}

function inferSiteName(prompt) {
  const text = expectNonEmptyString(prompt, "prompt");
  const fromQuoted = text.match(/["']([^"']{3,60})["']/);

  if (fromQuoted) {
    return fromQuoted[1].trim();
  }

  if (/law|legal|attorney/.test(text.toLowerCase())) return "Legal Services Site";
  if (/restaurant|cafe|food/.test(text.toLowerCase())) return "Restaurant Site";
  if (/fitness|gym|trainer/.test(text.toLowerCase())) return "Fitness Studio Site";
  if (/portfolio|designer|artist|photographer/.test(text.toLowerCase())) return "Portfolio Site";
  if (/store|shop|ecommerce|products/.test(text.toLowerCase())) return "Online Store";
  if (/agency|consulting|services/.test(text.toLowerCase())) return "Professional Services Site";

  return "New Wix Site";
}

function inferIndustry(prompt) {
  const text = prompt.toLowerCase();

  if (/law|legal|attorney/.test(text)) return "Legal services";
  if (/restaurant|cafe|food|dining/.test(text)) return "Hospitality";
  if (/fitness|gym|wellness|yoga/.test(text)) return "Fitness and wellness";
  if (/designer|artist|photographer|portfolio/.test(text)) return "Creative services";
  if (/store|shop|ecommerce|products|retail/.test(text)) return "Retail";
  if (/software|saas|ai|startup|tech/.test(text)) return "Technology";
  if (/agency|consulting|services/.test(text)) return "Professional services";

  return "General business";
}

function inferAudience(prompt) {
  const text = prompt.toLowerCase();

  if (/b2b|enterprise|business owners|executives/.test(text)) return "Business buyers and decision-makers";
  if (/couples|wedding/.test(text)) return "Consumers evaluating a premium service";
  if (/local/.test(text)) return "Local customers";
  if (/online store|shop|ecommerce/.test(text)) return "Online shoppers";

  return "Prospective customers discovering the brand online";
}

function inferBrandTone(prompt, style) {
  const text = prompt.toLowerCase();
  const tone = [];

  if (/luxury|premium|high-end/.test(text)) tone.push("premium");
  if (/clean|minimal/.test(text) || style === "minimalist") tone.push("clean");
  if (/modern/.test(text) || style === "modern") tone.push("modern");
  if (/friendly|warm/.test(text)) tone.push("friendly");
  if (/professional|corporate/.test(text)) tone.push("professional");
  if (/bold/.test(text) || style === "bold") tone.push("bold");
  if (/elegant/.test(text) || style === "elegant") tone.push("elegant");

  return uniqueStrings(tone.length > 0 ? tone : ["clear", "credible", "conversion-focused"]);
}

function inferGoals(prompt) {
  const text = prompt.toLowerCase();
  const goals = [];

  if (/lead|capture|form|inquiry|quote/.test(text)) goals.push("Capture qualified leads");
  if (/book|appointment|schedule/.test(text)) goals.push("Drive bookings");
  if (/store|shop|ecommerce|sell/.test(text)) goals.push("Sell products online");
  if (/seo|search/.test(text)) goals.push("Improve discoverability with SEO-friendly structure");
  if (/portfolio|gallery/.test(text)) goals.push("Showcase work clearly");
  if (/blog|content|articles/.test(text)) goals.push("Publish ongoing content");

  return uniqueStrings(goals.length > 0 ? goals : ["Present the business clearly", "Convert visitors into inquiries"]);
}

function buildAlternatives(templateOptions) {
  return templateOptions.slice(0, 3).map((template) => ({
    id: template.id,
    label: template.label,
    category: template.category,
    style: template.style,
  }));
}

function mergePlan({ heuristicDraft, aiDraft = null, prompt, templateId = "", appIds = [] }) {
  const selectedTemplateId = optionalString(templateId) || aiDraft?.templateId || heuristicDraft.templateId;
  const selectedAppIds = uniqueStrings(
    optionalStringArray(appIds).length > 0
      ? optionalStringArray(appIds)
      : [...(aiDraft?.appIds ?? []), ...heuristicDraft.appIds],
  );

  const selectedTemplate = getTemplateById(selectedTemplateId) ?? heuristicDraft.templateOptions[0] ?? null;
  const selectedApps = selectedAppIds.map((appId) => getAppById(appId)).filter(Boolean);

  return {
    prompt,
    siteName: optionalString(aiDraft?.siteName) || heuristicDraft.siteName,
    businessType: optionalString(aiDraft?.businessType) || heuristicDraft.businessType,
    industry: optionalString(aiDraft?.industry) || heuristicDraft.industry,
    preferredStyle:
      optionalString(aiDraft?.preferredStyle) || heuristicDraft.preferredStyle || "modern",
    targetAudience:
      optionalString(aiDraft?.targetAudience) || heuristicDraft.targetAudience,
    brandTone: uniqueStrings(aiDraft?.brandTone ?? heuristicDraft.brandTone),
    goals: uniqueStrings(aiDraft?.goals ?? heuristicDraft.goals),
    keyPages: uniqueStrings(aiDraft?.keyPages ?? heuristicDraft.keyPages),
    featureTags: uniqueStrings(aiDraft?.featureTags ?? heuristicDraft.featureTags),
    template: selectedTemplate,
    templateAlternatives: buildAlternatives(heuristicDraft.templateOptions),
    apps: selectedApps,
    appIds: selectedAppIds,
    rationale:
      optionalString(aiDraft?.rationale) ||
      heuristicDraft.rationale,
  };
}

function buildLimitations() {
  return [
    "Create Project provisions a new Wix project from a template and optional app installs.",
    "It does not automatically write all final page copy, images, or detailed layout from the prompt.",
    "Further site-specific APIs or editor automation are still needed for deep content population.",
  ];
}

export async function planSiteFromPrompt(input) {
  const prompt = expectNonEmptyString(input.prompt, "prompt");
  const preferredStyle = optionalString(input.preferredStyle);
  const siteName = optionalString(input.siteName);
  const requestedAppIds = optionalStringArray(input.appIds);
  const templateOverride = optionalString(input.templateId);

  const heuristicDraft = buildHeuristicDraft({
    prompt,
    preferredStyle,
    siteName,
  });

  let aiDraft = null;
  try {
    aiDraft = await generateStructuredPlan({
      prompt,
      draftPlan: heuristicDraft,
      templateOptions: heuristicDraft.templateOptions,
      appOptions: heuristicDraft.appOptions,
    });
  } catch (error) {
    aiDraft = null;
  }

  const plan = mergePlan({
    heuristicDraft,
    aiDraft,
    prompt,
    templateId: templateOverride,
    appIds: requestedAppIds,
  });

  return {
    ...plan,
    planningSource: aiDraft ? "openai+heuristics" : "heuristics",
    authStatus: getAuthStatus(),
    limitations: buildLimitations(),
    createProjectPayload: buildCreateProjectPayload({
      templateId: plan.template?.id ?? heuristicDraft.templateId,
      appIds: plan.appIds,
    }),
  };
}

export async function createProjectFromPlan(input) {
  const templateId = expectNonEmptyString(input.templateId, "templateId");
  const appIds = optionalStringArray(input.appIds);
  const projectType = optionalString(input.projectType, config.wixProjectType) || "WIX";
  const dryRun = optionalBoolean(input.dryRun, true);
  const confirmCreate = optionalBoolean(input.confirmCreate, false);

  const payload = buildCreateProjectPayload({
    templateId,
    appIds,
    projectType,
  });

  if (dryRun) {
    return {
      created: false,
      dryRun: true,
      blocked: false,
      reason: "Dry run requested. No Wix API call was made.",
      payload,
      authStatus: getAuthStatus(),
    };
  }

  if (!confirmCreate) {
    return {
      created: false,
      dryRun: false,
      blocked: true,
      reason: "Create Project is blocked until confirmCreate is set to true.",
      payload,
      authStatus: getAuthStatus(),
    };
  }

  const response = await createProject(payload);

  return {
    created: true,
    payload,
    authStatus: getAuthStatus(),
    wixResponse: response.data,
  };
}

export async function createSiteFromPrompt(input) {
  const plan = await planSiteFromPrompt(input);
  const dryRun = optionalBoolean(input.dryRun, true);
  const confirmCreate = optionalBoolean(input.confirmCreate, false);

  if (!plan.template?.id) {
    throw new InputError("No template could be selected from the prompt.");
  }

  if (dryRun) {
    return {
      created: false,
      dryRun: true,
      blocked: false,
      reason: "Dry run requested. No Wix API call was made.",
      plan,
    };
  }

  if (!confirmCreate) {
    return {
      created: false,
      dryRun: false,
      blocked: true,
      reason: "Create Project is blocked until confirmCreate is set to true.",
      plan,
    };
  }

  const creation = await createProject({
    templateId: plan.template.id,
    appIds: plan.appIds,
  });

  return {
    created: true,
    plan,
    wixResponse: creation.data,
  };
}
