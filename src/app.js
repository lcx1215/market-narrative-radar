const THEMES = {
  "AI & semiconductors": [
    "ai",
    "artificial intelligence",
    "chip",
    "semiconductor",
    "gpu",
    "data center",
    "compute",
    "nvidia",
  ],
  "Rates & inflation": [
    "rate",
    "rates",
    "inflation",
    "monetary",
    "federal reserve",
    "treasury",
    "yield",
    "deficit",
    "debt",
  ],
  "U.S. policy & trade": [
    "tariff",
    "trade",
    "import",
    "export",
    "supply chain",
    "industrial policy",
    "commerce department",
    "customs",
    "reshoring",
    "domestic manufacturing",
    "federal procurement",
    "manufacturing",
  ],
  "Regulation & antitrust": [
    "regulation",
    "regulatory",
    "antitrust",
    "sec",
    "ftc",
    "doj",
    "compliance",
    "law",
    "legal",
  ],
  "Demand & margins": [
    "demand",
    "margin",
    "revenue",
    "growth",
    "customer",
    "pricing",
    "earnings",
    "profit",
  ],
  "Risk & uncertainty": [
    "risk",
    "uncertain",
    "volatility",
    "concern",
    "pressure",
    "challenge",
    "exposure",
    "material",
  ],
};

const RISK_WORDS = [
  "risk",
  "uncertain",
  "volatility",
  "decline",
  "loss",
  "pressure",
  "challenge",
  "litigation",
  "regulatory",
  "slowdown",
  "tariff",
  "import",
  "customs",
  "industrial policy",
  "shortage",
];

const POSITIVE_WORDS = [
  "growth",
  "opportunity",
  "improve",
  "strong",
  "benefit",
  "innovation",
  "demand",
  "resilient",
  "investment",
];

const SOURCE_PROFILES = {
  company_filing: {
    label: "Company filing",
    cleaning_strategy: "Keep business, risk-factor, MD&A, and filing-summary language; discount boilerplate.",
    signals_to_extract: ["risk factors", "demand language", "margin pressure", "forward-looking hedges"],
    confidence_penalty: "low",
  },
  executive_interview: {
    label: "Executive interview or transcript",
    cleaning_strategy: "Preserve speaker turns when available; separate management answers from interviewer questions.",
    signals_to_extract: ["hedging language", "guidance shifts", "demand commentary", "timeline changes"],
    confidence_penalty: "medium_if_no_speaker_metadata",
  },
  regulator_text: {
    label: "Regulator or agency text",
    cleaning_strategy: "Keep rule, notice, enforcement, compliance, and agency-action language.",
    signals_to_extract: ["proposed rules", "enforcement pressure", "compliance cost", "legal uncertainty"],
    confidence_penalty: "low",
  },
  policymaker_speech: {
    label: "Policymaker or congressional speech",
    cleaning_strategy: "Preserve speaker, party, institution, and policy-topic language; discount procedural boilerplate.",
    signals_to_extract: ["policy salience", "ideological framing", "constituency pressure", "agenda setting"],
    confidence_penalty: "medium",
  },
  macro_research: {
    label: "Macro research or central bank text",
    cleaning_strategy: "Keep causal claims, uncertainty wording, data-dependence, and macro risk channels.",
    signals_to_extract: ["inflation risk", "labor uncertainty", "credit stress", "data dependence"],
    confidence_penalty: "low",
  },
  news_report: {
    label: "News report",
    cleaning_strategy: "Keep attributed claims and publication metadata; treat unattributed summaries as secondary evidence.",
    signals_to_extract: ["named actors", "quoted claims", "reported catalysts", "secondhand framing"],
    confidence_penalty: "medium",
  },
  blog_or_commentary: {
    label: "Blog or commentary",
    cleaning_strategy: "Keep author/institution context and argument structure; separate evidence from opinion.",
    signals_to_extract: ["research framing", "assumptions", "causal narrative", "source caveats"],
    confidence_penalty: "medium",
  },
  video_transcript: {
    label: "Video transcript",
    cleaning_strategy: "Remove timestamps and caption artifacts; preserve speaker turns if available.",
    signals_to_extract: ["speaker stance", "emphasis shifts", "hedging", "question-answer structure"],
    confidence_penalty: "high_if_auto_caption_only",
  },
  generic_text: {
    label: "Generic public text",
    cleaning_strategy: "Use conservative text cleaning and require stronger evidence before interpretation.",
    signals_to_extract: ["named actors", "risk words", "theme terms", "missing source context"],
    confidence_penalty: "medium",
  },
};

const DATA_SOURCE_ENGINES = [
  {
    name: "SEC EDGAR",
    coverage: "10-K, 10-Q, 8-K, XBRL facts, filing history",
    auth: "No key",
    url: "https://data.sec.gov/",
    status: "stable",
  },
  {
    name: "GDELT DOC 2.0",
    coverage: "Global news search over a rolling news window",
    auth: "No key",
    url: "https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/",
    status: "rate-sensitive",
  },
  {
    name: "Federal Reserve RSS",
    coverage: "Speeches, testimony, policy releases, research feeds",
    auth: "No key",
    url: "https://www.federalreserve.gov/feeds/",
    status: "stable",
  },
  {
    name: "Federal Register",
    coverage: "Rules, proposed rules, notices, agency actions",
    auth: "Public API",
    url: "https://www.federalregister.gov/developers/documentation/api/v1",
    status: "stable",
  },
  {
    name: "Congress.gov",
    coverage: "Bills, members, Congressional Record, committee data",
    auth: "Free key",
    url: "https://api.congress.gov/",
    status: "needs key",
  },
  {
    name: "FRED",
    coverage: "Macro time series for joining text with rates/inflation context",
    auth: "Free key",
    url: "https://fred.stlouisfed.org/docs/api/fred/",
    status: "needs key",
  },
  {
    name: "NY Fed Blog",
    coverage: "Research posts on macro, credit, markets, and financial stability",
    auth: "No key",
    url: "https://libertystreeteconomics.newyorkfed.org/feed/",
    status: "stable",
  },
  {
    name: "FTC Competition",
    coverage: "Competition and antitrust press releases",
    auth: "No key",
    url: "https://www.ftc.gov/feeds/press-release-competition.xml",
    status: "stable",
  },
  {
    name: "DOJ Antitrust",
    coverage: "Antitrust press releases, speeches, and videos",
    auth: "No key",
    url: "https://www.justice.gov/atr/news-feeds",
    status: "stable",
  },
  {
    name: "CFTC",
    coverage: "Derivatives market press releases, enforcement, speeches",
    auth: "No key",
    url: "https://www.cftc.gov/RSS/index.htm",
    status: "stable",
  },
];

const ANALYSIS_ENGINE = "auto";
const LLM_RELAY_ENDPOINT = "http://127.0.0.1:8787/api/analyze";
const LLM_HEALTH_ENDPOINT = "http://127.0.0.1:8787/api/health";
const DATA_RELAY_ENDPOINT = "http://127.0.0.1:8790/api/live-sources";
const DATA_REFRESH_TIMEOUT_MS = 50000;
const SOURCE_SNAPSHOT_KEY = "marketNarrativeRadarSourceSnapshotsV1";
const MAX_SOURCE_SNAPSHOTS = 5;
const MAX_SNAPSHOT_DOCUMENTS = 80;
const APP_PREFS_KEY = "marketNarrativeRadarPrefsV1";
const BRIEF_HISTORY_KEY = "marketNarrativeRadarBriefHistoryV1";
const MAX_BRIEF_HISTORY = 5;
const ANALYSIS_CONTRACT = {
  pipeline: [
    "classify_question",
    "refresh_public_sources",
    "retrieve_evidence",
    "score_source_conflicts",
    "call_analysis_engine",
    "validate_json_shape",
    "render_memo_with_evidence",
  ],
  required_fields: [
    "question_intent",
    "analysis_plan",
    "source_profiles",
    "executive_read",
    "explicit_claims",
    "implicit_signals",
    "source_conflicts",
    "source_tensions",
    "contradictions",
    "risk_flags",
    "missing_evidence",
    "watch_items",
    "confidence",
    "evidence_citations",
  ],
  answer_rules: [
    "Use retrieved evidence only.",
    "Tie implications to source text.",
    "Separate direct claims from interpretation.",
    "Classify the user question before interpreting evidence.",
    "Apply source-specific reading rules before drawing implications.",
    "Lower confidence when evidence is thin or source coverage is narrow.",
    "Do not provide trading recommendations, price targets, or portfolio instructions.",
  ],
};

const ALLOWED_INTENTS = new Set([
  "source_conflict_check",
  "policy_and_regulatory_read",
  "macro_narrative_read",
  "company_language_read",
  "sector_theme_read",
  "broad_market_narrative_scan",
]);

let corpus = [];
let baselineCorpus = [];
let baselineMode = "sample";
let baselineLabel = "starting corpus";
let latestLiveDocKeys = new Set();
let activeEvidence = [];
let latestLiveHealth = [];
let latestSourceStatus = "Demo corpus";
let briefHistorySearch = "";

const $ = (id) => document.getElementById(id);

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9$\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function sentences(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
}

function countPhrase(text, phrase) {
  const escaped = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (text.toLowerCase().match(new RegExp(`\\b${escaped}\\b`, "g")) || [])
    .length;
}

function scoreTheme(doc, theme) {
  const text = `${doc.title || ""} ${doc.text || ""}`.toLowerCase();
  const hits = THEMES[theme].reduce((sum, term) => sum + countPhrase(text, term), 0);
  const lengthNorm = Math.max(1, tokenize(text).length / 220);
  return hits / lengthNorm;
}

function scoreWords(doc, words) {
  const text = `${doc.title || ""} ${doc.text || ""}`.toLowerCase();
  const hits = words.reduce((sum, term) => sum + countPhrase(text, term), 0);
  return hits / Math.max(1, tokenize(text).length / 220);
}

function dominantTheme(doc) {
  return Object.keys(THEMES)
    .map((theme) => [theme, scoreTheme(doc, theme)])
    .sort((a, b) => b[1] - a[1])[0];
}

function normalizePercent(value, max) {
  if (!max) return 0;
  return Math.max(2, Math.round((value / max) * 100));
}

function filteredDocsFrom(docs) {
  const ticker = $("tickerFilter").value.trim().toLowerCase();
  const source = $("sourceFilter").value;
  const theme = $("themeFilter").value;
  const limit = Number($("docLimit").value || 120);
  return docs
    .filter((doc) => {
      const haystack = `${doc.ticker || ""} ${doc.title || ""} ${doc.text || ""} ${
        doc.organization || ""
      }`.toLowerCase();
      if (ticker && !haystack.includes(ticker)) return false;
      if (source !== "all" && doc.source_type !== source) return false;
      if (theme !== "all" && dominantTheme(doc)[0] !== theme) return false;
      return true;
    })
    .slice(0, limit);
}

function filteredCorpus() {
  return filteredDocsFrom(corpus);
}

function populateFilters() {
  const sources = [...new Set(corpus.map((doc) => doc.source_type).filter(Boolean))].sort();
  $("sourceFilter").innerHTML =
    '<option value="all">All sources</option>' +
    sources.map((source) => `<option value="${source}">${source}</option>`).join("");

  $("themeFilter").innerHTML =
    '<option value="all">All themes</option>' +
    Object.keys(THEMES).map((theme) => `<option value="${theme}">${theme}</option>`).join("");
}

function renderBars(target, entries, accent = "theme") {
  const max = Math.max(...entries.map(([, value]) => value), 0);
  target.innerHTML = entries
    .map(([label, value]) => {
      const width = normalizePercent(value, max);
      return `<div class="bar-row">
        <span class="bar-label">${label}</span>
        <span class="bar-track"><span class="bar-fill ${accent}" style="width:${width}%"></span></span>
        <span class="bar-value">${value.toFixed(1)}</span>
      </div>`;
    })
    .join("");
}

function summarizeCorpus(docs) {
  const themeScores = Object.keys(THEMES).map((theme) => [
    theme,
    docs.reduce((sum, doc) => sum + scoreTheme(doc, theme), 0),
  ]);
  themeScores.sort((a, b) => b[1] - a[1]);

  const sourceScores = [...new Set(docs.map((doc) => doc.source_type))].map((source) => [
    source,
    docs.filter((doc) => doc.source_type === source).length,
  ]);
  sourceScores.sort((a, b) => b[1] - a[1]);

  const risk = docs.reduce((sum, doc) => sum + scoreWords(doc, RISK_WORDS), 0);
  const positive = docs.reduce((sum, doc) => sum + scoreWords(doc, POSITIVE_WORDS), 0);
  const tension =
    sourceScores.length <= 1
      ? 0
      : Math.max(...sourceScores.map(([, value]) => value)) -
        Math.min(...sourceScores.map(([, value]) => value));

  return { themeScores, sourceScores, risk, positive, tension };
}

function estimateSyllables(word) {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!cleaned) return 0;
  const groups = cleaned.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

function readabilityScore(docs) {
  const text = docs.map((doc) => doc.text || "").join(" ");
  const words = tokenize(text);
  const sentenceCount = Math.max(1, sentences(text).length);
  const syllables = words.reduce((sum, word) => sum + estimateSyllables(word), 0);
  if (!words.length) return 0;
  return 206.835 - 1.015 * (words.length / sentenceCount) - 84.6 * (syllables / words.length);
}

