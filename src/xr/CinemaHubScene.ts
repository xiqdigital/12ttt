import * as xb from 'xrblocks';

import {getCategoryLabel, getStrings} from '../data/i18n.ts';
import type {CatalogStore} from '../store/CatalogStore.ts';
import type {
  MediaCategory,
  MediaLanguage,
  MediaQuality,
  SortOption,
} from '../types.ts';
import {TheaterStage} from './TheaterStage.ts';

const ROW_BG = 'rgba(225, 226, 232, 0.04)';
const ACTIVE_ROW_BG = 'rgba(229, 160, 13, 0.22)';
const ACCENT_BG = '#e5a00d';
const ACCENT_INK = '#090b10';
const MUTED_TEXT = '#9aa3b2';

/**
 * Main XR Blocks Spatial Cinema scene.
 * Hosts three ergonomic world-space UICards synchronized live with CatalogStore:
 *   1. Left Card: Advanced Search & Multi-Axis Filter Console
 *   2. Center Card: Scrollable Media Catalog (Movies, Web Series, TV Series, Anime)
 *   3. Right Card: Title Details, Multi-Quality Download Links & Persisted User Comments
 */
export class CinemaHubScene extends xb.Script {
  private stage: TheaterStage;
  private unsubscribe?: () => void;

  // Left card controls
  private searchInput!: xb.UITextInput;
  private catButtons = new Map<'all' | MediaCategory, xb.UIButton>();
  private genreDropdown!: xb.UIDropdown;
  private qualityDropdown!: xb.UIDropdown;
  private langDropdown!: xb.UIDropdown;
  private sortDropdown!: xb.UIDropdown;
  private themeToggleBtn!: xb.UIButton;
  private localeToggleBtn!: xb.UIButton;

  // Center card controls
  private catalogCountText!: xb.UIText;
  private catalogScroll!: xb.UIScrollView;

  // Right card controls
  private detailPoster!: xb.UIImage;
  private detailTitle!: xb.UIText;
  private detailMeta!: xb.UIText;
  private detailSynopsis!: xb.UIText;
  private detailStatus!: xb.UIText;
  private downloadsContainer!: xb.UIPanel;
  private commentsContainer!: xb.UIPanel;
  private commentInput!: xb.UITextInput;
  private commentRatingBtn!: xb.UIButton;
  private pendingCommentRating = 5;

  private spatialThemeMode: 'dark' | 'glimmer' = 'dark';
  private cards: xb.UICard[] = [];
  private isSyncing = false;
  private validatedOnce = false;

  constructor(private readonly store: CatalogStore) {
    super();
    this.stage = new TheaterStage(store);
  }

  init(): void {
    xb.ui.theme = 'grayGlass';
    this.add(this.stage);

    const filterCard = this.buildFilterCard();
    const catalogCard = this.buildCatalogCard();
    const detailCard = this.buildDetailCard();

    filterCard.position.set(-0.74, 1.48, -1.24);
    filterCard.rotation.y = 0.28;

    catalogCard.position.set(0, 1.48, -1.36);
    catalogCard.rotation.y = 0;

    detailCard.position.set(0.74, 1.48, -1.24);
    detailCard.rotation.y = -0.28;

    this.cards = [filterCard, catalogCard, detailCard];
    this.add(filterCard, catalogCard, detailCard);

    this.unsubscribe = this.store.subscribe(() => this.syncAll());
    this.syncAll();
  }

  onSimulatorStarted(): void {
    document.body.classList.add('xr-active');
    this.syncAll();
  }

  onXRSessionStarted(): void {
    document.body.classList.add('xr-active');
    this.syncAll();
  }

  onXRSessionEnded(): void {
    document.body.classList.remove('xr-active');
  }

  update(): void {
    if (!this.validatedOnce && document.body.classList.contains('xr-active')) {
      const report = xb.ui.validate();
      if (report.ready) {
        this.validatedOnce = true;
      }
    }
  }

