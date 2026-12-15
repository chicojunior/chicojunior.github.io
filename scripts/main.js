"use strict";

const DEFAULT_LOCALE = "en-US";
const DEFAULT_THEME = "light";

const translations = {
  "en-US": {
    role: "Senior Frontend Engineer",
    bio: "I build and modernize web applications with Angular and TypeScript. For over a decade, I’ve worked with teams in Brazil and Europe on everything from mobile checkout to shared component libraries.",
    resume: "Résumé",
    projects: "Selected projects",
    agents: "Sets up AI coding agents around each repository’s tools and conventions.",
    health: "A local-first app for logging health metrics and reviewing trends over time.",
    stocks: "An Angular dashboard that fetches stock data through a serverless API.",
    experience: "Recent experience",
    current: "2025 — Present",
    retail: "I work on checkout and registration across a retail platform. I upgraded production apps to Angular 19 and 21 and introduced GitHub Copilot skills across eight repositories.",
    telecom: "I helped migrate telecom applications from AngularJS to Angular and built reusable components with TypeScript and RxJS.",
    blogTitle: "Writing",
    blogViewAll: "All articles →",
    footer: "Porto, Portugal · Open to remote work in Europe",
    top: "Back to top ↑",
    blogAllTitle: "Writing",
    blogAllIntro: "Notes on frontend architecture and building software with AI.",
    blogBackToList: "All articles",
    blogReadingTime: "min read",
    blogEmpty: "No articles yet.",
    blogNotFoundTitle: "Article not found",
    blogNotFoundBody: "This article is unavailable.",
    themeToggleAria: "Dark mode",
    langToggleAria: "Toggle language"
  },
  "pt-BR": {
    role: "Engenheiro Frontend Sênior",
    bio: "Há mais de dez anos, desenvolvo aplicações web com equipes no Brasil e na Europa. Hoje uso Angular e TypeScript para modernizar sistemas e criar componentes compartilhados.",
    resume: "Currículo",
    projects: "Projetos selecionados",
    agents: "Configura agentes de IA conforme as ferramentas e convenções de cada repositório.",
    health: "Registra indicadores de saúde no dispositivo e mostra a evolução ao longo do tempo.",
    stocks: "Painel em Angular que consulta cotações de ações por uma API serverless.",
    experience: "Experiência recente",
    current: "2025 — Hoje",
    retail: "Trabalho nos fluxos de compra e cadastro de uma plataforma de varejo. Atualizei aplicações em produção para Angular 19 e 21 e introduzi skills do GitHub Copilot em oito repositórios.",
    telecom: "Participei da migração de aplicações de telecomunicações de AngularJS para Angular e criei componentes reutilizáveis com TypeScript e RxJS.",
    blogTitle: "Artigos",
    blogViewAll: "Ver todos →",
    footer: "Porto, Portugal · Disponível para trabalho remoto na Europa",
    top: "Voltar ao topo ↑",
    blogAllTitle: "Artigos",
    blogAllIntro: "Notas sobre arquitetura frontend e desenvolvimento de software com IA.",
    blogBackToList: "Todos os artigos",
    blogReadingTime: "min de leitura",
    blogEmpty: "Ainda não há artigos publicados.",
    blogNotFoundTitle: "Artigo não encontrado",
    blogNotFoundBody: "Este artigo está indisponível.",
    themeToggleAria: "Modo escuro",
    langToggleAria: "Alternar idioma"
  }
};

const langToggle = document.getElementById("lang-toggle");
const themeToggle = document.getElementById("theme-toggle");
const resumeLink = document.getElementById("resume-link");

var _memStore = {};
var activeLocale = DEFAULT_LOCALE;

function getStored(key) {
  try {
    return localStorage.getItem(key);
  } catch (_) {
    return _memStore[key] || null;
  }
}