function corpusDiagnostics(docs) {
  const sources = new Set(docs.map((doc) => doc.source_type));
  const tokens = docs.flatMap((doc) => tokenize(doc.text));
  const unique = new Set(tokens);
  const dated = docs
    .map((doc) => Date.parse(doc.date))
    .filter((value) => Number.isFinite(value))
    .sort((a, b) => b - a);
  const newest = dated.length ? new Date(dated[0]).toISOString().slice(0, 10) : "unknown";
  const diversity = tokens.length ? unique.size / tokens.length : 0;
  return {
    sourceCount: sources.size,
    tokenCount: tokens.length,
    diversity,
    readability: readabilityScore(docs),
    newest,
  };
}

function extractEntities(docs) {
  const stop = new Set([
    "The",
    "This",
    "That",
    "There",
    "And",
    "But",
    "For",
    "Other",
    "Total",
    "Item",
    "Speaker",
    "Mr",
    "Mrs",
    "Ms",
    "Madam Speaker",
    "United",
    "States",
    "Congressional",
    "Management",
    "Discussion",
    "Risk",
    "Factors",
  ]);
  const counts = new Map();
  const tickerCounts = new Map();
  for (const doc of docs) {
    for (const ticker of String(doc.ticker || "").split(/\s+/).filter(Boolean)) {
      tickerCounts.set(ticker, (tickerCounts.get(ticker) || 0) + 1);
    }
    const text = `${doc.title || ""} ${doc.organization || ""} ${doc.text || ""}`;
    const matches = text.match(/\b(?:[A-Z][a-z]+|[A-Z]{2,})(?:\s+(?:[A-Z][a-z]+|[A-Z]{2,}|of|and|&)){0,3}\b/g) || [];
    for (const raw of matches) {
      const entity = raw.trim().replace(/\s+/g, " ");
      if (entity.length < 3 || stop.has(entity) || /^\d+$/.test(entity)) continue;
      if (/\b(Mr|Mrs|Ms|Speaker|President|Chairman|Senator|Representative)\b$/.test(entity)) continue;
      if (/^(Mr|Mrs|Ms|Speaker|Madam Speaker|The|And|But|For)\b/.test(entity)) continue;
      if (entity.split(/\s+/).every((part) => stop.has(part))) continue;
      counts.set(entity, (counts.get(entity) || 0) + 1);
    }
  }
  const entities = [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16);
  const tickers = [...tickerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { entities, tickers };
}

function watchlistTerms() {
  return $("watchlistBox").value
    .split(",")
    .map((term) => term.trim())
    .filter(Boolean);
}

function watchlistSnippet(doc, term) {
  const hit =
    sentences(doc.text || "").find((sentence) => countPhrase(sentence, term) && sentence.length >= 40) ||
    representativeSentence(doc.text || "") ||
    doc.title ||
    "";
  return displayText(hit);
}

function summarizeWatchlist(docs) {
  return watchlistTerms()
    .map((term) => {
      const matches = docs
        .filter((doc) => countPhrase(`${doc.title || ""} ${doc.text || ""}`, term))
        .sort((a, b) => parsedDocTime(b) - parsedDocTime(a));
      const risk = matches.reduce((sum, doc) => sum + scoreWords(doc, RISK_WORDS), 0);
      const sources = [...new Set(matches.map((doc) => doc.source_type))].slice(0, 3);
      const latest = matches[0] || null;
      return {
        term,
        count: matches.length,
        risk,
        sources,
        latestDate: latest?.date || "",
        latestSource: latest?.source_type || "",
        latestTitle: latest?.title || "",
        latestUrl: latest?.source_url || "",
        snippet: latest ? watchlistSnippet(latest, term) : "",
      };
    })
    .sort((a, b) => b.count - a.count || b.risk - a.risk);
}

function splitSentences(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => sentence.length > 80 && sentence.length < 520);
}

function isUsableEvidenceSentence(sentence = "") {
  const text = sentence.trim();
  const lower = text.toLowerCase();
  if (!text || hasOldYearMention(text)) return false;
  if (/^(thank you|thanks|good morning|good afternoon|good evening|hello|welcome)\b/.test(lower)) return false;
  if (/\b(it is an honor|i am pleased|i'm pleased|pleased to be|great to be|joining us today)\b/.test(lower)) {
    return false;
  }
  if (/\b(click here|read more|subscribe|all rights reserved|cookie|privacy policy)\b/.test(lower)) return false;
  const signalTerms = [
    "ai",
    "antitrust",
    "benchmark",
    "capital",
    "chip",
    "competition",
    "compliance",
    "cost",
    "credit",
    "demand",
    "enforcement",
    "federal",
    "financial",
    "growth",
    "inflation",
    "investment",
    "market",
    "policy",
    "price",
    "pricing",
    "rate",
    "regulation",
    "risk",
    "semiconductor",
    "supply",
    "tariff",
    "trade",
  ];
  return signalTerms.some((term) => lower.includes(term));
}

function hasOldYearMention(text = "") {
  const minYear = new Date().getFullYear() - 1;
  return [...String(text).matchAll(/\b(19\d{2}|20\d{2})\b/g)].some((match) => Number(match[1]) < minYear);
}

function parsedDocTime(doc) {
  const value = Date.parse(doc.date || "");
  return Number.isFinite(value) ? value : 0;
}

function ageLabel(doc) {
  const time = parsedDocTime(doc);
  if (!time) return "undated";
  const days = Math.floor((Date.now() - time) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 14) return `${days} days ago`;
  return "older";
}

function isDemoPlaceholder(doc = {}) {
  const text = `${doc.id || ""} ${doc.title || ""} ${doc.source_url || ""} ${doc.text || ""}`.toLowerCase();
  return (
    text.includes("schema example") ||
    text.includes("paste or import") ||
    text.includes("user import")
  );
}

function freshestDocs(docs) {
  const usableDocs = docs.filter((doc) => !isDemoPlaceholder(doc));
  const dated = usableDocs.filter((doc) => parsedDocTime(doc));
  if (!dated.length) return usableDocs;
  const recent48h = dated.filter((doc) => Date.now() - parsedDocTime(doc) <= 2 * 86400000);
  if (recent48h.length) return recent48h;
  const recent14d = dated.filter((doc) => Date.now() - parsedDocTime(doc) <= 14 * 86400000);
  if (recent14d.length) return recent14d;
  return [];
}

function retrieveEvidence(docs, question = "") {
  const sourceDocs = freshestDocs(docs);
  const qTokens = new Set(tokenize(question));
  const rows = [];
  for (const doc of sourceDocs) {
    const [theme, themeScore] = dominantTheme(doc);
    const sentences = splitSentences(doc.text).filter(isUsableEvidenceSentence).slice(0, 12);
    for (const sentence of sentences) {
      const tokens = tokenize(sentence);
      const overlap = tokens.reduce((sum, token) => sum + (qTokens.has(token) ? 1 : 0), 0);
      const baseScore =
        overlap * 2 +
        scoreTheme({ ...doc, text: sentence }, theme) +
        scoreWords({ ...doc, text: sentence }, RISK_WORDS) * 0.4 +
        themeScore * 0.25 +
        Math.min(3, Math.max(0, 14 - ((Date.now() - parsedDocTime(doc)) / 86400000))) * 0.25;
      const score = baseScore * sourceReliabilityWeight(doc.source_type);
      rows.push({ doc, theme, sentence, score });
    }
  }
  const sorted = rows.sort((a, b) => b.score - a.score);
  const selected = [];
  const usedDocs = new Set();
  const usedSources = new Set();

  for (const row of sorted) {
    if (selected.length >= 12) break;
    if (usedSources.has(row.doc.source_type)) continue;
    selected.push(row);
    usedDocs.add(row.doc.id);
    usedSources.add(row.doc.source_type);
  }

  for (const row of sorted) {
    if (selected.length >= 12) break;
    if (usedDocs.has(row.doc.id)) continue;
    selected.push(row);
    usedDocs.add(row.doc.id);
  }

  for (const row of sorted) {
    if (selected.length >= 12) break;
    if (!selected.includes(row)) selected.push(row);
  }

  return orderEvidenceForAnswer(selected);
}

function orderEvidenceForAnswer(evidence) {
  const themeOrder = rankedEvidenceThemes(evidence).map((row) => row.theme);
  const order = new Map(themeOrder.map((theme, index) => [theme, index]));
  return [...evidence].sort(
    (a, b) =>
      (order.get(a.theme) ?? 99) - (order.get(b.theme) ?? 99) ||
      (b.score || 0) - (a.score || 0),
  );
}

function sourceRole(sourceType = "") {
  const source = sourceType.toLowerCase();
  if (/company|filing|executive|transcript|earnings/.test(source)) return "company";
  if (/regulator|federal register|ftc|doj|cftc|sec/.test(source)) return "regulator";
  if (/federal reserve|fed|research blog|ny fed/.test(source)) return "macro_research";
  if (/congress|senate|house|committee/.test(source)) return "policymaker";
  if (/news|media|gdelt/.test(source)) return "media";
  return "other";
}

function sourceRoleLabel(role = "") {
  return {
    company: "Company",
    regulator: "Regulators",
    macro_research: "Macro/research",
    policymaker: "Policy",
    media: "News",
    other: "Other",
  }[role] || "Other";
}

const SOURCE_ROLE_WEIGHTS = {
  regulator: 1.2,
  company: 1.15,
  macro_research: 1.1,
  policymaker: 1,
  media: 0.78,
  other: 0.72,
};

function sourceReliabilityWeight(sourceType = "") {
  return SOURCE_ROLE_WEIGHTS[sourceRole(sourceType)] || SOURCE_ROLE_WEIGHTS.other;
}

function evidenceWeight(item = {}) {
  return sourceReliabilityWeight((item.doc || item).source_type || "");
}

function sourceQualitySummary(items = []) {
  const roleCounts = new Map();
  let weighted = 0;
  let count = 0;
  let officialCount = 0;
  items.forEach((item) => {
    const doc = item.doc || item || {};
    if (!doc.source_type) return;
    const role = sourceRole(doc.source_type);
    count += 1;
    weighted += sourceReliabilityWeight(doc.source_type);
    roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
    if (["regulator", "company", "macro_research", "policymaker"].includes(role)) officialCount += 1;
  });
  const average = count ? weighted / count : 0;
  const officialShare = count ? officialCount / count : 0;
  const label = !count
    ? "No source quality signal"
    : officialShare >= 0.7 && average >= 1.05
      ? "official/research-heavy"
      : officialShare >= 0.4
        ? "mixed public-source"
        : "secondary-source-heavy";
  const topRoles = [...roleCounts.entries()]
    .sort((a, b) => b[1] - a[1] || sourceRoleLabel(a[0]).localeCompare(sourceRoleLabel(b[0])))
    .slice(0, 3)
    .map(([role, roleCount]) => `${sourceRoleLabel(role)} ${roleCount}`);
  return {
    label,
    average,
    officialShare,
    topRoles,
  };
}

function inferSourceProfile(doc = {}) {
  const source = `${doc.source_type || ""} ${doc.title || ""} ${doc.source_url || ""}`.toLowerCase();
  if (/video|caption|subtitle|youtube|vimeo|webvtt|srt/.test(source)) return "video_transcript";
  if (/executive|interview|transcript|earnings|call|ceo|cfo/.test(source)) return "executive_interview";
  if (/company|filing|10-k|10-q|8-k|sec filing|annual report/.test(source)) return "company_filing";
  if (/regulator|federal register|ftc|doj|cftc|sec|agency|rule|notice|enforcement/.test(source)) return "regulator_text";
  if (/congress|senate|house|committee|representative|senator/.test(source)) return "policymaker_speech";
  if (/federal reserve|fed|research blog|ny fed|liberty street|fred|macro/.test(source)) return "macro_research";
  if (/news|media|gdelt|reuters|bloomberg|wsj|financial times|nyt/.test(source)) return "news_report";
  if (/blog|commentary|opinion|substack|research/.test(source)) return "blog_or_commentary";
  return "generic_text";
}

function sourceProfileForDoc(doc = {}) {
  const profileKey = inferSourceProfile(doc);
  const profile = SOURCE_PROFILES[profileKey] || SOURCE_PROFILES.generic_text;
  return {
    profile_key: profileKey,
    label: profile.label,
    cleaning_strategy: profile.cleaning_strategy,
    signals_to_extract: profile.signals_to_extract,
    confidence_penalty: profile.confidence_penalty,
  };
}

function sourceProfilesForEvidence(evidence) {
  const seen = new Map();
  evidence.forEach(({ doc }) => {
    const profile = sourceProfileForDoc(doc);
    const key = `${profile.profile_key}:${doc.source_type || "Unknown"}`;
    if (!seen.has(key)) {
      seen.set(key, {
        ...profile,
        source_type: doc.source_type || "Unknown",
        examples: [],
        count: 0,
      });
    }
    const row = seen.get(key);
    row.count += 1;
    if (row.examples.length < 2) row.examples.push(doc.title || "Untitled");
  });
  return [...seen.values()].slice(0, 8);
}

function stanceProfile(text = "") {
  const lower = text.toLowerCase();
  const countAny = (terms) => terms.reduce((sum, term) => sum + (lower.includes(term) ? 1 : 0), 0);
  const risk = countAny(["risk", "uncertain", "volatility", "pressure", "challenge", "litigation", "shortage", "slowdown"]);
  const opportunity = countAny(["growth", "opportunity", "strong", "demand", "investment", "benefit", "innovation", "resilient"]);
  const enforcement = countAny(["rule", "regulation", "antitrust", "compliance", "investigation", "enforcement", "proposed"]);
  const discipline = countAny(["margin", "cost", "efficiency", "discipline", "roi", "utilization", "pricing"]);
  return { risk, opportunity, enforcement, discipline };
}

function conflictOverlap(left, right) {
  const stop = new Set([
    "this",
    "that",
    "and",
    "the",
    "for",
    "not",
    "are",
    "was",
    "were",
    "has",
    "had",
    "but",
    "our",
    "you",
    "they",
    "them",
    "into",
    "also",
    "only",
    "more",
    "with",
    "from",
    "have",
    "will",
    "which",
    "their",
    "there",
    "these",
    "those",
    "subject",
    "within",
    "source",
    "statement",
    "statements",
    "forward",
    "looking",
  ]);
  const leftTokens = new Set(tokenize(`${left.doc.title || ""} ${left.sentence || ""}`).filter((token) => !stop.has(token)));
  const rightTokens = tokenize(`${right.doc.title || ""} ${right.sentence || ""}`).filter((token) => !stop.has(token));
  return rightTokens.reduce((sum, token) => sum + (leftTokens.has(token) ? 1 : 0), 0);
}

function hasNamedAnchor(left, right) {
  const anchorPattern = /\b[A-Z][A-Za-z0-9&.-]{2,}(?:\s+[A-Z][A-Za-z0-9&.-]{2,}){0,2}\b/g;
  const leftAnchors = new Set(`${left.doc.title || ""} ${left.sentence || ""}`.match(anchorPattern) || []);
  const rightAnchors = `${right.doc.title || ""} ${right.sentence || ""}`.match(anchorPattern) || [];
  return rightAnchors.some((anchor) => leftAnchors.has(anchor));
}

function hasOpposedFraming(left, right) {
  const leftConstructive = left.stance.opportunity > left.stance.risk + left.stance.enforcement;
  const rightRisk = right.stance.risk + right.stance.enforcement + right.stance.discipline > right.stance.opportunity;
  const leftRisk = left.stance.risk + left.stance.enforcement + left.stance.discipline > left.stance.opportunity;
  const rightConstructive = right.stance.opportunity > right.stance.risk + right.stance.enforcement;
  return (leftConstructive && rightRisk) || (leftRisk && rightConstructive);
}

function isRelevantConflict(left, right) {
  return conflictOverlap(left, right) >= 2 && hasNamedAnchor(left, right) && hasOpposedFraming(left, right);
}

function detectSourceConflicts(evidence) {
  const grouped = new Map();
  evidence.forEach((item, index) => {
    const key = item.theme || "Unknown";
    const role = sourceRole(item.doc.source_type);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push({
      ...item,
      evidence_index: index + 1,
      role,
      stance: stanceProfile(`${item.doc.title || ""} ${item.sentence || ""}`),
    });
  });

  const conflicts = [];
  for (const [theme, rows] of grouped.entries()) {
    const company = rows.find((row) => row.role === "company");
    const regulator = rows.find((row) => row.role === "regulator" || row.role === "policymaker");
    const macro = rows.find((row) => row.role === "macro_research");
    const media = rows.find((row) => row.role === "media");
    if (company && regulator && isRelevantConflict(company, regulator)) {
      const companyConstructive = company.stance.opportunity >= company.stance.risk;
      const regulatorRisk = regulator.stance.enforcement + regulator.stance.risk > 0;
      if (companyConstructive || regulatorRisk) {
        conflicts.push({
          theme,
          conflict_type: "company_vs_public_authority_framing_gap",
          source_groups: [company.doc.source_type, regulator.doc.source_type],
          signal: "Company-facing language and public-authority language appear to frame the same anchored topic differently.",
          company_side: company.sentence.slice(0, 260),
          public_authority_side: regulator.sentence.slice(0, 260),
          evidence_index: [company.evidence_index, regulator.evidence_index],
          confidence: "low_to_medium",
          what_to_check_next: "Compare full filing language, regulator release context, and any executive transcript on the same theme.",
        });
      }
    }
    if (macro && (company || media)) {
      const other = company || media;
      const macroRisk =
        isRelevantConflict(macro, other) &&
        macro.stance.risk + macro.stance.discipline > other.stance.risk + other.stance.discipline;
      if (macroRisk) {
        conflicts.push({
          theme,
          conflict_type: "macro_risk_vs_market_story_framing_gap",
          source_groups: [macro.doc.source_type, other.doc.source_type],
          signal: "Macro or research language appears more cautious than market-facing language on the same anchored topic.",
          cautious_side: macro.sentence.slice(0, 260),
          comparison_side: other.sentence.slice(0, 260),
          evidence_index: [macro.evidence_index, other.evidence_index],
          confidence: "low",
          what_to_check_next: "Look for newer speeches, research posts, filings, and news that repeat the same caution terms.",
        });
      }
    }
  }
  return conflicts.slice(0, 5);
}

function classifyQuestionIntent(question = "") {
  const lower = question.toLowerCase();
  if (/\b(contradict|contradiction|conflict|disagree|tension|mismatch)\b/.test(lower)) {
    return "source_conflict_check";
  }
  if (/\b(sec|ftc|doj|cftc|regulat\w*|antitrust|congress|senate|house|policy|law|rule|rules)\b/.test(lower)) {
    return "policy_and_regulatory_read";
  }
  if (/\b(rate|rates|inflation|fed|treasury|yield|yields|liquidity|credit|macro)\b/.test(lower)) {
    return "macro_narrative_read";
  }
  if (/\b(company|filing|earnings|management|executive|ceo|cfo|margin|revenue|demand)\b/.test(lower)) {
    return "company_language_read";
  }
  if (/\b(ai|chip|semiconductor|gpu|data center|tariff|trade|import|export|supply chain|industrial policy|manufacturing)\b/.test(lower)) {
    return "sector_theme_read";
  }
  return "broad_market_narrative_scan";
}

function keyQuestionTerms(question = "") {
  const stop = new Set([
    "what",
    "the",
    "and",
    "for",
    "are",
    "was",
    "which",
    "where",
    "when",
    "does",
    "from",
    "into",
    "about",
    "changed",
    "change",
    "market",
    "narrative",
    "today",
    "daily",
    "across",
    "analysis",
    "analyze",
    "public",
    "source",
    "sources",
  ]);
  return [...new Set(tokenize(question).filter((token) => !stop.has(token)))].slice(0, 8);
}

function buildAnalysisPlan(question, evidence, sourceConflicts) {
  const sourceTypes = [...new Set(evidence.map((item) => item.doc.source_type).filter(Boolean))];
  const sourceProfiles = sourceProfilesForEvidence(evidence);
  const themes = [...new Set(evidence.map((item) => item.theme).filter(Boolean))];
  const focusTerms = keyQuestionTerms(question);
  const evidenceCount = evidence.length;
  const sourceCount = sourceTypes.length;
  const conflictCount = sourceConflicts.length;
  const steps = [
    "Classify the question into a narrow text-analysis intent.",
    "Retrieve passages from public sources and keep evidence indexes stable.",
    "Compare company, regulator, policymaker, macro research, and media framing.",
    "Separate direct claims from implied narrative signals.",
    "Return missing evidence and confidence limits before any conclusion.",
  ];
  const answerLimits = [
    "No trading recommendation, price target, return forecast, or portfolio instruction.",
    "No claim should be stronger than the retrieved evidence.",
  ];
  if (evidenceCount < 6) answerLimits.push("Evidence set is thin; confidence should stay low.");
  if (sourceCount < 3) answerLimits.push("Source coverage is narrow; compare more source groups before making a stronger read.");
  if (!conflictCount) answerLimits.push("No strong precomputed source conflict was found; treat disagreement language cautiously.");
  return {
    intent: classifyQuestionIntent(question),
    focus_terms: focusTerms,
    evidence_count: evidenceCount,
    source_count: sourceCount,
    source_groups: sourceTypes,
    source_profiles: sourceProfiles.map((profile) => ({
      profile_key: profile.profile_key,
      source_type: profile.source_type,
      confidence_penalty: profile.confidence_penalty,
    })),
    themes: themes.slice(0, 5),
    source_conflict_count: conflictCount,
    steps,
    answer_limits: answerLimits,
  };
}

function normalizeList(value) {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null || value === "") return [];
  return [value];
}