  private buildFilterCard(): xb.UICard {
    this.searchInput = new xb.UITextInput({
      ariaLabel: 'Search catalog',
      placeholder: 'Search titles, genre, cast...',
      value: this.store.filters.query,
      style: {width: '100%', height: 42, fontSize: 15},
      onInput: (val) => {
        if (!this.isSyncing) this.store.setFilter('query', val);
      },
    });

    const categories: Array<{key: 'all' | MediaCategory; label: string}> = [
      {key: 'all', label: 'All'},
      {key: 'movie', label: 'Movies'},
      {key: 'web-series', label: 'Web'},
      {key: 'tv-series', label: 'TV'},
      {key: 'anime', label: 'Anime'},
    ];

    const makeCatBtn = (key: 'all' | MediaCategory, label: string) => {
      const btn = new xb.UIButton({
        label,
        style: {flexGrow: 1, flexBasis: 0, height: 34, fontSize: 13},
        onClick: () => this.store.setCategory(key),
      });
      this.catButtons.set(key, btn);
      return btn;
    };

    const catRow = new xb.UIPanel({
      style: {
        width: '100%',
        flexDirection: 'column',
        gap: 6,
      },
      children: [
        new xb.UIPanel({
          style: {width: '100%', flexDirection: 'row', gap: 6},
          children: categories.slice(0, 3).map(({key, label}) => makeCatBtn(key, label)),
        }),
        new xb.UIPanel({
          style: {width: '100%', flexDirection: 'row', gap: 6},
          children: categories.slice(3).map(({key, label}) => makeCatBtn(key, label)),
        }),
      ],
    });

    this.genreDropdown = new xb.UIDropdown({
      ariaLabel: 'Filter by genre',
      value: this.store.filters.genre,
      options: [
        {value: 'all', label: 'Genre: All'},
        ...this.store.getAllGenres().map((g) => ({value: g, label: g})),
      ],
      style: {width: '100%'},
      onChange: (val) => {
        if (!this.isSyncing) this.store.setFilter('genre', val);
      },
    });

    this.qualityDropdown = new xb.UIDropdown({
      ariaLabel: 'Filter by video quality',
      value: this.store.filters.quality,
      options: [
        {value: 'all', label: 'Quality: All'},
        {value: '4K UHD', label: '4K UHD'},
        {value: '1080p', label: '1080p Full HD'},
        {value: '720p', label: '720p Mobile'},
      ],
      style: {width: '100%'},
      onChange: (val) => {
        if (!this.isSyncing) {
          this.store.setQuality(val as 'all' | MediaQuality);
        }
      },
    });

    this.langDropdown = new xb.UIDropdown({
      ariaLabel: 'Filter by audio language',
      value: this.store.filters.language,
      options: [
        {value: 'all', label: 'Language: All'},
        {value: 'Hindi', label: 'Hindi'},
        {value: 'English', label: 'English'},
        {value: 'Japanese', label: 'Japanese'},
        {value: 'Dual Audio', label: 'Dual Audio'},
      ],
      style: {width: '100%'},
      onChange: (val) => {
        if (!this.isSyncing) {
          this.store.setLanguageFilter(val as 'all' | MediaLanguage);
        }
      },
    });

    this.sortDropdown = new xb.UIDropdown({
      ariaLabel: 'Sort titles',
      value: this.store.filters.sort,
      options: [
        {value: 'trending', label: 'Sort: Trending'},
        {value: 'rating', label: 'Sort: Top Rated'},
        {value: 'newest', label: 'Sort: Newest'},
        {value: 'size-asc', label: 'Sort: Smallest'},
      ],
      style: {width: '100%'},
      onChange: (val) => {
        if (!this.isSyncing) this.store.setSort(val as SortOption);
      },
    });

    this.themeToggleBtn = new xb.UIButton({
      label: 'Dark Glass',
      icon: 'dark_mode',
      style: {flexGrow: 1, flexBasis: 0, height: 38, fontSize: 13},
      onClick: () => {
        this.spatialThemeMode =
          this.spatialThemeMode === 'dark' ? 'glimmer' : 'dark';
        xb.ui.theme =
          this.spatialThemeMode === 'dark' ? 'grayGlass' : 'glimmerOpaque';
        this.themeToggleBtn.label =
          this.spatialThemeMode === 'dark' ? 'Dark Glass' : 'Glimmer';
      },
    });

    this.localeToggleBtn = new xb.UIButton({
      label: 'हिंदी / EN',
      icon: 'translate',
      style: {flexGrow: 1, flexBasis: 0, height: 38, fontSize: 13},
      onClick: () => this.store.toggleLocale(),
    });

    const resetBtn = new xb.UIButton({
      label: 'Reset Filters',
      icon: 'restart_alt',
      style: {width: '100%', height: 38, fontSize: 14},
      onClick: () => this.store.resetFilters(),
    });

    const card = new xb.UICard({
      size: {width: 0.52, height: 0.72},
      manipulation: true,
      edge: true,
      style: {
        flexDirection: 'column',
        gap: 12,
        padding: 18,
      },
      children: [
        this.createCardHeader('tune', 'Search & Filters', 'Movies · Series · Anime'),
        this.searchInput,
        catRow,
        this.genreDropdown,
        this.qualityDropdown,
        this.langDropdown,
        this.sortDropdown,
        new xb.UIPanel({
          style: {width: '100%', flexDirection: 'row', gap: 8},
          children: [this.themeToggleBtn, this.localeToggleBtn],
        }),
        resetBtn,
      ],
    });
    card.name = 'CineVault Search & Filter Card';
    return card;
  }