function setStored(key, value) {
  _memStore[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch (_) { }
}

function normalizeLocale(locale) {
  if (locale === "en") {
    return "en-US";
  }
  if (locale === "pt") {
    return "pt-BR";
  }
  return translations[locale] ? locale : DEFAULT_LOCALE;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(dateValue, locale) {
  const parsed = new Date(`${dateValue}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(parsed);
}

function getPosts() {
  return Array.isArray(window.__BLOG_POSTS__) ? window.__BLOG_POSTS__ : [];
}

function getPostLocale(post) {
  if (!post || !post.locales) {
    return null;
  }
  return post.locales[activeLocale] || post.locales[DEFAULT_LOCALE] || Object.values(post.locales)[0] || null;
}

function renderTags(tags) {
  if (!Array.isArray(tags) || !tags.length) {
    return "";
  }
  return `<div class="tag-list">${tags
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("")}</div>`;
}

function renderArticles(selector, linkPrefix, limit) {
  const container = document.querySelector(selector);
  if (!container) {
    return;
  }

  const links = getPosts().slice(0, limit).map((post) => {
    const entry = getPostLocale(post);
    if (!entry) {
      return "";
    }

    const href = linkPrefix + encodeURIComponent(post.slug);
    return `
      <a class="writing-link" href="${href}">
        <span>${escapeHtml(entry.title)}</span>
        <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date, activeLocale))}</time>
      </a>
    `;
  });

  container.innerHTML = links.join("") || `<p>${escapeHtml(translations[activeLocale].blogEmpty)}</p>`;
}

function renderBlogPost() {
  const container = document.querySelector("[data-blog-post]");
  if (!container) {
    return;
  }

  const dict = translations[activeLocale] || translations[DEFAULT_LOCALE];
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const post = getPosts().find((entry) => entry.slug === slug);
  const localized = getPostLocale(post);

  if (!post || !localized) {
    container.innerHTML = `
      <div class="blog-not-found">
        <h1>${escapeHtml(dict.blogNotFoundTitle)}</h1>
        <p>${escapeHtml(dict.blogNotFoundBody)}</p>
      </div>
    `;
    document.title = `${dict.blogNotFoundTitle} | Francisco Vale`;
    return;
  }

  const published = formatDate(post.date, activeLocale);
  document.title = `${localized.title} | Francisco Vale`;

  container.innerHTML = `
    <header class="blog-post-header">
      <p class="blog-card-meta">${escapeHtml(published)} · ${escapeHtml(String(localized.readingTimeMinutes))} ${escapeHtml(dict.blogReadingTime)}</p>
      <h1>${escapeHtml(localized.title)}</h1>
      <p class="blog-post-summary">${escapeHtml(localized.description)}</p>
      ${renderTags(post.tags)}
    </header>
    <div class="blog-body">${localized.html}</div>
  `;
}

function refreshThemeLabel(theme) {
  const dict = translations[activeLocale] || translations[DEFAULT_LOCALE];
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", dict.themeToggleAria);
    themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }
  if (langToggle) {
    const langLabel = activeLocale === "en-US" ? "PT" : "EN";
    langToggle.textContent = langLabel;
    langToggle.setAttribute("aria-label", `${langLabel}. ${dict.langToggleAria}`);
  }
}

function updateResumeLink(locale) {
  if (!resumeLink) {
    return;
  }

  const normalized = normalizeLocale(locale);
  const resumeHref = normalized === "pt-BR"
    ? resumeLink.getAttribute("data-resume-pt-br")
    : resumeLink.getAttribute("data-resume-en");

  if (resumeHref) {
    resumeLink.setAttribute("href", resumeHref);
  }
}

function applyTheme(theme) {
  const selected = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", selected);
  setStored("preferred-theme", selected);
  refreshThemeLabel(selected);
}

function applyLanguage(locale) {
  const selected = normalizeLocale(locale);
  const dict = translations[selected] || translations[DEFAULT_LOCALE];
  activeLocale = selected;
  document.documentElement.lang = selected;
  updateResumeLink(selected);
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (dict[key]) {
      node.textContent = dict[key];
    }
  });
  setStored("preferred-language", selected);
  refreshThemeLabel(getStored("preferred-theme") || DEFAULT_THEME);
  renderArticles("[data-blog-preview]", "blog/post/index.html?slug=", 3);
  renderArticles("[data-blog-list]", "post/index.html?slug=");
  renderBlogPost();
}

if (langToggle) {
  langToggle.addEventListener("click", () => {
    const current = normalizeLocale(getStored("preferred-language") || DEFAULT_LOCALE);
    applyLanguage(current === "en-US" ? "pt-BR" : "en-US");
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = getStored("preferred-theme") || DEFAULT_THEME;
    applyTheme(current === "light" ? "dark" : "light");
  });
}

applyTheme(getStored("preferred-theme") || DEFAULT_THEME);
applyLanguage(getStored("preferred-language") || DEFAULT_LOCALE);