function evidenceFallbackRead(evidence, plan) {
  const ranked = rankedEvidenceThemes(evidence);
  const lead = ranked[0];
  const quality = sourceQualitySummary(evidence);
  if (lead) {
    const breadth = lead.sourceTypes.length;
    const groupLabel = breadth === 1 ? "source group" : "source groups";
    const date = isoDateFromTime(parsedDocTime(lead.example.doc)) || lead.example.doc.date || "an unknown date";
    if (lead.count >= 3 || breadth >= 2) {
      return `The strongest supported thread is ${lead.theme}: ${lead.count} retrieved passages across ${breadth} ${groupLabel}; evidence quality is ${quality.label}, led by ${lead.example.doc.source_type || "a public source"} on ${date}.`;
    }
    return `The source set is mixed; the clearest single thread is ${lead.theme}, led by ${lead.example.doc.source_type || "a public source"} on ${date}, but it needs more cross-source repetition before becoming a strong read.`;
  }
  return "The current sources do not provide enough usable evidence for a strong narrative read.";
}

function rankedEvidenceThemes(evidence) {
  const byTheme = new Map();
  evidence.forEach((item) => {
    const theme = item.theme || "Unclassified";
    if (!byTheme.has(theme)) {
      byTheme.set(theme, { theme, count: 0, weighted: 0, sourceTypes: new Set(), example: item });
    }
    const row = byTheme.get(theme);
    row.count += 1;
    row.weighted += evidenceWeight(item);
    if (item.doc?.source_type) row.sourceTypes.add(item.doc.source_type);
    if ((item.score || 0) > (row.example.score || 0)) row.example = item;
  });
  return [...byTheme.values()]
    .map((row) => ({ ...row, weighted: Number(row.weighted.toFixed(2)), sourceTypes: [...row.sourceTypes] }))
    .sort((a, b) => b.weighted - a.weighted || b.count - a.count || b.sourceTypes.length - a.sourceTypes.length || (b.example.score || 0) - (a.example.score || 0));
}

function evidenceSourceLine(item) {
  const doc = item?.doc || item || {};
  const date = isoDateFromTime(parsedDocTime(doc)) || doc.date;
  return [date, doc.source_type, doc.title].filter(Boolean).join(" | ");
}

function evidenceDateRange(evidence) {
  const dates = evidence
    .map((item) => parsedDocTime(item.doc || item))
    .filter(Boolean)
    .sort((a, b) => a - b);
  if (!dates.length) return "No dates";
  const first = isoDateFromTime(dates[0]);
  const last = isoDateFromTime(dates[dates.length - 1]);
  if (first === last) return first;
  return `${first} to ${last}`;
}

function normalizeEvidenceBoundItem(item, evidence, fallbackIndex) {
  if (!item || typeof item !== "object") return item;
  const normalized = { ...item };
  if (!normalized.evidence_index && fallbackIndex <= evidence.length) normalized.evidence_index = fallbackIndex;
  const index = Number(normalized.evidence_index || 0);
  const source = index > 0 ? evidence[index - 1] : null;
  if (source) {
    normalized.source = normalized.source || evidenceSourceLine(source);
    normalized.source_type = normalized.source_type || source.doc.source_type;
    normalized.title = normalized.title || source.doc.title;
    normalized.date = normalized.date || source.doc.date;
  }
  return normalized;
}

function evidenceClaims(evidence) {
  return evidence.slice(0, 6).map((item, index) => ({
    claim: item.sentence.slice(0, 420),
    source: evidenceSourceLine(item),
    source_type: item.doc.source_type,
    title: item.doc.title,
    date: item.doc.date,
    evidence_index: index + 1,
  }));
}