  private buildCatalogCard(): xb.UICard {
    this.catalogCountText = new xb.UIText({
      text: '12 titles',
      style: {fontSize: 14, color: MUTED_TEXT},
    });

    this.catalogScroll = new xb.UIScrollView({
      ariaLabel: 'Media catalog list',
      style: {
        width: '100%',
        flexGrow: 1,
        flexBasis: 0,
        minHeight: 180,
        gap: 10,
      },
    });

    const card = new xb.UICard({
      size: {width: 0.68, height: 0.72},
      manipulation: true,
      edge: true,
      style: {
        flexDirection: 'column',
        gap: 12,
        padding: 18,
      },
      children: [
        new xb.UIPanel({
          style: {
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          },
          children: [
            this.createCardHeader(
              'movie',
              'CineVault XR',
              'Spatial Dark Theater Hub',
            ),
            this.catalogCountText,
          ],
        }),
        this.catalogScroll,
        new xb.UIPanel({
          style: {
            width: '100%',
            flexDirection: 'row',
            gap: 10,
            alignItems: 'center',
          },
          children: [
            new xb.UIButton({
              label: 'Back to Web Portal',
              icon: 'web',
              style: {flexGrow: 1, height: 42, fontSize: 14},
              onClick: () => {
                document.body.classList.remove('xr-active');
                xb.core.pause();
                void xb.core.webXRSessionManager?.endSession?.();
              },
            }),
            new xb.UIExitButton({
              onExit: async () => {
                document.body.classList.remove('xr-active');
                xb.core.pause();
                if (xb.core.webXRSessionManager?.currentSession) {
                  await xb.core.webXRSessionManager.endSession();
                }
              },
            }),
          ],
        }),
      ],
    });
    card.name = 'CineVault Media Catalog Card';
    return card;
  }

  private buildDetailCard(): xb.UICard {
    const initial = this.store.getSelectedItem();

    this.detailPoster = new xb.UIImage({
      src: initial.posterUrl,
      ariaLabel: initial.title,
      pointerEvents: 'none',
      style: {
        width: 82,
        height: 110,
        objectFit: 'cover',
        borderRadius: 10,
        flexShrink: 0,
      },
    });

    this.detailTitle = new xb.UIText({
      text: initial.title,
      style: {fontSize: 20, fontWeight: 'bold', lineHeight: 1.2},
    });

    this.detailMeta = new xb.UIText({
      text: '',
      style: {fontSize: 13, color: MUTED_TEXT, lineHeight: 1.35},
    });

    this.detailSynopsis = new xb.UIText({
      text: initial.synopsis,
      style: {fontSize: 13, lineHeight: 1.35, color: '#d0d5df'},
    });

    this.detailStatus = new xb.UIText({
      text: 'Select a quality below to download verified offline pack.',
      style: {fontSize: 12, color: '#f3b229'},
    });

    this.downloadsContainer = new xb.UIPanel({
      style: {width: '100%', flexDirection: 'column', gap: 6},
    });

    this.commentsContainer = new xb.UIPanel({
      style: {width: '100%', flexDirection: 'column', gap: 6},
    });

    this.commentInput = new xb.UITextInput({
      ariaLabel: 'Write a user comment',
      placeholder: 'Write a review comment...',
      style: {width: '100%', height: 38, fontSize: 14},
      onSubmit: () => this.submitSpatialComment(),
    });

    this.commentRatingBtn = new xb.UIButton({
      label: '5★',
      style: {width: 68, height: 36, fontSize: 14},
      onClick: () => {
        this.pendingCommentRating =
          this.pendingCommentRating <= 1 ? 5 : this.pendingCommentRating - 1;
        this.commentRatingBtn.label = `${this.pendingCommentRating}★`;
      },
    });

    const postBtn = new xb.UIButton({
      label: 'Post Review',
      icon: 'send',
      style: {
        flexGrow: 1,
        height: 36,
        fontSize: 14,
        backgroundColor: ACCENT_BG,
        color: ACCENT_INK,
      },
      onClick: () => this.submitSpatialComment(),
    });

    const detailScroll = new xb.UIScrollView({
      ariaLabel: 'Title downloads and reviews',
      style: {
        width: '100%',
        flexGrow: 1,
        flexBasis: 0,
        minHeight: 180,
        gap: 12,
      },
      children: [
        new xb.UIPanel({
          style: {
            width: '100%',
            flexDirection: 'row',
            gap: 12,
            alignItems: 'flex-start',
          },
          children: [
            this.detailPoster,
            new xb.UIPanel({
              style: {flexGrow: 1, flexDirection: 'column', gap: 4},
              children: [this.detailTitle, this.detailMeta, this.detailSynopsis],
            }),
          ],
        }),
        this.detailStatus,
        new xb.UIText({
          text: 'Download Links',
          style: {fontSize: 15, fontWeight: 'bold'},
        }),
        this.downloadsContainer,
        new xb.UIText({
          text: 'User Comments',
          style: {fontSize: 15, fontWeight: 'bold'},
        }),
        this.commentInput,
        new xb.UIPanel({
          style: {width: '100%', flexDirection: 'row', gap: 8},
          children: [this.commentRatingBtn, postBtn],
        }),
        this.commentsContainer,
      ],
    });

    const card = new xb.UICard({
      size: {width: 0.58, height: 0.72},
      manipulation: true,
      edge: true,
      style: {
        flexDirection: 'column',
        gap: 10,
        padding: 18,
      },
      children: [
        this.createCardHeader(
          'download',
          'Downloads & Reviews',
          'Multi-Quality Packs + Comments',
        ),
        detailScroll,
      ],
    });
    card.name = 'CineVault Detail, Downloads & Comments Card';
    return card;
  }

