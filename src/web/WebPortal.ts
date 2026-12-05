import {getCategoryLabel, getStrings} from '../data/i18n.ts';
import type {CatalogStore} from '../store/CatalogStore.ts';
import type {
  MediaCategory,
  MediaItem,
  MediaLanguage,
  MediaQuality,
  SortOption,
} from '../types.ts';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCommentDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export class WebPortal {
  private shell: HTMLDivElement;
  private gridEl!: HTMLElement;
  private resultsMetaEl!: HTMLElement;
  private modalBackdropEl!: HTMLElement;
  private modalBodyEl!: HTMLElement;
  private modalTitleEl!: HTMLElement;
  private modalSubEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private toastTimer: number | null = null;
  private selectedEpisodeIndex = 0;
  private pendingRating = 5;
  private unsubscribe?: () => void;

  constructor(
    private readonly store: CatalogStore,
    private readonly onEnterXr: () => void,
  ) {
    this.shell = document.createElement('div');
    this.shell.id = 'app-shell';
  }

  mount(): void {
    const root = document.getElementById('root') ?? document.body;
    root.innerHTML = '';
    root.appendChild(this.shell);

    this.injectCanonicalAndStructuredData();
    this.renderShell();
    this.renderGrid();
    this.renderModal();

    this.unsubscribe = this.store.subscribe(() => {
      this.syncToolbarInputs();
      this.renderGrid();
      this.renderModal();
    });

    window.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.store.modalOpen) {
      this.store.closeModal();
    }
  };

  private injectCanonicalAndStructuredData(): void {
    const canonicalUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>(
      'meta[property="og:url"]',
    );
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;

    const ldEl = document.getElementById('catalog-jsonld');
    if (ldEl) {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'CineVault XR Media Catalog',
        url: canonicalUrl,
        numberOfItems: this.store.items.length,
        itemListElement: this.store.items.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': item.category === 'movie' ? 'Movie' : 'TVSeries',
            name: item.title,
            datePublished: String(item.year),
            genre: item.genres,
            director: {'@type': 'Person', name: item.director},
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: item.rating,
              bestRating: 10,
              ratingCount: Math.max(12, this.store.getCommentsFor(item.id).length * 9),
            },
          },
        })),
      };
      ldEl.textContent = JSON.stringify(schema);
    }
  }

  private renderShell(): void {
    const s = getStrings(this.store.locale);
    const featured = this.store.getFeaturedItem();
    const featTitle =
      this.store.locale === 'hi' ? featured.titleHi : featured.title;
    const featSynopsis =
      this.store.locale === 'hi' ? featured.synopsisHi : featured.synopsis;
    const featCat = getCategoryLabel(featured.category, this.store.locale);

    const genres = this.store.getAllGenres();
    const years = this.store.getAllYears();

    this.shell.innerHTML = `
      <header class="cv-header">
        <div class="cv-container cv-header-inner">
          <a href="#top" class="cv-brand" id="cv-brand-home">CineVault</a>
          <nav class="cv-nav" aria-label="Primary categories">
            <button type="button" class="cv-nav-link ${this.store.filters.category === 'movie' ? 'is-active' : ''}" data-nav-cat="movie">${escapeHtml(s.navMovies)}</button>
            <button type="button" class="cv-nav-link ${this.store.filters.category === 'web-series' ? 'is-active' : ''}" data-nav-cat="web-series">${escapeHtml(s.navWebSeries)}</button>
            <button type="button" class="cv-nav-link ${this.store.filters.category === 'tv-series' ? 'is-active' : ''}" data-nav-cat="tv-series">${escapeHtml(s.navTvSeries)}</button>
            <button type="button" class="cv-nav-link ${this.store.filters.category === 'anime' ? 'is-active' : ''}" data-nav-cat="anime">${escapeHtml(s.navAnime)}</button>
          </nav>
          <button type="button" class="cv-btn-primary" id="cv-enter-xr-btn">
            ${escapeHtml(s.enterXrCta)}
          </button>
        </div>
      </header>

      <main id="top">
        <section class="cv-hero" aria-label="Featured spotlight">
          <div class="cv-hero-media">
            <img
              class="cv-hero-bg"
              src="${escapeHtml(featured.backdropUrl)}"
              alt="${escapeHtml(featTitle)}"
              referrerpolicy="no-referrer"
              fetchpriority="high"
              decoding="async"
            />
            <div class="cv-hero-scrim" aria-hidden="true"></div>
            <div class="cv-container">
              <div class="cv-hero-content">
                <div class="cv-kicker">
                  <span class="cv-kicker-accent">${escapeHtml(featCat)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${featured.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>★ ${featured.rating.toFixed(1)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(featured.maxQuality)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(featured.languages.join(' / '))}</span>
                </div>
                <h1 class="cv-hero-title">${escapeHtml(featTitle)}</h1>
                <p class="cv-hero-desc">${escapeHtml(featSynopsis)}</p>
                <div class="cv-hero-actions">
                  <button type="button" class="cv-btn-primary" id="cv-hero-inspect">
                    ${escapeHtml(s.heroWatchDetails)}
                  </button>
                  <button type="button" class="cv-hero-btn-ghost" id="cv-hero-dl">
                    ${escapeHtml(s.heroQuickDownload)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="cv-toolbar-section" aria-label="Search and advanced filters">
          <div class="cv-container">
            <div class="cv-toolbar-top">
              <div class="cv-segmented" role="tablist" aria-label="Category filter">
                <button type="button" class="cv-seg-btn ${this.store.filters.category === 'all' ? 'is-active' : ''}" data-seg-cat="all">${escapeHtml(s.navAll)}</button>
                <button type="button" class="cv-seg-btn ${this.store.filters.category === 'movie' ? 'is-active' : ''}" data-seg-cat="movie">${escapeHtml(s.navMovies)}</button>
                <button type="button" class="cv-seg-btn ${this.store.filters.category === 'web-series' ? 'is-active' : ''}" data-seg-cat="web-series">${escapeHtml(s.navWebSeries)}</button>
                <button type="button" class="cv-seg-btn ${this.store.filters.category === 'tv-series' ? 'is-active' : ''}" data-seg-cat="tv-series">${escapeHtml(s.navTvSeries)}</button>
                <button type="button" class="cv-seg-btn ${this.store.filters.category === 'anime' ? 'is-active' : ''}" data-seg-cat="anime">${escapeHtml(s.navAnime)}</button>
              </div>
              <div class="cv-toolbar-utilities">
                <button type="button" class="cv-utility-btn" id="cv-locale-btn">
                  ${this.store.locale === 'hi' ? 'English' : 'हिंदी'}
                </button>
                <button type="button" class="cv-utility-btn" id="cv-theme-btn">
                  ${this.store.theme === 'dark' ? escapeHtml(s.lightMode) : escapeHtml(s.darkMode)}
                </button>
              </div>
            </div>

            <div class="cv-filter-grid">
              <div class="cv-search-wrap">
                <span class="cv-search-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
                <input
                  id="cv-search-input"
                  class="cv-input has-icon"
                  type="search"
                  placeholder="${escapeHtml(s.searchPlaceholder)}"
                  value="${escapeHtml(this.store.filters.query)}"
                  aria-label="Search titles"
                />
              </div>

              <select id="cv-genre-select" class="cv-select" aria-label="Genre filter">
                <option value="all">${escapeHtml(s.allGenres)}</option>
                ${genres.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}
              </select>

              <select id="cv-quality-select" class="cv-select" aria-label="Quality filter">
                <option value="all">${escapeHtml(s.allQualities)}</option>
                <option value="4K UHD">4K UHD</option>
                <option value="1080p">1080p Full HD</option>
                <option value="720p">720p Mobile</option>
              </select>

              <select id="cv-lang-select" class="cv-select" aria-label="Language filter">
                <option value="all">${escapeHtml(s.allLanguages)}</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Japanese">Japanese</option>
                <option value="Dual Audio">Dual Audio</option>
              </select>

              <select id="cv-year-sort-select" class="cv-select" aria-label="Sort order">
                <option value="trending">${escapeHtml(s.sortTrending)}</option>
                <option value="rating">${escapeHtml(s.sortRating)}</option>
                <option value="newest">${escapeHtml(s.sortNewest)}</option>
                <option value="size-asc">${escapeHtml(s.sortSize)}</option>
              </select>

              <button type="button" class="cv-btn-secondary" id="cv-reset-btn">
                ${escapeHtml(s.resetFilters)}
              </button>
            </div>

            <div class="cv-results-bar">
              <h2 class="cv-section-heading">${escapeHtml(s.catalogHeading)}</h2>
              <div class="cv-meta-line">
                <select id="cv-year-select" class="cv-select" style="width:auto;min-height:34px;padding:4px 10px;font-size:0.8125rem;" aria-label="Release year filter">
                  <option value="all">${escapeHtml(s.allYears)}</option>
                  ${years.map((y) => `<option value="${y}">${y}</option>`).join('')}
                </select>
                <span class="cv-results-meta" id="cv-results-meta"></span>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Media catalog">
          <div class="cv-container">
            <div class="cv-grid" id="cv-catalog-grid"></div>
          </div>
        </section>
      </main>

      <footer class="cv-footer">
        <div class="cv-container cv-footer-inner">
          <span>${escapeHtml(s.footerCopy)}</span>
          <div class="cv-meta-line">
            <span>SEO Structured Data</span>
            <span class="cv-meta-sep">·</span>
            <span>Mobile Optimized</span>
            <span class="cv-meta-sep">·</span>
            <span>WebXR Spatial Cinema</span>
          </div>
        </div>
      </footer>

      <div class="cv-modal-backdrop" id="cv-modal-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="cv-modal-title">
        <div class="cv-modal">
          <div class="cv-modal-header">
            <div class="cv-modal-title-group">
              <h2 class="cv-modal-title" id="cv-modal-title"></h2>
              <div class="cv-meta-line" id="cv-modal-sub"></div>
            </div>
            <button type="button" class="cv-close-btn" id="cv-modal-close" aria-label="Close modal">✕</button>
          </div>
          <div class="cv-modal-body" id="cv-modal-body"></div>
        </div>
      </div>

      <div class="cv-toast" id="cv-toast" role="status" aria-live="polite"></div>
    `;

    this.gridEl = this.shell.querySelector('#cv-catalog-grid')!;
    this.resultsMetaEl = this.shell.querySelector('#cv-results-meta')!;
    this.modalBackdropEl = this.shell.querySelector('#cv-modal-backdrop')!;
    this.modalBodyEl = this.shell.querySelector('#cv-modal-body')!;
    this.modalTitleEl = this.shell.querySelector('#cv-modal-title')!;
    this.modalSubEl = this.shell.querySelector('#cv-modal-sub')!;
    this.toastEl = this.shell.querySelector('#cv-toast')!;

    this.bindShellEvents();
    this.syncToolbarInputs();
  }

  private bindShellEvents(): void {
    this.shell
      .querySelector('#cv-brand-home')
      ?.addEventListener('click', (e) => {
        e.preventDefault();
        this.store.resetFilters();
        window.scrollTo({top: 0, behavior: 'smooth'});
      });

    this.shell
      .querySelector('#cv-enter-xr-btn')
      ?.addEventListener('click', () => this.onEnterXr());

    this.shell
      .querySelector('#cv-hero-inspect')
      ?.addEventListener('click', () => {
        const featured = this.store.getFeaturedItem();
        this.selectedEpisodeIndex = 0;
        this.store.selectItem(featured.id, true);
      });

    this.shell
      .querySelector('#cv-hero-dl')
      ?.addEventListener('click', () => {
        const featured = this.store.getFeaturedItem();
        const pkg =
          featured.downloads.find((d) => d.quality === '1080p') ??
          featured.downloads[0];
        this.handleDownload(featured, pkg);
      });

    this.shell.querySelectorAll<HTMLButtonElement>('[data-nav-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.navCat as MediaCategory;
        this.store.setCategory(cat);
        this.gridEl.scrollIntoView({behavior: 'smooth', block: 'start'});
      });
    });

    this.shell.querySelectorAll<HTMLButtonElement>('[data-seg-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.segCat as 'all' | MediaCategory;
        this.store.setCategory(cat);
      });
    });

    this.shell
      .querySelector('#cv-theme-btn')
      ?.addEventListener('click', () => {
        this.store.toggleTheme();
        this.renderShell();
        this.renderGrid();
        this.renderModal();
      });

    this.shell
      .querySelector('#cv-locale-btn')
      ?.addEventListener('click', () => {
        this.store.toggleLocale();
        this.renderShell();
        this.renderGrid();
        this.renderModal();
      });

    const searchInput = this.shell.querySelector<HTMLInputElement>('#cv-search-input');
    searchInput?.addEventListener('input', () => {
      this.store.setFilter('query', searchInput.value);
    });

    const genreSelect = this.shell.querySelector<HTMLSelectElement>('#cv-genre-select');
    genreSelect?.addEventListener('change', () => {
      this.store.setFilter('genre', genreSelect.value);
    });

    const qualitySelect = this.shell.querySelector<HTMLSelectElement>('#cv-quality-select');
    qualitySelect?.addEventListener('change', () => {
      this.store.setQuality(qualitySelect.value as 'all' | MediaQuality);
    });

    const langSelect = this.shell.querySelector<HTMLSelectElement>('#cv-lang-select');
    langSelect?.addEventListener('change', () => {
      this.store.setLanguageFilter(langSelect.value as 'all' | MediaLanguage);
    });

    const yearSelect = this.shell.querySelector<HTMLSelectElement>('#cv-year-select');
    yearSelect?.addEventListener('change', () => {
      this.store.setFilter('year', yearSelect.value);
    });

    const sortSelect = this.shell.querySelector<HTMLSelectElement>('#cv-year-sort-select');
    sortSelect?.addEventListener('change', () => {
      this.store.setSort(sortSelect.value as SortOption);
    });

    this.shell
      .querySelector('#cv-reset-btn')
      ?.addEventListener('click', () => this.store.resetFilters());

    this.shell
      .querySelector('#cv-modal-close')
      ?.addEventListener('click', () => this.store.closeModal());

    this.modalBackdropEl.addEventListener('click', (e) => {
      if (e.target === this.modalBackdropEl) {
        this.store.closeModal();
      }
    });
  }

  private syncToolbarInputs(): void {
    const searchInput = this.shell.querySelector<HTMLInputElement>('#cv-search-input');
    if (searchInput && searchInput.value !== this.store.filters.query) {
      searchInput.value = this.store.filters.query;
    }

    const genreSelect = this.shell.querySelector<HTMLSelectElement>('#cv-genre-select');
    if (genreSelect) genreSelect.value = this.store.filters.genre;

    const qualitySelect = this.shell.querySelector<HTMLSelectElement>('#cv-quality-select');
    if (qualitySelect) qualitySelect.value = this.store.filters.quality;

    const langSelect = this.shell.querySelector<HTMLSelectElement>('#cv-lang-select');
    if (langSelect) langSelect.value = this.store.filters.language;

    const yearSelect = this.shell.querySelector<HTMLSelectElement>('#cv-year-select');
    if (yearSelect) yearSelect.value = this.store.filters.year;

    const sortSelect = this.shell.querySelector<HTMLSelectElement>('#cv-year-sort-select');
    if (sortSelect) sortSelect.value = this.store.filters.sort;

    this.shell.querySelectorAll<HTMLButtonElement>('[data-nav-cat]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.navCat === this.store.filters.category);
    });

    this.shell.querySelectorAll<HTMLButtonElement>('[data-seg-cat]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.segCat === this.store.filters.category);
    });
  }

  private renderGrid(): void {
    const s = getStrings(this.store.locale);
    const items = this.store.getFilteredItems();
    this.resultsMetaEl.textContent = s.resultsLabel(items.length);

    if (items.length === 0) {
      this.gridEl.innerHTML = `
        <div class="cv-empty">
          <h3>${escapeHtml(s.emptyHeading)}</h3>
          <p>${escapeHtml(s.emptyBody)}</p>
          <button type="button" class="cv-btn-primary" id="cv-empty-reset">
            ${escapeHtml(s.resetFilters)}
          </button>
        </div>
      `;
      this.gridEl
        .querySelector('#cv-empty-reset')
        ?.addEventListener('click', () => this.store.resetFilters());
      return;
    }

    this.gridEl.innerHTML = items
      .map((item) => {
        const title = this.store.locale === 'hi' ? item.titleHi : item.title;
        const synopsis =
          this.store.locale === 'hi' ? item.synopsisHi : item.synopsis;
        const catLabel = getCategoryLabel(item.category, this.store.locale);
        const commentCount = this.store.getCommentsFor(item.id).length;

        return `
          <article class="cv-card" data-item-id="${escapeHtml(item.id)}">
            <div class="cv-card-poster-wrap" data-open-id="${escapeHtml(item.id)}">
              <img
                class="cv-card-poster"
                src="${escapeHtml(item.posterUrl)}"
                alt="${escapeHtml(title)}"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
              />
              <div class="cv-card-scrim" aria-hidden="true"></div>
              <span class="cv-card-rating">★ ${item.rating.toFixed(1)}</span>
              <span class="cv-card-format">${escapeHtml(item.maxQuality)}</span>
            </div>
            <div class="cv-card-body">
              <h3 class="cv-card-title" data-open-id="${escapeHtml(item.id)}">${escapeHtml(title)}</h3>
              <div class="cv-meta-line">
                <span>${escapeHtml(catLabel)}</span>
                <span class="cv-meta-sep" aria-hidden="true">·</span>
                <span>${item.year}</span>
                <span class="cv-meta-sep" aria-hidden="true">·</span>
                <span>${escapeHtml(item.languages[0])}</span>
                <span class="cv-meta-sep" aria-hidden="true">·</span>
                <span>${commentCount} ${commentCount === 1 ? 'review' : 'reviews'}</span>
              </div>
              <p class="cv-card-synopsis">${escapeHtml(synopsis)}</p>
              <div class="cv-card-actions">
                <button type="button" class="cv-btn-secondary" data-open-id="${escapeHtml(item.id)}">
                  ${escapeHtml(s.viewDetails)}
                </button>
                <button type="button" class="cv-btn-primary" data-quick-dl="${escapeHtml(item.id)}">
                  ${escapeHtml(s.quickDownload)}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    this.gridEl.querySelectorAll<HTMLElement>('[data-open-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.openId;
        if (!id) return;
        this.selectedEpisodeIndex = 0;
        this.store.selectItem(id, true);
      });
    });

    this.gridEl
      .querySelectorAll<HTMLButtonElement>('[data-quick-dl]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.quickDl;
          const item = this.store.items.find((i) => i.id === id);
          if (!item) return;
          const mobilePkg =
            item.downloads.find((d) => d.quality === '1080p') ??
            item.downloads[0];
          this.handleDownload(item, mobilePkg);
        });
      });
  }

  private renderModal(): void {
    if (!this.store.modalOpen) {
      this.modalBackdropEl.hidden = true;
      return;
    }
    this.modalBackdropEl.hidden = false;

    const item = this.store.getSelectedItem();
    const s = getStrings(this.store.locale);
    const title = this.store.locale === 'hi' ? item.titleHi : item.title;
    const synopsis =
      this.store.locale === 'hi' ? item.synopsisHi : item.synopsis;
    const catLabel = getCategoryLabel(item.category, this.store.locale);
    const comments = this.store.getCommentsFor(item.id);

    this.modalTitleEl.textContent = title;
    this.modalSubEl.innerHTML = `
      <span>${escapeHtml(catLabel)}</span>
      <span class="cv-meta-sep">·</span>
      <span>${item.year}</span>
      <span class="cv-meta-sep">·</span>
      <span>★ ${item.rating.toFixed(1)}</span>
      <span class="cv-meta-sep">·</span>
      <span>${escapeHtml(item.genres.join(' / '))}</span>
    `;

    const episodesHtml =
      item.episodes && item.episodes.length > 0
        ? `
          <div class="cv-section-block">
            <div class="cv-block-header">
              <h3 class="cv-block-title">${escapeHtml(s.episodesTitle)}</h3>
              <span class="cv-results-meta">${item.episodes.length} episodes indexed</span>
            </div>
            <div class="cv-episode-strip">
              ${item.episodes
                .map(
                  (ep, idx) => `
                  <button
                    type="button"
                    class="cv-ep-btn ${idx === this.selectedEpisodeIndex ? 'is-active' : ''}"
                    data-ep-idx="${idx}"
                  >
                    S0${ep.season}E0${ep.number} · ${escapeHtml(ep.title)} (${escapeHtml(ep.duration)})
                  </button>
                `,
                )
                .join('')}
            </div>
          </div>
        `
        : '';

    this.modalBodyEl.innerHTML = `
      <div class="cv-detail-top">
        <img
          class="cv-detail-poster"
          src="${escapeHtml(item.posterUrl)}"
          alt="${escapeHtml(title)}"
          referrerpolicy="no-referrer"
        />
        <div>
          <p style="margin:0 0 12px;font-size:0.975rem;line-height:1.65;color:var(--text-primary);">
            ${escapeHtml(synopsis)}
          </p>
          <p style="margin:0;font-size:0.8125rem;color:var(--text-muted);">
            ${escapeHtml(item.licenseNote)}
          </p>
          <div class="cv-detail-specs">
            <div>
              <span class="cv-spec-label">${escapeHtml(s.directorLabel)}</span>
              <span class="cv-spec-value">${escapeHtml(item.director)}</span>
            </div>
            <div>
              <span class="cv-spec-label">${escapeHtml(s.audioLabel)}</span>
              <span class="cv-spec-value">${escapeHtml(item.languages.join(', '))}</span>
            </div>
            <div>
              <span class="cv-spec-label">${escapeHtml(s.runtimeLabel)}</span>
              <span class="cv-spec-value">${escapeHtml(item.duration)}</span>
            </div>
          </div>
        </div>
      </div>

      ${episodesHtml}

      <div class="cv-section-block">
        <div class="cv-block-header">
          <h3 class="cv-block-title">${escapeHtml(s.downloadsTitle)}</h3>
          <span class="cv-results-meta">${escapeHtml(s.downloadsSubtitle)}</span>
        </div>
        <div class="cv-download-list">
          ${item.downloads
            .map(
              (pkg) => `
              <div class="cv-download-row">
                <div>
                  <div class="cv-dl-name">${escapeHtml(pkg.label)}</div>
                  <div class="cv-dl-sub">${escapeHtml(pkg.audio)} · ${escapeHtml(pkg.format)}</div>
                </div>
                <div class="cv-dl-specs">
                  ${escapeHtml(pkg.quality)} · ${escapeHtml(pkg.codec)} · ${escapeHtml(pkg.sizeLabel)}
                </div>
                <button type="button" class="cv-btn-primary" data-dl-pkg="${escapeHtml(pkg.id)}">
                  ${escapeHtml(s.downloadBtn)}
                </button>
              </div>
            `,
            )
            .join('')}
        </div>
      </div>

      <div class="cv-section-block">
        <div class="cv-block-header">
          <h3 class="cv-block-title">${escapeHtml(s.commentsTitle)} (${comments.length})</h3>
        </div>
        <form class="cv-comment-form" id="cv-comment-form">
          <div class="cv-comment-form-row">
            <input
              id="cv-comment-author"
              class="cv-input"
              type="text"
              maxlength="48"
              placeholder="${escapeHtml(s.yourNamePlaceholder)}"
              aria-label="Your name"
            />
            <div class="cv-stars-picker" role="group" aria-label="Star rating">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `
                  <button
                    type="button"
                    class="cv-star-btn ${n <= this.pendingRating ? 'is-filled' : ''}"
                    data-star-val="${n}"
                    aria-label="Rate ${n} stars"
                  >★</button>
                `,
                )
                .join('')}
            </div>
          </div>
          <textarea
            id="cv-comment-text"
            class="cv-textarea"
            maxlength="400"
            required
            placeholder="${escapeHtml(s.yourCommentPlaceholder)}"
            aria-label="Comment text"
          ></textarea>
          <div style="display:flex;justify-content:flex-end;">
            <button type="submit" class="cv-btn-primary">${escapeHtml(s.postCommentBtn)}</button>
          </div>
        </form>
        <div class="cv-comments-list" id="cv-comments-list"></div>
      </div>
    `;

    // Episode selector handlers
    this.modalBodyEl
      .querySelectorAll<HTMLButtonElement>('[data-ep-idx]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedEpisodeIndex = Number(btn.dataset.epIdx ?? '0');
          this.renderModal();
        });
      });

    // Download handlers
    this.modalBodyEl
      .querySelectorAll<HTMLButtonElement>('[data-dl-pkg]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const pkgId = btn.dataset.dlPkg;
          const pkg = item.downloads.find((d) => d.id === pkgId);
          if (!pkg) return;
          const ep = item.episodes?.[this.selectedEpisodeIndex];
          const epTag = ep ? `S0${ep.season}E0${ep.number}` : undefined;
          this.handleDownload(item, pkg, epTag);
        });
      });

    // Rating star picker
    this.modalBodyEl
      .querySelectorAll<HTMLButtonElement>('[data-star-val]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          this.pendingRating = Number(btn.dataset.starVal ?? '5');
          this.modalBodyEl
            .querySelectorAll<HTMLButtonElement>('[data-star-val]')
            .forEach((sBtn) => {
              const v = Number(sBtn.dataset.starVal ?? '0');
              sBtn.classList.toggle('is-filled', v <= this.pendingRating);
            });
        });
      });

    // Comment submission
    const form = this.modalBodyEl.querySelector<HTMLFormElement>('#cv-comment-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const authorInput =
        this.modalBodyEl.querySelector<HTMLInputElement>('#cv-comment-author');
      const textInput =
        this.modalBodyEl.querySelector<HTMLTextAreaElement>('#cv-comment-text');
      if (!textInput || !textInput.value.trim()) return;
      this.store.addComment(
        item.id,
        authorInput?.value ?? '',
        this.pendingRating,
        textInput.value,
      );
      this.showToast(s.toastCommentAdded);
    });

    // Safe DOM construction for user comments
    const listEl = this.modalBodyEl.querySelector('#cv-comments-list')!;
    if (comments.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--text-secondary)';
      empty.style.margin = '0';
      empty.textContent = s.noCommentsYet;
      listEl.appendChild(empty);
      return;
    }

    for (const c of comments) {
      const card = document.createElement('article');
      card.className = 'cv-comment-item';

      const head = document.createElement('div');
      head.className = 'cv-comment-head';

      const author = document.createElement('span');
      author.className = 'cv-comment-author';
      author.textContent = c.author;

      const rating = document.createElement('span');
      rating.className = 'cv-comment-rating';
      rating.textContent = `${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)} (${c.rating}/5)`;

      head.append(author, rating);

      const body = document.createElement('p');
      body.className = 'cv-comment-body';
      body.textContent = c.text;

      const foot = document.createElement('div');
      foot.className = 'cv-comment-foot';

      const date = document.createElement('span');
      date.textContent = formatCommentDate(c.createdAt);

      const actions = document.createElement('div');
      actions.className = 'cv-comment-actions';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'cv-link-btn';
      likeBtn.textContent = `${s.helpfulBtn} (${c.likes})`;
      likeBtn.addEventListener('click', () => this.store.likeComment(c.id));
      actions.appendChild(likeBtn);

      if (c.userOwned) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cv-link-btn is-danger';
        delBtn.textContent = s.deleteBtn;
        delBtn.addEventListener('click', () => this.store.deleteComment(c.id));
        actions.appendChild(delBtn);
      }

      foot.append(date, actions);
      card.append(head, body, foot);
      listEl.appendChild(card);
    }
  }

  private handleDownload(
    item: MediaItem,
    pkg: MediaItem['downloads'][number],
    epTag?: string,
  ): void {
    const s = getStrings(this.store.locale);
    this.store.triggerDownload(item, pkg, epTag);
    const displayTitle = this.store.locale === 'hi' ? item.titleHi : item.title;
    this.showToast(
      s.toastDownloaded(displayTitle, epTag ? `${epTag} · ${pkg.quality}` : pkg.quality),
    );
  }

  private showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 3200);
  }

  dispose(): void {
    this.unsubscribe?.();
    window.removeEventListener('keydown', this.handleKeyDown);
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
  }
}