function normalizeAnalystJson(analysis, plan, evidence, sourceConflicts) {
  const normalized = analysis && typeof analysis === "object" ? { ...analysis } : {};
  const arrayFields = [
    "explicit_claims",
    "implicit_signals",
    "source_conflicts",
    "source_tensions",
    "contradictions",
    "narrative_shifts",
    "risk_flags",
    "opportunity_signals",
    "speaker_incentives",
    "hedging_language",
    "missing_evidence",
    "watch_items",
    "source_reliability",
    "market_relevance",
    "evidence_citations",
  ];
  normalized.question_intent = ALLOWED_INTENTS.has(normalized.question_intent)
    ? normalized.question_intent
    : plan.intent;
  normalized.analysis_plan = normalized.analysis_plan && typeof normalized.analysis_plan === "object"
    ? { ...plan, ...normalized.analysis_plan }
    : plan;
  arrayFields.forEach((field) => {
    normalized[field] = normalizeList(normalized[field]);
  });
  const hasModelClaims = normalized.explicit_claims.length > 0;
  if (!normalized.source_conflicts.length) normalized.source_conflicts = sourceConflicts;
  if (!normalized.source_profiles.length) normalized.source_profiles = sourceProfilesForEvidence(evidence);
  if (
    evidence.length &&
    (!normalized.executive_read ||
      !hasModelClaims ||
      /^This brief is based on today's public sources/i.test(String(normalized.executive_read)))
  ) {
    normalized.executive_read = evidenceFallbackRead(evidence, plan);
  }
  if (!normalized.explicit_claims.length && evidence.length) {
    normalized.explicit_claims = evidenceClaims(evidence);
  }
  normalized.explicit_claims = normalized.explicit_claims.map((item, index) =>
    normalizeEvidenceBoundItem(item, evidence, index + 1),
  );
  if (!normalized.implicit_signals.length && evidence.length) {
    normalized.implicit_signals = [
      {
        signal: "Narrative concentration is visible, but it is an interpretation rather than a direct source claim.",
        support: `Top themes: ${(plan.themes || []).slice(0, 3).join(", ") || "current evidence set"}.`,
        evidence_index: 1,
      },
      {
        signal: "Source breadth affects confidence more than any single passage.",
        support: `Evidence spans ${plan.source_count || 0} source group(s): ${(plan.source_groups || []).join(", ") || "current corpus"}.`,
        evidence_index: evidence.length > 1 ? 2 : 1,
      },
    ];
  }
  normalized.implicit_signals = normalized.implicit_signals.map((item, index) =>
    normalizeEvidenceBoundItem(item, evidence, Math.min(index + 1, evidence.length)),
  );
  if (!normalized.watch_items.length) {
    normalized.watch_items = [
      "New public filings or agency releases that repeat the same terms",
      "Whether the same theme appears across more than one source group",
      "Any shift from confident language to hedged or risk-heavy wording",
    ];
  }
  if (!normalized.confidence || typeof normalized.confidence !== "object") {
    normalized.confidence = {
      level: "low",
      reason: "Confidence is low because the read depends on limited retrieved evidence and source-group coverage.",
    };
  }
  if (!normalized.confidence.level) normalized.confidence.level = "low";
  if (!normalized.confidence.reason) {
    normalized.confidence.reason = `Based on ${evidence.length} retrieved passages across ${plan.source_count} source groups.`;
  }
  if (plan.evidence_count < 6 && !normalized.missing_evidence.some((item) => String(item).includes("thin"))) {
    normalized.missing_evidence.push("Evidence set is thin; treat the result as a first-pass read.");
  }
  if (plan.source_count < 3 && !normalized.missing_evidence.some((item) => String(item).includes("Source coverage"))) {
    normalized.missing_evidence.push("Source coverage is narrow; add more source groups before relying on a stronger conclusion.");
  }
  if (!normalized.evidence_citations.length) {
    normalized.evidence_citations = evidence.slice(0, 8).map((item, index) => ({
      evidence_index: index + 1,
      source_type: item.doc.source_type,
      title: item.doc.title,
      date: item.doc.date,
      url: item.doc.source_url,
    }));
  }
  if (
    evidence.length &&
    (!normalized.executive_read ||
      /^This brief is based on today's public sources/i.test(String(normalized.executive_read)) ||
      /public sources mostly point to/i.test(String(normalized.executive_read)))
  ) {
    normalized.executive_read = evidenceFallbackRead(evidence, plan);
  }
  return normalized;
}

function renderBrief(docs, evidence) {
  if (!docs.length) {
    $("briefOutput").innerHTML = "<p>Load or import text to generate a research brief.</p>";
    $("analystOutput").innerHTML = "";
    return;
  }
  const { themeScores, risk, positive } = summarizeCorpus(docs);
  const top = themeScores.slice(0, 3).map(([theme]) => theme);
  const tone =
    risk > positive * 1.25
      ? "risk-heavy"
      : positive > risk * 1.25
        ? "constructive"
        : "mixed";
  const sourceList = [...new Set(evidence.slice(0, 6).map((item) => item.doc.source_type))].join(
    ", ",
  );
  const bullets = evidence
    .slice(0, 5)
    .map(
      (item) =>
        `<li><strong>${item.theme}</strong>: ${escapeHtml(item.sentence)} <em>(${escapeHtml(
          item.doc.source_type,
        )}, ${escapeHtml(item.doc.title || "Untitled")})</em></li>`,
    )
    .join("");

  $("briefOutput").innerHTML = `
    <p><strong>Current read:</strong> The loaded corpus is ${tone}. The leading narrative themes are ${top.join(
      ", ",
    )}. Evidence is concentrated in ${sourceList || "the loaded sources"}.</p>
    <p><strong>Research boundary:</strong> This is a text-based narrative summary, not a forecast or trading recommendation.</p>
    <ul>${bullets}</ul>
  `;
  $("analystOutput").innerHTML = "";
  renderCitationAudit(evidence);
}

function createLocalAnalystJson(docs, evidence) {
  const summary = summarizeCorpus(docs);
  const sourceConflicts = detectSourceConflicts(evidence);
  const sourceProfiles = sourceProfilesForEvidence(evidence);
  const plan = buildAnalysisPlan($("questionBox").value, evidence, sourceConflicts);
  const sourceCounts = new Map();
  const themeCounts = new Map();
  const riskTerms = ["risk", "uncertain", "volatility", "pressure", "challenge", "regulation", "tariff", "investigation", "shortage", "import", "customs"];
  const hedgeTerms = ["may", "could", "might", "monitor", "uncertain", "expects", "subject to", "approximately", "likely"];

  evidence.forEach((item) => {
    sourceCounts.set(item.doc.source_type, (sourceCounts.get(item.doc.source_type) || 0) + 1);
    themeCounts.set(item.theme, (themeCounts.get(item.theme) || 0) + 1);
  });

  const topSources = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topThemes = [...themeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sourceQuality = sourceQualitySummary(evidence);
  const riskFlags = [];
  const hedgingLanguage = [];

  evidence.forEach((item, index) => {
    const sentence = item.sentence || "";
    const lower = sentence.toLowerCase();
    if (riskTerms.some((term) => lower.includes(term))) {
      riskFlags.push({
        risk: sentence.slice(0, 260),
        why_it_matters: "This wording raises uncertainty, regulatory, operational, or policy salience.",
        evidence_index: index + 1,
      });
    }
    if (hedgeTerms.some((term) => lower.includes(term))) {
      hedgingLanguage.push({
        phrase: sentence.slice(0, 260),
        interpretation: "The source leaves room for uncertainty or avoids a firm directional claim.",
        evidence_index: index + 1,
      });
    }
  });

  return {
    question_intent: plan.intent,
    analysis_plan: plan,
    executive_read: evidenceFallbackRead(evidence, plan),
    explicit_claims: evidence.slice(0, 6).map((item, index) => ({
      claim: item.sentence.slice(0, 420),
      source: evidenceSourceLine(item),
      source_type: item.doc.source_type,
      title: item.doc.title,
      date: item.doc.date,
      evidence_index: index + 1,
    })),
    implicit_signals: [
      {
        signal: "Narrative concentration may indicate that the issue is becoming more salient across public documents.",
        support: topThemes.map(([theme, count]) => `${theme}: ${count}`).join("; "),
        evidence_index: evidence.length ? 1 : null,
      },
      {
        signal: "Cross-source repetition is more meaningful when filings, regulators, and policymakers use similar language.",
        support: topSources.map(([source, count]) => `${source}: ${count}`).join("; "),
        evidence_index: evidence.length > 1 ? 2 : null,
      },
    ],
    source_profiles: sourceProfiles,
    source_tensions: [
      {
        tension: "Company, policymaker, regulator, and media sources can describe the same topic with different incentives and legal constraints.",
        source_groups: topSources.map(([source]) => source),
        what_to_check_next: "Compare whether official filings use risk language while public commentary uses opportunity or policy framing.",
      },
    ],
    source_conflicts: sourceConflicts,
    contradictions: [],
    narrative_shifts: [
      {
        shift: "Current evidence should be compared against future documents for changes in wording, certainty, named actors, and repeated risk terms.",
        evidence_index: evidence.length ? 1 : null,
      },
    ],
    risk_flags: riskFlags.slice(0, 6),
    opportunity_signals: summary.positive > summary.risk
      ? [{
          signal: "Constructive language is currently stronger than risk language in the loaded corpus.",
          caveat: "Positive tone alone does not imply market upside.",
        }]
      : [],
    speaker_incentives: topSources.map(([source]) => ({
      source_group: source,
      possible_incentive: "This source group may emphasize facts that fit its institutional role, disclosure duty, policy goal, or audience.",
    })),
    hedging_language: hedgingLanguage.slice(0, 6),
    missing_evidence: [
      "This evidence does not by itself prove company fundamentals, price impact, or causality.",
      "A stronger read needs more time history, direct transcripts, full filings, and source-group comparison.",
    ],
    watch_items: [
      "New SEC 8-K, 10-Q, and risk-factor language",
      "Regulator releases that reuse the same terms",
      "Executive interviews or earnings calls that shift from confident to hedged wording",
      "Policy speeches, committee statements, or agency blogs that name the same sector",
    ],
    source_reliability: topSources.map(([source, count]) => ({
      source_group: source,
      evidence_count: count,
      source_quality: sourceQuality.label,
      reliability_note: "Primary and official sources are stronger for attribution; news and commentary are useful context but weaker evidence.",
    })),
    market_relevance: [
      {
        channel: "Narrative risk",
        relevance: "Public language can reveal which risks, sectors, or policy questions are becoming more visible.",
      },
      {
        channel: "Information timing",
        relevance: "Fresh public text can help build a watchlist before the same themes are widely summarized elsewhere.",
      },
    ],
    confidence: {
      level: evidence.length >= 8 && topSources.length >= 3 && sourceQuality.average >= 0.95 ? "medium" : "low",
      reason: `Based on ${evidence.length} retrieved passages, ${topSources.length} source groups, ${sourceQuality.label} source quality, ${sourceConflicts.length} source conflict signals, and transparent local NLP rules.`,
    },
    evidence_citations: evidence.slice(0, 8).map((item, index) => ({
      evidence_index: index + 1,
      source_type: item.doc.source_type,
      title: item.doc.title,
      date: item.doc.date,
      url: item.doc.source_url,
    })),
  };
}

function renderAnalystOutput(analysis, evidenceForOutput = activeEvidence) {
  if (!analysis || typeof analysis !== "object") {
    $("analystOutput").innerHTML = "";
    return;
  }
  const userLabels = {
    claim: "Point",
    signal: "Read",
    risk: "Concern",
    phrase: "Wording",
    tension: "Difference",
    note: "Note",
    source_type: "Source",
    title: "Title",
    source_group: "Source",
    possible_incentive: "Why it may sound this way",
    evidence_index: "Source note",
    source: "Source",
    date: "Date",
    support: "Support",
    why_it_matters: "Why it matters",
    what_to_check_next: "Check next",
  };
  const humanLabel = (key) => userLabels[key] || key.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const compactText = (value) => {
    if (Array.isArray(value)) return value.map(displayText).join(", ");
    if (value && typeof value === "object") {
      return Object.entries(value)
        .filter(([key]) => !["evidence_index", "source_profile"].includes(key))
        .map(([key, itemValue]) => `${humanLabel(key)}: ${
          Array.isArray(itemValue) ? itemValue.map(displayText).join(", ") : displayText(itemValue)
        }`)
        .join(" | ");
    }
    return displayText(value);
  };
  const renderObject = (item) => {
    const evidenceIndex = item.evidence_index ? `<span class="evidence-tag">Source ${escapeHtml(item.evidence_index)}</span>` : "";
    const hiddenWhenSourceLineExists = item.source ? new Set(["source_type", "title", "date"]) : new Set();
    const rows = Object.entries(item)
      .filter(([key]) => !["evidence_index", "source_profile"].includes(key) && !hiddenWhenSourceLineExists.has(key))
      .map(([key, value]) => `<div class="analyst-kv">
        <span>${escapeHtml(humanLabel(key))}</span>
        <strong>${escapeHtml(compactText(value))}</strong>
      </div>`)
      .join("");
    return `${evidenceIndex}${rows}`;
  };
  const renderMemoItems = (items, fallback, limit = 3) => {
    const values = Array.isArray(items) ? items.slice(0, limit) : [];
    if (!values.length) return `<p class="empty-note">${escapeHtml(fallback)}</p>`;
    return `<ul>${values
      .map((item) => `<li>${item && typeof item === "object" ? renderObject(item) : escapeHtml(displayText(item))}</li>`)
      .join("")}</ul>`;
  };
  const contradictionCount = Array.isArray(analysis.contradictions) ? analysis.contradictions.length : 0;
  const conflictCount = Array.isArray(analysis.source_conflicts) ? analysis.source_conflicts.length : 0;
  const riskCount = Array.isArray(analysis.risk_flags) ? analysis.risk_flags.length : 0;
  const watchCount = Array.isArray(analysis.watch_items) ? analysis.watch_items.length : 0;
  const plan = analysis.analysis_plan || {};
  const sourceCount = plan.source_count || 0;
  const sourceQuality = sourceQualitySummary(evidenceForOutput);
  const sourceQualityText = sourceQuality.topRoles.length
    ? `${sourceQuality.label}; ${sourceQuality.topRoles.join(", ")}`
    : sourceQuality.label;
  const confidenceText = analysis.confidence?.level || "limited";
  const rawConfidenceReason = displayText(analysis.confidence?.reason || "");
  const confidenceReason = /model did not return|relay lowered|app lowered/i.test(rawConfidenceReason)
    ? `Confidence is ${confidenceText} because the answer uses ${plan.evidence_count || 0} retrieved passages across ${
        sourceCount || "several"
      } source groups.`
    : rawConfidenceReason;
  const citations = Array.isArray(analysis.evidence_citations) ? analysis.evidence_citations : [];

  $("briefOutput").innerHTML = `
    <p><strong>Answer:</strong> ${escapeHtml(displayText(analysis.executive_read || "The brief is ready."))}</p>
    <p><strong>Evidence base:</strong> ${escapeHtml(plan.evidence_count || 0)} passages, ${escapeHtml(
      sourceCount || "several",
    )} source groups, ${escapeHtml(evidenceDateRange(evidenceForOutput))}. Source quality: ${escapeHtml(sourceQualityText)}. ${escapeHtml(confidenceReason)}</p>
    <p><strong>Boundary:</strong> Public-language read only. No price forecast, trade call, or portfolio instruction.</p>
  `;
  $("analystOutput").innerHTML = `
    <div class="memo-strip">
      <div><span>Confidence</span><strong>${escapeHtml(confidenceText)}</strong></div>
      <div><span>Sources checked</span><strong>${escapeHtml(sourceCount || "several")}</strong></div>
      <div><span>Concerns</span><strong>${riskCount}</strong></div>
      <div><span>Differences</span><strong>${conflictCount + contradictionCount}</strong></div>
      <div><span>Watch next</span><strong>${watchCount}</strong></div>
    </div>
    <section class="analyst-section highlight">
      <h3>Direct evidence</h3>
      ${renderMemoItems(analysis.explicit_claims, "No clear new claim stood out in the current sources.", 3)}
    </section>
    <section class="analyst-section highlight">
      <h3>Interpretation</h3>
      ${renderMemoItems(analysis.implicit_signals, "The current sources do not support a strong takeaway yet.", 3)}
    </section>
    <section class="analyst-section">
      <h3>Where people sound different</h3>
      ${renderMemoItems(
        conflictCount ? analysis.source_conflicts : (contradictionCount ? analysis.contradictions : analysis.source_tensions),
        "No clear disagreement stood out today.",
        3,
      )}
    </section>
    <section class="analyst-section">
      <h3>Concerns and open questions</h3>
      ${renderMemoItems([...(analysis.risk_flags || []).slice(0, 2), ...(analysis.missing_evidence || []).slice(0, 2)], "No major concern stood out in the current sources.", 4)}
    </section>
    <section class="analyst-section">
      <h3>What to watch next</h3>
      ${renderMemoItems(analysis.watch_items, "No specific follow-up item stood out today.", 4)}
    </section>
    <section class="analyst-section">
      <h3>Evidence references</h3>
      ${renderMemoItems(citations, "No evidence references were returned.", 4)}
    </section>
  `;
}

function showStatus(message) {
  $("lastUpdated").textContent = message;
  if ($("analysisStatus")) $("analysisStatus").textContent = message;
}

async function checkRelayHealth() {
  try {
    const response = await fetch(LLM_HEALTH_ENDPOINT);
    if (!response.ok) throw new Error(`Relay health returned ${response.status}`);
    const payload = await response.json();
    const primary = payload.providers?.[0] || "local";
    showStatus(payload.provider_ready ? "Ready for today's brief." : "Ready with built-in analysis.");
  } catch {
    showStatus("Ready with built-in analysis.");
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function displayText(value) {
  return String(value || "")
    .replace(/_+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function renderEvidence(evidence) {
  activeEvidence = evidence;
  $("evidenceRows").innerHTML = evidence
    .map(({ doc, theme, sentence }) => {
      const url = doc.source_url && doc.source_url.startsWith("http")
        ? `<a href="${escapeHtml(doc.source_url)}" target="_blank" rel="noreferrer">open</a>`
        : escapeHtml(doc.source_url || "");
      return `<tr>
        <td>${escapeHtml(doc.source_type)}<br>${url}</td>
        <td>${escapeHtml(doc.date || "")}<br><span class="age-chip ${ageLabel(doc) === "older" ? "old" : ""}">${escapeHtml(ageLabel(doc))}</span></td>
        <td>${escapeHtml(doc.title || "")}</td>
        <td><span class="theme-chip">${escapeHtml(theme)}</span></td>
        <td>${escapeHtml(sentence)}</td>
      </tr>`;
    })
    .join("");
}

function renderCitationAudit(evidence) {
  const uniqueDocs = new Set(evidence.map((item) => item.doc.id));
  const sourceTypes = new Set(evidence.map((item) => item.doc.source_type));
  const withUrls = evidence.filter((item) => item.doc.source_url).length;
  $("citationAudit").innerHTML = `
    <span>${evidence.length} passages</span>
    <span>${uniqueDocs.size} documents</span>
    <span>${sourceTypes.size} source types</span>
    <span>${withUrls}/${evidence.length} source refs</span>
  `;
}

function formatSourceTypes(items) {
  const sources = [...new Set(items.map((item) => item.doc?.source_type || item.source_type).filter(Boolean))];
  if (!sources.length) return "No sources";
  if (sources.length <= 3) return sources.join(", ");
  return `${sources.slice(0, 3).join(", ")} +${sources.length - 3}`;
}

function freshnessLabel(items) {
  const times = items
    .map((item) => parsedDocTime(item.doc || item))
    .filter(Boolean)
    .sort((a, b) => b - a);
  if (!times.length) return "No date";
  return new Date(times[0]).toISOString().slice(0, 10);
}

function latestDocTime(items) {
  return items
    .map((item) => parsedDocTime(item.doc || item))
    .filter(Boolean)
    .sort((a, b) => b - a)[0] || 0;
}

function isoDateFromTime(time) {
  return time ? new Date(time).toISOString().slice(0, 10) : "";
}

function currentMarketIsoDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

const MARKET_HOLIDAYS_2026 = {
  "2026-01-01": "New Year's Day",
  "2026-01-19": "Martin Luther King Jr. Day",
  "2026-02-16": "Washington's Birthday",
  "2026-04-03": "Good Friday",
  "2026-05-25": "Memorial Day",
  "2026-06-19": "Juneteenth",
  "2026-07-03": "Independence Day observed",
  "2026-09-07": "Labor Day",
  "2026-11-26": "Thanksgiving Day",
  "2026-12-25": "Christmas Day",
};

function marketSessionForToday() {
  const now = new Date();
  const iso = currentMarketIsoDate();
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
  }).format(now);
  if (MARKET_HOLIDAYS_2026[iso]) {
    return {
      label: "Closed today",
      detail: `U.S. equity markets are closed for ${MARKET_HOLIDAYS_2026[iso]}.`,
      isClosed: true,
    };
  }
  if (day === "Sat" || day === "Sun") {
    return {
      label: "Weekend",
      detail: "U.S. equity markets are normally closed on weekends.",
      isClosed: true,
    };
  }
  return {
    label: "Regular session day",
    detail: "Use live source freshness before treating this as a same-day market-news brief.",
    isClosed: false,
  };
}

function renderFreshnessGuard(docs, evidence) {
  if (!$("freshnessGuard")) return;
  const items = evidence.length ? evidence : docs;
  const latest = latestDocTime(items);
  const latestIso = isoDateFromTime(latest);
  const today = Date.parse(`${currentMarketIsoDate()}T00:00:00Z`);
  const latestDay = latest ? Date.parse(`${latestIso}T00:00:00Z`) : 0;
  const ageDays = latestDay ? Math.max(0, Math.round((today - latestDay) / 86400000)) : null;
  const session = marketSessionForToday();
  const gapLabel =
    ageDays === null
      ? "No dated evidence"
      : ageDays === 0
        ? "Same-day evidence"
        : ageDays <= 2
          ? `${ageDays} day freshness gap`
          : `${ageDays} day freshness gap`;
  const boundary =
    ageDays === null
      ? "This brief needs dated evidence before it can be treated as current."
      : ageDays > 2
        ? "Read as a public-text narrative brief, not a complete same-day market-news brief."
        : "Fresh enough for a current public-text read; still not a trading signal.";
  const statusClass = session.isClosed || (ageDays !== null && ageDays > 2) ? "limited" : "current";

  $("freshnessGuard").innerHTML = `
    <div class="freshness-head ${statusClass}">
      <span>Market session</span>
      <strong>${escapeHtml(session.label)}</strong>
      <small>${escapeHtml(session.detail)}</small>
    </div>
    <div>
      <span>Latest evidence</span>
      <strong>${escapeHtml(latestIso || "No date")}</strong>
      <small>${escapeHtml(gapLabel)}</small>
    </div>
    <div>
      <span>Reading boundary</span>
      <strong>${escapeHtml(ageDays !== null && ageDays <= 2 ? "Current text read" : "Limited freshness")}</strong>
      <small>${escapeHtml(boundary)}</small>
    </div>
  `;
}

function representativeSentence(text = "") {
  return (
    sentences(text).find((sentence) => {
      const cleaned = sentence.replace(/\s+/g, " ").trim();
      return cleaned.length >= 25 && !/^(mr|mrs|ms|dr|sen|rep|chairman|speaker)\.?$/i.test(cleaned);
    }) || ""
  );
}

function docKey(doc) {
  return doc.id || doc.source_url || `${doc.title || ""}-${doc.date || ""}`;
}

function compactSnapshotDoc(doc) {
  return {
    id: doc.id || "",
    date: doc.date || "",
    source_type: doc.source_type || "Public source",
    speaker: doc.speaker || "",
    organization: doc.organization || "",
    party: doc.party || "",
    ticker: doc.ticker || "",
    title: doc.title || "",
    source_url: doc.source_url || "",
    text: doc.text || "",
  };
}

function snapshotSignature(docs) {
  return docs.map(docKey).sort().join("|");
}

function readSourceSnapshots() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SOURCE_SNAPSHOT_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((snapshot) => Array.isArray(snapshot.documents) && snapshot.documents.length)
      .map((snapshot) => ({
        saved_at: snapshot.saved_at || "",
        query: snapshot.query || "",
        sources: Array.isArray(snapshot.sources) ? snapshot.sources : [],
        documents: snapshot.documents.map(compactSnapshotDoc).filter((doc) => doc.title || doc.text || doc.source_url),
      }))
      .filter((snapshot) => snapshot.documents.length);
  } catch {
    return [];
  }
}

function shortSnapshotDate(value) {
  if (!value) return "saved earlier";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "saved earlier";
  return parsed.toISOString().slice(0, 10);
}

function useLatestSourceSnapshotBaseline(fallbackDocs = corpus) {
  const [snapshot] = readSourceSnapshots();
  if (snapshot?.documents?.length) {
    baselineCorpus = snapshot.documents;
    baselineMode = "snapshot";
    baselineLabel = `prior live snapshot (${shortSnapshotDate(snapshot.saved_at)})`;
    return true;
  }
  baselineCorpus = [...fallbackDocs];
  baselineMode = "sample";
  baselineLabel = "starting corpus";
  return false;
}

function saveSourceSnapshot(docs, meta = {}) {
  const documents = docs
    .map(compactSnapshotDoc)
    .filter((doc) => doc.title || doc.text || doc.source_url)
    .slice(0, MAX_SNAPSHOT_DOCUMENTS);
  if (!documents.length) return;

  try {
    const nextSignature = snapshotSignature(documents);
    const existing = readSourceSnapshots().filter((snapshot) => snapshotSignature(snapshot.documents) !== nextSignature);
    const record = {
      saved_at: new Date().toISOString(),
      query: meta.query || "",
      sources: Array.isArray(meta.sources) ? meta.sources : [],
      documents,
    };
    localStorage.setItem(
      SOURCE_SNAPSHOT_KEY,
      JSON.stringify([record, ...existing].slice(0, MAX_SOURCE_SNAPSHOTS)),
    );
  } catch {
    // Source snapshots are a convenience layer; the app still works without localStorage.
  }
}

function clearSourceSnapshots() {
  try {
    localStorage.removeItem(SOURCE_SNAPSHOT_KEY);
  } catch {
    return;
  }
}

function snapshotSourceSummary(snapshot) {
  const sources = snapshot.sources.length
    ? snapshot.sources
    : [...new Set(snapshot.documents.map((doc) => doc.source_type).filter(Boolean))];
  return sources.slice(0, 4).join(", ") || "public sources";
}

function renderSourceSnapshots() {
  if (!$("sourceSnapshotPanel")) return;
  const snapshots = readSourceSnapshots();
  if (!snapshots.length) {
    $("sourceSnapshotPanel").innerHTML = "";
    return;
  }

  const cards = snapshots
    .slice(0, 3)
    .map((snapshot) => {
      const query = displayText(snapshot.query || "Daily market source refresh");
      const title = query.length > 72 ? `${query.slice(0, 72)}...` : query;
      return `<article class="source-snapshot-card">
        <span>${escapeHtml(shortSnapshotDate(snapshot.saved_at))}</span>
        <strong>${escapeHtml(title)}</strong>
        <small>${snapshot.documents.length} docs · ${escapeHtml(snapshotSourceSummary(snapshot))}</small>
      </article>`;
    })
    .join("");

  $("sourceSnapshotPanel").innerHTML = `
    <div class="source-snapshot-head">
      <span>Source baseline</span>
      <strong>${snapshots.length} saved snapshot${snapshots.length === 1 ? "" : "s"}</strong>
      <small>Used only for What changed.</small>
      <button class="secondary" data-source-snapshot-action="clear">Clear</button>
    </div>
    ${cards}
  `;
}

function readBriefHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(BRIEF_HISTORY_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((brief) => brief && typeof brief.markdown === "string" && brief.markdown.trim())
      .map((brief) => ({
        id: brief.id || `brief-${Date.now()}`,
        saved_at: brief.saved_at || "",
        question: brief.question || "",
        freshness: brief.freshness || "",
        doc_count: Number(brief.doc_count || 0),
        evidence_count: Number(brief.evidence_count || 0),
        markdown: brief.markdown,
      }));
  } catch {
    return [];
  }
}

function saveBriefHistory(markdown) {
  if (!markdown || !markdown.trim()) return;
  try {
    const docs = filteredCorpus();
    const evidence = activeEvidence.length ? activeEvidence : retrieveEvidence(docs, $("questionBox").value);
    const signature = markdown.slice(0, 1600);
    const existing = readBriefHistory().filter((brief) => brief.markdown.slice(0, 1600) !== signature);
    const record = {
      id: `brief-${Date.now()}`,
      saved_at: new Date().toISOString(),
      question: $("questionBox").value,
      freshness: freshnessLabel(evidence.length ? evidence : docs),
      doc_count: docs.length,
      evidence_count: evidence.length,
      markdown,
    };
    localStorage.setItem(BRIEF_HISTORY_KEY, JSON.stringify([record, ...existing].slice(0, MAX_BRIEF_HISTORY)));
  } catch {
    // Brief history is local convenience only.
  }
}

function clearBriefHistory() {
  try {
    localStorage.removeItem(BRIEF_HISTORY_KEY);
  } catch {
    return;
  }
}

function briefHistoryMatches(brief, query) {
  if (!query) return true;
  const searchable = [
    brief.question,
    brief.freshness,
    shortSnapshotDate(brief.saved_at),
    brief.markdown,
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => searchable.includes(term));
}

function renderBriefHistory() {
  if (!$("briefHistory")) return;
  const history = readBriefHistory();
  if (!history.length) {
    $("briefHistory").innerHTML = "";
    return;
  }
  const query = briefHistorySearch.trim();
  const filteredHistory = history.filter((brief) => briefHistoryMatches(brief, query));

  const cards = filteredHistory
    .slice(0, 3)
    .map((brief) => {
      const savedDate = shortSnapshotDate(brief.saved_at);
      const question = displayText(brief.question || "Daily market brief");
      const title = question.length > 88 ? `${question.slice(0, 88)}...` : question;
      return `<article class="brief-history-card">
        <span>${escapeHtml(savedDate)}</span>
        <strong>${escapeHtml(title)}</strong>
        <small>${brief.doc_count} docs · ${brief.evidence_count} passages · freshness ${escapeHtml(
          brief.freshness || "No date",
        )}</small>
        <div class="brief-history-actions">
          <button class="secondary" data-brief-action="copy" data-brief-id="${escapeHtml(brief.id)}">Copy</button>
          <button class="secondary" data-brief-action="export" data-brief-id="${escapeHtml(brief.id)}">Export</button>
        </div>
      </article>`;
    })
    .join("");
  const emptyResult = query && !filteredHistory.length
    ? `<article class="brief-history-card empty">
        <span>No matches</span>
        <strong>Try a source, theme, or date.</strong>
        <small>Search checks saved brief text in this browser.</small>
      </article>`
    : "";

  $("briefHistory").innerHTML = `
    <div class="brief-history-head">
      <span>Recent briefs</span>
      <strong>${filteredHistory.length} of ${history.length} saved</strong>
      <input
        class="brief-history-search"
        data-brief-action="search"
        type="search"
        placeholder="Search saved briefs"
        value="${escapeHtml(briefHistorySearch)}"
        aria-label="Search saved briefs"
      />
      <button class="secondary" data-brief-action="clear">Clear</button>
    </div>
    ${cards || emptyResult}
  `;
}

function saveCurrentBrief() {
  saveBriefHistory(buildBriefMarkdown());
  briefHistorySearch = "";
  renderBriefHistory();
}

function scoreShareByTheme(docs) {
  const summary = summarizeCorpus(docs);
  const total = summary.themeScores.reduce((sum, [, value]) => sum + value, 0) || 1;
  return Object.fromEntries(summary.themeScores.map(([theme, value]) => [theme, value / total]));
}

function formatDelta(value) {
  const points = Math.round(Math.abs(value) * 100);
  return `${value >= 0 ? "+" : "-"}${points} pts`;
}

function themeShiftRows(currentDocs, baselineDocs) {
  if (!currentDocs.length || !baselineDocs.length) return [];
  const current = scoreShareByTheme(currentDocs);
  const baseline = scoreShareByTheme(baselineDocs);
  return Object.keys(THEMES)
    .map((theme) => ({
      theme,
      delta: (current[theme] || 0) - (baseline[theme] || 0),
    }))
    .filter((row) => Math.abs(row.delta) >= 0.01)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

function currentLiveDocsFrom(docs) {
  if (!latestLiveDocKeys.size) return [];
  const seen = new Set();
  return docs.filter((doc) => {
    const key = docKey(doc);
    if (!latestLiveDocKeys.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function diffBaselineDocs() {
  return baselineMode === "snapshot" ? filteredDocsFrom(baselineCorpus) : [];
}

function diffTermList() {
  const themeTerms = Object.values(THEMES).flat();
  const watchTerms = $("watchlistBox")
    .value.split(",")
    .map((term) => term.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set([...watchTerms, ...themeTerms])].filter((term) => term.length >= 3);
}

function phraseCountAcross(docs, term) {
  return docs.reduce((sum, doc) => sum + countPhrase(`${doc.title || ""} ${doc.text || ""}`, term), 0);
}

function termDiffRows(currentDocs, baselineDocs) {
  if (!currentDocs.length || !baselineDocs.length) return [];
  const currentNorm = Math.max(1, currentDocs.length);
  const baselineNorm = Math.max(1, baselineDocs.length);
  return diffTermList()
    .map((term) => {
      const currentCount = phraseCountAcross(currentDocs, term);
      const baselineCount = phraseCountAcross(baselineDocs, term);
      return {
        term,
        currentCount,
        baselineCount,
        delta: currentCount / currentNorm - baselineCount / baselineNorm,
      };
    })
    .filter((row) => row.currentCount > 0 && (row.baselineCount === 0 || Math.abs(row.delta) >= 0.12))
    .sort((a, b) => b.delta - a.delta || b.currentCount - a.currentCount);
}

function sourceGroupDiffRows(currentDocs, baselineDocs) {
  const roleCounts = (docs) =>
    docs.reduce((counts, doc) => {
      const role = sourceRole(doc.source_type);
      counts[role] = (counts[role] || 0) + 1;
      return counts;
    }, {});
  const current = roleCounts(currentDocs);
  const baseline = roleCounts(baselineDocs);
  const roles = [...new Set([...Object.keys(current), ...Object.keys(baseline)])];
  return roles
    .map((role) => ({
      role,
      delta: (current[role] || 0) / Math.max(1, currentDocs.length) - (baseline[role] || 0) / Math.max(1, baselineDocs.length),
      currentCount: current[role] || 0,
    }))
    .filter((row) => row.currentCount && Math.abs(row.delta) >= 0.1)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

function representativeDiffEvidence(currentDocs, rows) {
  const terms = rows
    .flatMap((row) => [row.term, row.theme])
    .filter(Boolean)
    .slice(0, 4);
  const query = terms.join(" ") || $("questionBox").value;
  return retrieveEvidence(currentDocs, query).slice(0, 3);
}

function computeNarrativeDiff(docs) {
  const currentDocs = currentLiveDocsFrom(docs);
  const baselineDocs = diffBaselineDocs();
  if (!currentDocs.length || !baselineDocs.length) {
    return {
      ready: false,
      currentDocs,
      baselineDocs,
      baselineLabel,
      risingThemes: [],
      coolingThemes: [],
      newTerms: [],
      risingTerms: [],
      sourceMoves: [],
      sourceQuality: sourceQualitySummary(currentDocs),
      baselineQuality: sourceQualitySummary(baselineDocs),
      evidence: [],
    };
  }
  const themeRows = themeShiftRows(currentDocs, baselineDocs);
  const termRows = termDiffRows(currentDocs, baselineDocs);
  const newTerms = termRows.filter((row) => row.baselineCount === 0).slice(0, 4);
  const risingTerms = termRows.filter((row) => row.baselineCount > 0 && row.delta > 0).slice(0, 4);
  const risingThemes = themeRows.filter((row) => row.delta > 0).slice(0, 3);
  const coolingThemes = themeRows.filter((row) => row.delta < 0).slice(0, 3);
  const sourceMoves = sourceGroupDiffRows(currentDocs, baselineDocs).slice(0, 3);
  const sourceQuality = sourceQualitySummary(currentDocs);
  const baselineQuality = sourceQualitySummary(baselineDocs);
  const evidence = representativeDiffEvidence(currentDocs, [...risingThemes, ...newTerms, ...risingTerms]);
  return {
    ready: true,
    currentDocs,
    baselineDocs,
    baselineLabel,
    risingThemes,
    coolingThemes,
    newTerms,
    risingTerms,
    sourceMoves,
    sourceQuality,
    baselineQuality,
    evidence,
  };
}

function renderNarrativeDiff(docs) {
  if (!$("narrativeDiff")) return;
  const diff = computeNarrativeDiff(docs);
  if (!diff.ready) {
    $("narrativeDiff").innerHTML = "";
    return;
  }
  const renderMove = (label, items, fallback) => `
    <div>
      <span>${escapeHtml(label)}</span>
      ${
        items.length
          ? `<ul>${items
              .map((item) => {
                const name = item.theme || item.term || sourceRoleLabel(item.role);
                const value = item.delta ? formatDelta(item.delta) : item.currentCount ? `${item.currentCount} hits` : "new";
                return `<li><strong>${escapeHtml(name)}</strong><span>${escapeHtml(value)}</span></li>`;
              })
              .join("")}</ul>`
          : `<small>${escapeHtml(fallback)}</small>`
      }
    </div>`;
  const evidence = diff.evidence[0];
  const evidenceText = evidence
    ? `${evidence.sentence.slice(0, 170)}${evidence.sentence.length > 170 ? "..." : ""}`
    : "No single passage dominated the diff.";
  const qualityDelta = diff.sourceQuality.average - diff.baselineQuality.average;
  const qualityText = `${diff.sourceQuality.label}${Math.abs(qualityDelta) >= 0.03 ? ` (${formatDelta(qualityDelta)})` : ""}`;
  $("narrativeDiff").innerHTML = `
    <div class="diff-head">
      <span>What changed</span>
      <strong>${diff.currentDocs.length} live docs vs ${escapeHtml(diff.baselineLabel)}</strong>
      <small>${escapeHtml(evidenceDateRange(diff.evidence.length ? diff.evidence : diff.currentDocs))}</small>
    </div>
    ${renderMove("Rising themes", diff.risingThemes, "No strong theme increase.")}
    ${renderMove("New terms", diff.newTerms, "No newly visible watch terms.")}
    ${renderMove("Source shift", diff.sourceMoves, "Source mix is close to prior snapshot.")}
    <div>
      <span>Source quality</span>
      <strong>${escapeHtml(qualityText)}</strong>
      <small>${escapeHtml(diff.sourceQuality.topRoles.join(", ") || "No source quality signal.")}</small>
    </div>
    <div>
      <span>Evidence</span>
      <strong>${escapeHtml(evidence?.doc?.source_type || "Current sources")}</strong>
      <small>${escapeHtml(evidenceText)}</small>
    </div>
  `;
}

function renderNarrativeShift(docs) {
  if (!$("narrativeShift")) return;
  const baselineDocs = filteredDocsFrom(baselineCorpus);
  const baselineKeys = new Set(baselineCorpus.map(docKey));
  const candidates =
    baselineMode === "snapshot" && latestLiveDocKeys.size
      ? docs.filter((doc) => latestLiveDocKeys.has(docKey(doc)))
      : docs;
  const newDocs = candidates.filter((doc) => !baselineKeys.has(docKey(doc)));
  const comparisonDocs = newDocs.length ? newDocs : [];

  if (!baselineDocs.length) {
    $("narrativeShift").innerHTML = "";
    return;
  }

  if (!comparisonDocs.length) {
    $("narrativeShift").innerHTML = `
      <div>
        <span>Narrative shift</span>
        <strong>Baseline ready</strong>
        <small>Current baseline: ${escapeHtml(baselineLabel)}.</small>
      </div>
    `;
    return;
  }

  const rows = themeShiftRows(comparisonDocs, baselineDocs);
  const rising = rows.filter((row) => row.delta > 0).slice(0, 2);
  const cooling = rows.filter((row) => row.delta < 0).slice(0, 2);
  const riskDelta =
    comparisonDocs.reduce((sum, doc) => sum + scoreWords(doc, RISK_WORDS), 0) /
      Math.max(1, comparisonDocs.length) -
    baselineDocs.reduce((sum, doc) => sum + scoreWords(doc, RISK_WORDS), 0) /
      Math.max(1, baselineDocs.length);
  const sources = [...new Set(comparisonDocs.map((doc) => doc.source_type).filter(Boolean))].slice(0, 3);
  const fallback = [{ theme: "No clear theme move", delta: 0 }];
  const renderRows = (items) =>
    (items.length ? items : fallback)
      .map(
        (row) =>
          `<li><strong>${escapeHtml(row.theme)}</strong><span>${escapeHtml(
            row.delta ? formatDelta(row.delta) : "flat",
          )}</span></li>`,
      )
      .join("");

  $("narrativeShift").innerHTML = `
    <div class="shift-head">
      <span>Narrative shift</span>
      <strong>${comparisonDocs.length} new documents vs ${escapeHtml(baselineLabel)}</strong>
      <small>${escapeHtml(sources.join(", ") || "New source mix")}</small>
    </div>
    <div>
      <span>Rising</span>
      <ul>${renderRows(rising)}</ul>
    </div>
    <div>
      <span>Cooling</span>
      <ul>${renderRows(cooling)}</ul>
    </div>
    <div>
      <span>Risk language</span>
      <strong>${escapeHtml(riskDelta >= 0.15 ? "Higher" : riskDelta <= -0.15 ? "Lower" : "Little changed")}</strong>
      <small>${escapeHtml(formatDelta(riskDelta / 4))}</small>
    </div>
  `;
}

function renderCoverageSummary(docs, evidence) {
  const liveOk = latestLiveHealth.filter((item) => item.ok);
  const liveFailed = latestLiveHealth.filter((item) => !item.ok);
  const sourceTypes = new Set(evidence.map((item) => item.doc.source_type).filter(Boolean));
  const liveText = latestLiveHealth.length
    ? `${liveOk.length} live sources ok${liveFailed.length ? `, ${liveFailed.length} limited` : ""}`
    : latestSourceStatus;
  $("coverageSummary").innerHTML = `
    <div>
      <span>Coverage</span>
      <strong>${escapeHtml(formatSourceTypes(evidence))}</strong>
    </div>
    <div>
      <span>Freshness</span>
      <strong>${escapeHtml(freshnessLabel(evidence.length ? evidence : docs))}</strong>
    </div>
    <div>
      <span>Evidence</span>
      <strong>${evidence.length} passages / ${sourceTypes.size || 0} source types</strong>
    </div>
    <div>
      <span>Source health</span>
      <strong>${escapeHtml(liveText)}</strong>
    </div>
  `;
}

function sourceGroupComparisons(docs, evidence) {
  const groups = new Map();
  docs.forEach((doc) => {
    const role = sourceRole(doc.source_type);
    if (!groups.has(role)) groups.set(role, { role, docs: [], evidence: [] });
    groups.get(role).docs.push(doc);
  });
  evidence.forEach((item) => {
    const role = sourceRole(item.doc.source_type);
    if (!groups.has(role)) groups.set(role, { role, docs: [], evidence: [] });
    groups.get(role).evidence.push(item);
  });

  return [...groups.values()]
    .filter((group) => group.docs.length || group.evidence.length)
    .map((group) => {
      const groupDocs = group.docs.length ? group.docs : group.evidence.map((item) => item.doc);
      const summary = summarizeCorpus(groupDocs);
      const topTheme = summary.themeScores[0]?.[0] || "No clear theme";
      const riskTone =
        summary.risk > summary.positive * 1.2
          ? "Risk-heavy"
          : summary.positive > summary.risk * 1.2
            ? "Constructive"
            : "Mixed";
      const sourceTypes = [...new Set(groupDocs.map((doc) => doc.source_type).filter(Boolean))].slice(0, 3);
      const example = group.evidence[0];
      const fallbackDoc =
        freshestDocs(groupDocs).find((doc) => sentences(doc.text || "").length) ||
        groupDocs.find((doc) => doc.text || doc.title) ||
        {};
      return {
        role: group.role,
        label: sourceRoleLabel(group.role),
        docCount: groupDocs.length,
        evidenceCount: group.evidence.length,
        sourceTypes,
        topTheme,
        riskTone,
        example,
        exampleText: example?.sentence || representativeSentence(fallbackDoc.text || "") || fallbackDoc.title || "",
      };
    })
    .sort((a, b) => b.evidenceCount - a.evidenceCount || b.docCount - a.docCount)
    .slice(0, 4);
}

function renderSourceComparison(docs, evidence) {
  if (!$("sourceComparison")) return;
  const groups = sourceGroupComparisons(docs, evidence);
  if (groups.length < 2) {
    $("sourceComparison").innerHTML = `
      <div class="source-comparison-head">
        <span>Source groups</span>
        <strong>Need more source variety</strong>
        <small>Live sources or imports will make group differences visible.</small>
      </div>
    `;
    return;
  }

  $("sourceComparison").innerHTML = `
    <div class="source-comparison-head">
      <span>Source groups</span>
      <strong>${groups.length} views of the same market language</strong>
      <small>Compare emphasis before trusting one summary.</small>
    </div>
    ${groups
      .map((group) => {
        const example = group.exampleText
          ? `${group.exampleText.slice(0, 150)}${group.exampleText.length > 150 ? "..." : ""}`
          : "Limited representative text for this source group.";
        const docLabel = group.docCount === 1 ? "doc" : "docs";
        return `<div class="source-group-card">
          <span>${escapeHtml(group.label)}</span>
          <strong>${escapeHtml(group.topTheme)}</strong>
          <small>${group.docCount} ${docLabel} · ${escapeHtml(group.sourceTypes.join(", ") || "Unknown sources")}</small>
          <div class="source-tone">${escapeHtml(group.riskTone)}</div>
          <p>${escapeHtml(example)}</p>
        </div>`;
      })
      .join("")}
  `;
}

function renderEntities(docs) {
  const { entities, tickers } = extractEntities(docs);
  const tickerHtml = tickers
    .map(([ticker, count]) => `<span class="chip ticker">${escapeHtml(ticker)} <small>${count}</small></span>`)
    .join("");
  const entityHtml = entities
    .map(([entity, count]) => `<span class="chip">${escapeHtml(entity)} <small>${count}</small></span>`)
    .join("");
  $("entityList").innerHTML = tickerHtml + entityHtml || "<span class=\"empty-note\">No entities yet</span>";
}

function renderQuality(docs) {
  const metrics = corpusDiagnostics(docs);
  const rows = [
    ["Tokens", metrics.tokenCount.toLocaleString()],
    ["Source types", metrics.sourceCount],
    ["Lexical diversity", metrics.diversity.toFixed(3)],
    ["Readability", metrics.readability.toFixed(1)],
    ["Newest date", metrics.newest],
  ];
  $("qualityMetrics").innerHTML = rows
    .map(([label, value]) => `<div class="metric-row"><span>${label}</span><strong>${value}</strong></div>`)
    .join("");
}

function renderSourceHealth() {
  const liveBySource = Object.fromEntries(latestLiveHealth.map((item) => [item.source, item]));
  $("sourceHealth").innerHTML = DATA_SOURCE_ENGINES.map((engine) => {
    const live = liveBySource[engine.name];
    const status = live ? (live.ok ? `live ${live.count}` : "live error") : engine.status;
    return `<div class="health-row ${escapeHtml(status.replace(/\s+/g, "-"))}">
      <span>${escapeHtml(engine.name)}</span>
      <strong>${escapeHtml(status)}</strong>
    </div>`;
  }).join("");
}

function renderEngines() {
  $("engineCards").innerHTML = DATA_SOURCE_ENGINES.map(
    (engine) => `<a class="engine-card" href="${escapeHtml(engine.url)}" target="_blank" rel="noreferrer">
      <span>${escapeHtml(engine.auth)}</span>
      <strong>${escapeHtml(engine.name)}</strong>
      <small>${escapeHtml(engine.coverage)}</small>
    </a>`,
  ).join("");
}

function renderWatchlist(docs) {
  const alerts = summarizeWatchlist(docs);
  const renderCards = (items) =>
    items
      .map((alert) => {
      const level = alert.count >= 8 || alert.risk >= 10 ? "high" : alert.count >= 3 ? "medium" : "low";
      const excerpt = alert.snippet
        ? `${alert.snippet.slice(0, 150)}${alert.snippet.length > 150 ? "..." : ""}`
        : "No matching passage in the current filter.";
      const matchLabel = alert.count === 1 ? "matching document" : "matching documents";
      return `<div class="alert-card ${level}">
        <span>${escapeHtml(level)}</span>
        <strong>${escapeHtml(alert.term)}</strong>
        <small>${alert.count} ${matchLabel} ${
          alert.sources.length ? `across ${escapeHtml(alert.sources.join(", "))}` : "in current filter"
        }</small>
        <em>${escapeHtml(alert.latestDate || "No date")} · ${escapeHtml(alert.latestSource || "No source")}</em>
        <p>${escapeHtml(excerpt)}</p>
      </div>`;
    })
    .join("");
  $("watchlistAlerts").innerHTML = renderCards(alerts);
  if ($("watchlistSummary")) {
    $("watchlistSummary").innerHTML = `
      <div class="watchlist-head">
        <span>Watchlist</span>
        <strong>Terms with current evidence</strong>
        <small>${alerts.length} monitored terms</small>
      </div>
      ${renderCards(alerts.slice(0, 4))}
    `;
  }
}

function providerOverride() {
  const engine = $("overrideEngine")?.value || "auto";
  const apiKey = $("overrideApiKey")?.value.trim() || "";
  if (engine === "auto" || !apiKey) return null;
  return {
    engine,
    api_key: apiKey,
    base_url: $("overrideBaseUrl")?.value.trim() || "",
    model: $("overrideModel")?.value.trim() || "",
  };
}

function render() {
  const docs = filteredCorpus();
  const summary = summarizeCorpus(docs);
  const question = $("questionBox").value;
  const evidence = retrieveEvidence(docs, question);

  $("docCount").textContent = String(docs.length);
  $("sourceMix").textContent = summary.sourceScores
    .slice(0, 3)
    .map(([source, count]) => `${source}: ${count}`)
    .join(" | ");
  $("topTheme").textContent = summary.themeScores[0]?.[0] || "-";
  $("topThemeDetail").textContent = `${(summary.themeScores[0]?.[1] || 0).toFixed(
    1,
  )} normalized hits`;
  $("riskTone").textContent =
    summary.risk > summary.positive * 1.25
      ? "Risk-heavy"
      : summary.positive > summary.risk * 1.25
        ? "Constructive"
        : "Mixed";
  $("riskToneDetail").textContent = `risk ${summary.risk.toFixed(1)} / positive ${summary.positive.toFixed(1)}`;
  $("sourceTension").textContent = summary.tension ? summary.tension.toFixed(0) : "Low";
  $("sourceTensionDetail").textContent = "Spread across source categories";

  renderBars($("themeBars"), summary.themeScores);
  renderBars($("sourceBars"), summary.sourceScores, "source");
  renderEntities(docs);
  renderQuality(docs);
  renderSourceHealth();
  renderWatchlist(docs);
  renderCoverageSummary(docs, evidence);
  renderFreshnessGuard(docs, evidence);
  renderNarrativeDiff(docs);
  renderSourceSnapshots();
  renderNarrativeShift(docs);
  renderSourceComparison(docs, evidence);
  renderBriefHistory();
  renderBrief(docs, evidence);
  renderEvidence(evidence);
  $("lastUpdated").textContent = `Updated ${new Date().toLocaleTimeString()}`;
  saveState();
}

async function runSelectedEngine() {
  const analysisMode = $("analysisMode").value;
  const question = $("questionBox").value;
  const askButton = $("askButton");
  askButton.disabled = true;
  askButton.textContent = "Generating...";
  showStatus("Refreshing today's public sources...");
  await refreshLiveCorpusForQuestion(question);
  const docs = filteredCorpus();
  const evidence = retrieveEvidence(docs, question);
  const sourceConflicts = detectSourceConflicts(evidence);
  const sourceProfiles = sourceProfilesForEvidence(evidence);
  const analysisPlan = buildAnalysisPlan(question, evidence, sourceConflicts);
  if (analysisMode === "brief") {
    renderBrief(docs, evidence);
    renderEvidence(evidence);
    renderCoverageSummary(docs, evidence);
    renderFreshnessGuard(docs, evidence);
    renderNarrativeDiff(docs);
    renderSourceSnapshots();
    renderNarrativeShift(docs);
    renderSourceComparison(docs, evidence);
    renderWatchlist(docs);
    saveCurrentBrief();
    askButton.disabled = false;
    askButton.textContent = "Pay $1 & generate";
    return;
  }
  $("briefOutput").innerHTML = "<p><strong>Preparing your brief:</strong> reading the latest public sources.</p>";
  $("analystOutput").innerHTML = "";

  const analysisController = new AbortController();
  const analysisTimeout = window.setTimeout(() => analysisController.abort(), 30000);
  try {
    const response = await fetch(LLM_RELAY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: analysisController.signal,
      body: JSON.stringify({
        engine: ANALYSIS_ENGINE,
        analysis_mode: analysisMode,
        analysis_contract: ANALYSIS_CONTRACT,
        analysis_plan: analysisPlan,
        provider_override: providerOverride(),
        question,
        themes: THEMES,
        source_conflicts: sourceConflicts,
        source_profiles: sourceProfiles,
        evidence: evidence.slice(0, 12).map(({ doc, theme, sentence }) => ({
          source_type: doc.source_type,
          date: doc.date,
          title: doc.title,
          source_url: doc.source_url,
          source_profile: sourceProfileForDoc(doc),
          theme,
          sentence,
        })),
      }),
    });
    if (!response.ok) throw new Error(`Relay returned ${response.status}`);
    const payload = await response.json();
    if (payload.analysis) {
      renderAnalystOutput(normalizeAnalystJson(payload.analysis, analysisPlan, evidence, sourceConflicts), evidence);
    } else {
      $("briefOutput").innerHTML = `<p>${escapeHtml(payload.summary || payload.text || "")}</p>`;
      $("analystOutput").innerHTML = "";
    }
    renderCitationAudit(evidence);
    renderEvidence(evidence);
    renderCoverageSummary(docs, evidence);
    renderFreshnessGuard(docs, evidence);
    renderNarrativeDiff(docs);
    renderSourceSnapshots();
    renderNarrativeShift(docs);
    renderSourceComparison(docs, evidence);
    renderWatchlist(docs);
    saveCurrentBrief();
    showStatus("Analysis complete.");
  } catch (error) {
    renderAnalystOutput(
      normalizeAnalystJson(createLocalAnalystJson(docs, evidence), analysisPlan, evidence, sourceConflicts),
      evidence,
    );
    renderEvidence(evidence);
    renderCoverageSummary(docs, evidence);
    renderFreshnessGuard(docs, evidence);
    renderNarrativeDiff(docs);
    renderSourceSnapshots();
    renderNarrativeShift(docs);
    renderSourceComparison(docs, evidence);
    renderWatchlist(docs);
    $("briefOutput").insertAdjacentHTML(
      "beforeend",
      "<p class=\"engine-warning\"><strong>Engine note:</strong> Model relay was slow, so this brief uses the built-in evidence engine.</p>",
    );
    saveCurrentBrief();
    showStatus("Brief ready with built-in analysis.");
  } finally {
    window.clearTimeout(analysisTimeout);
    askButton.disabled = false;
    askButton.textContent = "Pay $1 & generate";
  }
}

async function loadSampleCorpus() {
  const response = await fetch("data/corpus.json");
  corpus = await response.json();
  baselineCorpus = [...corpus];
  baselineMode = "sample";
  baselineLabel = "starting corpus";
  latestLiveDocKeys = new Set();
  populateFilters();
  render();
}

async function fetchLiveSources() {
  const query = $("liveQueryBox").value.trim();
  const url = new URL(DATA_RELAY_ENDPOINT);
  if (query) url.searchParams.set("query", query);
  url.searchParams.set("limit", "8");
  showStatus("Fetching live public sources...");
  try {
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error(`Data relay returned ${response.status}`);
    const payload = await response.json();
    const docs = payload.documents || [];
    latestLiveHealth = payload.health || [];
    latestSourceStatus = latestLiveHealth.length ? "Live sources checked" : "Live source status unavailable";
    if (!docs.length) throw new Error("No documents returned");
    useLatestSourceSnapshotBaseline(corpus);
    latestLiveDocKeys = new Set(docs.map(docKey));
    saveSourceSnapshot(docs, { query, sources: payload.sources || [] });
    corpus = [...docs, ...corpus];
    populateFilters();
    render();
    showStatus(`Fetched ${docs.length} live documents from ${payload.sources?.join(", ") || "public sources"}`);
  } catch (error) {
    showStatus(`Live fetch failed: ${error.message}`);
  }
}

async function refreshLiveCorpusForQuestion(question) {
  const url = new URL(DATA_RELAY_ENDPOINT);
  const query = keyQuestionTerms(question).slice(0, 6).join(" ") || $("liveQueryBox").value.trim();
  if (query) url.searchParams.set("query", query);
  url.searchParams.set("limit", "8");
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), DATA_REFRESH_TIMEOUT_MS);
  try {
    const response = await fetch(url.toString(), { signal: controller.signal });
    if (!response.ok) throw new Error(`Data relay returned ${response.status}`);
    const payload = await response.json();
    const docs = payload.documents || [];
    latestLiveHealth = payload.health || [];
    latestSourceStatus = latestLiveHealth.length ? "Live sources checked" : "Live source status unavailable";
    useLatestSourceSnapshotBaseline(corpus);
    latestLiveDocKeys = new Set(docs.map(docKey));
    if (docs.length) {
      saveSourceSnapshot(docs, { query, sources: payload.sources || [] });
      const seen = new Set(corpus.map((doc) => doc.id || doc.source_url || `${doc.title}-${doc.date}`));
      const freshDocs = docs.filter((doc) => {
        const key = doc.id || doc.source_url || `${doc.title}-${doc.date}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (freshDocs.length) {
        corpus = [...freshDocs, ...corpus];
        populateFilters();
      }
    }
    showStatus(docs.length ? `Refreshed ${docs.length} public documents.` : "Using current public corpus.");
  } catch {
    latestLiveHealth = [];
    latestSourceStatus = "Live refresh unavailable";
    showStatus("Live source refresh unavailable; using current corpus.");
  } finally {
    window.clearTimeout(timeout);
  }
}


function saveState() {
  try {
    localStorage.setItem(
      APP_PREFS_KEY,
      JSON.stringify({
        analysisMode: $("analysisMode")?.value || "standard",
        liveQuery: $("liveQueryBox")?.value || "",
        watchlist: $("watchlistBox")?.value || "",
      }),
    );
    localStorage.removeItem("marketNarrativeRadarState");
  } catch {
    // localStorage can be blocked in strict browser contexts.
  }
}

function restoreState() {
  try {
    localStorage.removeItem("marketNarrativeRadarState");
    const prefs = JSON.parse(localStorage.getItem(APP_PREFS_KEY) || "{}");
    if (prefs.analysisMode && $("analysisMode")) $("analysisMode").value = prefs.analysisMode;
    if (typeof prefs.liveQuery === "string" && $("liveQueryBox")) $("liveQueryBox").value = prefs.liveQuery;
    if (typeof prefs.watchlist === "string" && $("watchlistBox")) $("watchlistBox").value = prefs.watchlist;
  } catch {
    return;
  }
}

function parseCsvLine(line) {
  const result = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];
    if (char === '"' && quoted && next === '"') {
      field += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      result.push(field);
      field = "";
    } else {
      field += char;
    }
  }
  result.push(field);
  return result;
}

function importCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return;
  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const docs = lines.slice(1).map((line, index) => {
    const values = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, i) => [header, values[i] || ""]));
    return {
      id: row.id || `import-${Date.now()}-${index}`,
      date: row.date || "",
      source_type: row.source_type || row.source || "Imported text",
      speaker: row.speaker || "",
      organization: row.organization || "",
      party: row.party || "",
      ticker: row.ticker || "",
      title: row.title || `Imported document ${index + 1}`,
      source_url: row.source_url || "",
      text: row.text || row.doc_clean || "",
    };
  });
  corpus = [...docs, ...corpus];
  populateFilters();
  render();
}

function downloadText(filename, text, type = "text/plain") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function markdownSafe(value) {
  return displayText(value).replace(/\|/g, "\\|");
}

function blockText(id) {
  return String($(id)?.innerText || "")
    .split(/\n+/)
    .map((line) => markdownSafe(line))
    .filter(Boolean)
    .join("\n");
}

function buildBriefMarkdown() {
  const generatedAt = new Date().toISOString();
  const docs = filteredCorpus();
  const evidence = activeEvidence.length ? activeEvidence : retrieveEvidence(docs, $("questionBox").value);
  const watchAlerts = summarizeWatchlist(docs).filter((alert) => alert.count > 0).slice(0, 8);
  const evidenceRows = evidence
    .slice(0, 12)
    .map((item, index) => {
      const doc = item.doc || {};
      const url = doc.source_url && String(doc.source_url).startsWith("http") ? doc.source_url : "";
      return [
        `${index + 1}. **${markdownSafe(item.theme || "Evidence")}**`,
        `   - Source: ${markdownSafe(doc.source_type || "Unknown")} | ${markdownSafe(doc.title || "Untitled")} | ${markdownSafe(doc.date || "No date")}`,
        `   - Passage: ${markdownSafe(item.sentence || "")}`,
        url ? `   - Link: ${url}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  return `# Market Narrative Radar Brief

Generated: ${generatedAt}

Question: ${markdownSafe($("questionBox").value)}

Research boundary: This is a read of public language, not financial advice.

## Coverage

${blockText("coverageSummary") || "No coverage summary available."}

## Freshness

${blockText("freshnessGuard") || "No freshness guard available."}

## What Changed

${blockText("narrativeDiff") || "No prior live snapshot diff available."}

## Narrative Shift

${blockText("narrativeShift") || "No narrative shift available."}

## Source Groups

${blockText("sourceComparison") || "No source comparison available."}

## Brief

${blockText("briefOutput") || "No brief available."}

## Analyst Notes

${blockText("analystOutput") || "No analyst notes available."}

## Watchlist

${watchAlerts.length ? watchAlerts.map((alert) => {
    const url = alert.latestUrl && String(alert.latestUrl).startsWith("http") ? `\n  - Link: ${alert.latestUrl}` : "";
    const matchLabel = alert.count === 1 ? "match" : "matches";
    return `- **${markdownSafe(alert.term)}**: ${alert.count} ${matchLabel}; latest ${markdownSafe(alert.latestDate || "no date")} from ${markdownSafe(alert.latestSource || "unknown source")}.\n  - Evidence: ${markdownSafe(alert.snippet || "No matching passage in the current filter.")}${url}`;
  }).join("\n") : "- No watchlist terms set."}

## Evidence

${evidenceRows || "No evidence passages available."}
`;
}

function exportBriefMarkdown() {
  const date = new Date().toISOString().slice(0, 10);
  const markdown = buildBriefMarkdown();
  saveBriefHistory(markdown);
  renderBriefHistory();
  downloadText(`market-narrative-brief-${date}.md`, markdown, "text/markdown");
  showStatus("Brief exported.");
}

function toCsvValue(value) {
  return `"${String(value || "").replace(/"/g, '""')}"`;
}

function exportJson() {
  downloadText(
    `market-narrative-radar-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(filteredCorpus(), null, 2),
    "application/json",
  );
}

function exportCsv() {
  const rows = filteredCorpus();
  const headers = [
    "id",
    "date",
    "source_type",
    "speaker",
    "organization",
    "party",
    "ticker",
    "title",
    "source_url",
    "text",
  ];
  const csv = [headers.join(",")]
    .concat(rows.map((row) => headers.map((header) => toCsvValue(row[header])).join(",")))
    .join("\n");
  downloadText(`market-narrative-radar-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv");
}

function cleanTranscript(text) {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "WEBVTT") return false;
      if (/^\d+$/.test(trimmed)) return false;
      if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s+-->\s+\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(trimmed)) {
        return false;
      }
      return true;
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function addTextDocument(text, meta = {}) {
  if (!text) return;
  corpus.unshift({
    id: meta.id || `text-${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    source_type: meta.source_type || "User supplied",
    speaker: "",
    organization: meta.organization || "Imported source",
    party: "",
    ticker: $("tickerFilter").value.trim(),
    title: meta.title || "User supplied market narrative text",
    source_url: meta.source_url || "User import",
    text,
  });
  populateFilters();
  render();
}

function addPastedText() {
  const raw = $("pasteBox").value.trim();
  const text = cleanTranscript(raw);
  if (!text) return;
  addTextDocument(text, {
    source_type: raw.includes("-->") || raw.startsWith("WEBVTT") ? "Video transcript" : "User supplied",
    organization: "Pasted source",
    title: "User supplied market narrative text",
    source_url: "User paste",
  });
  $("pasteBox").value = "";
}

$("loadSample").addEventListener("click", loadSampleCorpus);
$("askButton").addEventListener("click", runSelectedEngine);
$("fetchLive").addEventListener("click", fetchLiveSources);
$("pasteButton").addEventListener("click", addPastedText);
$("copyBrief").addEventListener("click", async () => {
  const markdown = buildBriefMarkdown();
  saveBriefHistory(markdown);
  renderBriefHistory();
  await navigator.clipboard.writeText(markdown);
  showStatus("Brief copied.");
});
$("exportBrief").addEventListener("click", exportBriefMarkdown);
$("briefHistory").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-brief-action]");
  if (!button) return;
  const action = button.dataset.briefAction;
  if (action === "clear") {
    clearBriefHistory();
    briefHistorySearch = "";
    renderBriefHistory();
    showStatus("Brief history cleared.");
    return;
  }
  const brief = readBriefHistory().find((item) => item.id === button.dataset.briefId);
  if (!brief) return;
  if (action === "copy") {
    await navigator.clipboard.writeText(brief.markdown);
    showStatus("Saved brief copied.");
  }
  if (action === "export") {
    const date = shortSnapshotDate(brief.saved_at).replace(/[^0-9-]/g, "") || new Date().toISOString().slice(0, 10);
    downloadText(`market-narrative-brief-${date}.md`, brief.markdown, "text/markdown");
    showStatus("Saved brief exported.");
  }
});
$("briefHistory").addEventListener("input", (event) => {
  const input = event.target.closest("input[data-brief-action='search']");
  if (!input) return;
  briefHistorySearch = input.value;
  renderBriefHistory();
  const nextInput = $("briefHistory").querySelector("input[data-brief-action='search']");
  if (nextInput) {
    nextInput.focus();
    nextInput.setSelectionRange(briefHistorySearch.length, briefHistorySearch.length);
  }
});
$("sourceSnapshotPanel").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-source-snapshot-action]");
  if (!button) return;
  clearSourceSnapshots();
  baselineCorpus = [...corpus];
  baselineMode = "sample";
  baselineLabel = "starting corpus";
  latestLiveDocKeys = new Set();
  render();
  showStatus("Source baseline cleared.");
});
$("exportJson").addEventListener("click", exportJson);
$("exportCsv").addEventListener("click", exportCsv);
$("tickerFilter").addEventListener("input", render);
$("sourceFilter").addEventListener("change", render);
$("themeFilter").addEventListener("change", render);
$("docLimit").addEventListener("input", render);
$("watchlistBox").addEventListener("input", render);
$("analysisMode").addEventListener("change", saveState);
$("liveQueryBox").addEventListener("input", saveState);
$("csvUpload").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  const text = await file.text();
  if (file.name.toLowerCase().endsWith(".csv")) {
    importCsv(text);
  } else {
    addTextDocument(cleanTranscript(text), {
      source_type: file.name.match(/\.(srt|vtt)$/i) ? "Video transcript" : "Imported text",
      organization: "Uploaded file",
      title: file.name,
      source_url: "Local upload",
    });
  }
});

renderEngines();
restoreState();
loadSampleCorpus();
checkRelayHealth();