  private createCardHeader(
    icon: string,
    title: string,
    subtitle: string,
  ): xb.UIPanel {
    return new xb.UIPanel({
      style: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      },
      children: [
        new xb.UIIcon({
          icon,
          style: {width: 26, height: 26, color: '#e5a00d', flexShrink: 0},
        }),
        new xb.UIPanel({
          style: {flexDirection: 'column', gap: 2},
          children: [
            new xb.UIText({
              text: title,
              style: {fontSize: 20, fontWeight: 'bold', lineHeight: 1.15},
            }),
            new xb.UIText({
              text: subtitle,
              style: {fontSize: 13, color: MUTED_TEXT, lineHeight: 1.2},
            }),
          ],
        }),
      ],
    });
  }

  private submitSpatialComment(): void {
    const text = this.commentInput.value.trim();
    if (!text) {
      this.detailStatus.text = 'Type a comment before posting.';
      return;
    }
    const item = this.store.getSelectedItem();
    this.store.addComment(item.id, 'XR Viewer', this.pendingCommentRating, text);
    this.commentInput.value = '';
    this.detailStatus.text = 'Comment posted and saved.';
  }

  private syncAll(): void {
    this.isSyncing = true;
    try {
      this.syncFiltersUI();
      this.syncCatalogList();
      this.syncDetailCard();
      this.stage.syncWithSelection();
    } finally {
      this.isSyncing = false;
    }
  }

  private syncFiltersUI(): void {
    if (this.searchInput.value !== this.store.filters.query) {
      this.searchInput.value = this.store.filters.query;
    }
    this.genreDropdown.value = this.store.filters.genre;
    this.qualityDropdown.value = this.store.filters.quality;
    this.langDropdown.value = this.store.filters.language;
    this.sortDropdown.value = this.store.filters.sort;

    for (const [key, btn] of this.catButtons.entries()) {
      const active = this.store.filters.category === key;
      btn.style.backgroundColor = active ? ACCENT_BG : ROW_BG;
      btn.style.color = active ? ACCENT_INK : '#e1e2e8';
    }
  }

  private syncCatalogList(): void {
    const items = this.store.getFilteredItems();
    const strings = getStrings(this.store.locale);
    this.catalogCountText.text = strings.resultsLabel(items.length);

    this.clearUiChildren(this.catalogScroll);

    if (items.length === 0) {
      this.catalogScroll.add(
        new xb.UIText({
          text: `${strings.emptyHeading}\n${strings.emptyBody}`,
          style: {
            width: '100%',
            padding: 20,
            fontSize: 16,
            textAlign: 'center',
            color: MUTED_TEXT,
            whiteSpace: 'pre-line',
          },
        }),
      );
      return;
    }

    for (const item of items) {
      const isSelected = item.id === this.store.selectedId;
      const titleText =
        this.store.locale === 'hi' ? item.titleHi : item.title;
      const catLabel = getCategoryLabel(item.category, this.store.locale);

      const row = new xb.UIPanel({
        style: {
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          padding: 10,
          borderRadius: 12,
          backgroundColor: isSelected ? ACTIVE_ROW_BG : ROW_BG,
        },
        children: [
          new xb.UIImage({
            src: item.posterUrl,
            ariaLabel: titleText,
            pointerEvents: 'none',
            style: {
              width: 52,
              height: 68,
              objectFit: 'cover',
              borderRadius: 8,
              flexShrink: 0,
            },
          }),
          new xb.UIPanel({
            style: {flexGrow: 1, flexDirection: 'column', gap: 3},
            children: [
              new xb.UIText({
                text: titleText,
                style: {fontSize: 16, fontWeight: 'bold', lineHeight: 1.2},
              }),
              new xb.UIText({
                text: `${catLabel} · ${item.year} · ★ ${item.rating.toFixed(1)} · ${item.maxQuality}`,
                style: {fontSize: 13, color: MUTED_TEXT, lineHeight: 1.25},
              }),
              new xb.UIText({
                text: item.languages.join(' / '),
                style: {fontSize: 12, color: '#cbd5e1'},
              }),
            ],
          }),
          new xb.UIButton({
            label: isSelected ? 'Open' : 'View',
            style: {
              width: 78,
              height: 36,
              fontSize: 13,
              backgroundColor: isSelected ? ACCENT_BG : 'rgba(255,255,255,0.1)',
              color: isSelected ? ACCENT_INK : '#ffffff',
            },
            onClick: () => this.store.selectItem(item.id, false),
          }),
        ],
      });
      this.catalogScroll.add(row);
    }
  }

  private syncDetailCard(): void {
    const item = this.store.getSelectedItem();
    const titleText = this.store.locale === 'hi' ? item.titleHi : item.title;
    const synopsisText =
      this.store.locale === 'hi' ? item.synopsisHi : item.synopsis;
    const catLabel = getCategoryLabel(item.category, this.store.locale);

    this.detailPoster.src = item.posterUrl;
    this.detailTitle.text = titleText;
    this.detailMeta.text = `${catLabel} · ${item.year} · ★ ${item.rating.toFixed(1)}\n${item.duration} · ${item.languages.join(', ')}`;
    this.detailSynopsis.text = synopsisText;

    // Downloads
    this.clearUiChildren(this.downloadsContainer);
    for (const pkg of item.downloads) {
      const btn = new xb.UIButton({
        label: `${pkg.quality} · ${pkg.sizeLabel} (${pkg.codec})`,
        icon: 'download',
        style: {
          width: '100%',
          height: 38,
          fontSize: 13,
          justifyContent: 'flex-start',
        },
        onClick: () => {
          this.store.triggerDownload(item, pkg);
          this.detailStatus.text = `Downloaded: ${pkg.label} (${pkg.sizeLabel})`;
        },
      });
      this.downloadsContainer.add(btn);
    }

    // Comments
    this.clearUiChildren(this.commentsContainer);
    const comments = this.store.getCommentsFor(item.id);
    if (comments.length === 0) {
      this.commentsContainer.add(
        new xb.UIText({
          text: 'No user comments yet. Be the first to review.',
          style: {fontSize: 13, color: MUTED_TEXT},
        }),
      );
      return;
    }

    for (const comment of comments.slice(0, 6)) {
      const stars = '★'.repeat(comment.rating) + '☆'.repeat(5 - comment.rating);
      const commentPanel = new xb.UIPanel({
        style: {
          width: '100%',
          flexDirection: 'column',
          gap: 4,
          padding: 10,
          borderRadius: 10,
          backgroundColor: ROW_BG,
        },
        children: [
          new xb.UIPanel({
            style: {
              width: '100%',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            },
            children: [
              new xb.UIText({
                text: `${comment.author}  ${stars}`,
                style: {fontSize: 13, fontWeight: 'bold', color: '#f3b229'},
              }),
              new xb.UIButton({
                label: `👍 ${comment.likes}`,
                style: {height: 26, fontSize: 12, padding: 6},
                onClick: () => this.store.likeComment(comment.id),
              }),
            ],
          }),
          new xb.UIText({
            text: comment.text,
            style: {fontSize: 13, lineHeight: 1.35, color: '#e2e8f0'},
          }),
        ],
      });
      this.commentsContainer.add(commentPanel);
    }
  }

  private clearUiChildren(parent: xb.UIElement): void {
    const existing = [...parent.children];
    for (const child of existing) {
      child.removeFromParent();
    }
  }

  dispose(): void {
    this.unsubscribe?.();
    this.stage.dispose();
    for (const card of this.cards) {
      card.removeFromParent();
    }
  }
}
