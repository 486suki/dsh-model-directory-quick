window.__ModuleLoader__.load({
  id: '@local/dsh-model-directory-quick',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;

    const KEY_FAVORITES = 'dsh-model-directory-quick:favorites:v1';
    const KEY_COLLAPSED = 'dsh-model-directory-quick:collapsed:v1';
    const SEP = '\u0000';
    const keyOf = (provider, model) => provider + SEP + model;
    const OFF_HIDDEN = new Set(['deepseek-account', 'deepseek-official']);

    const DICT = {
      zh: {
        menuLabel: '模型目录',
        title: '模型目录',
        badgeLive: '实时目录',
        brandSub: '读取 DSH 共享模型目录',
        quickViews: '快捷视图',
        allModels: '全部模型',
        favorites: '我的常用',
        sources: '模型来源',
        searchPlaceholder: '搜索全部模型、系列或描述…',
        refresh: '重新读取模型目录',
        close: '关闭',
        collapseAll: '全部折叠',
        expandAll: '全部展开',
        loading: '正在读取模型目录…',
        empty: '暂无可用模型',
        noMatch: '没有匹配的模型',
        emptyFavorites: '还没有收藏。在全部模型中点击星标即可固定。',
        sortOrder: '目录顺序',
        summary: (entries, groups) => `共 ${entries} 个可选条目 · ${groups} 个目录分组`,
        refreshing: '正在刷新…',
        refreshFailed: '刷新失败，当前显示上次读取的目录',
        loadErrorTitle: '目录加载失败',
        current: '当前',
        currentUnavailable: '当前选择不在目录中',
        chooseModel: '请选择模型',
        effort: 'Reasoning effort',
        providerDefault: 'Default',
        nextMessage: '选择从下一条消息生效，当前回复不中断',
        star: '加入我的常用',
        unstar: '取消常用',
        collapsed: '已折叠',
        expanded: '展开中',
        searchMatch: '匹配',
        failures: (n) => `${n} 个来源加载失败`,
        retry: '重试',
        footerAuto: '界面由共享目录自动生成',
        footerKeys: 'Esc 关闭 · / 搜索',
        staleFavorites: (n) => `另有 ${n} 个收藏模型当前不可用`,
        unavailable: '当前无法提交模型选择',
        failure: '模型选择失败',
        groupToggle: '展开或折叠来源',
        searchFocus: '搜索模型',
        clearSearch: '清除搜索',
        closeDialog: '关闭模型目录',
        legendFree: '免费',
        legendLow: '低倍',
        legendMid: '中倍',
        legendHigh: '高倍',
      },
      en: {
        menuLabel: 'Model directory',
        title: 'Model directory',
        badgeLive: 'Live catalog',
        brandSub: 'Reads the shared DSH model catalog',
        quickViews: 'Quick views',
        allModels: 'All models',
        favorites: 'My favorites',
        sources: 'Model sources',
        searchPlaceholder: 'Search all models, families or descriptions…',
        refresh: 'Reload model catalog',
        close: 'Close',
        collapseAll: 'Collapse all',
        expandAll: 'Expand all',
        loading: 'Loading the model catalog…',
        empty: 'No models available',
        noMatch: 'No matching models',
        emptyFavorites: 'No favorites yet. Star a model under All models to pin it here.',
        sortOrder: 'Catalog order',
        summary: (entries, groups) => `${entries} selectable entries · ${groups} catalog groups`,
        refreshing: 'Refreshing…',
        refreshFailed: 'Refresh failed — showing the last loaded catalog',
        loadErrorTitle: 'Catalog failed to load',
        current: 'Current',
        currentUnavailable: 'The current selection is not in the catalog',
        chooseModel: 'Choose a model',
        effort: 'Reasoning effort',
        providerDefault: 'Default',
        nextMessage: 'Selection applies from the next message; the current reply continues',
        star: 'Add to favorites',
        unstar: 'Remove from favorites',
        collapsed: 'Collapsed',
        expanded: 'Expanded',
        searchMatch: 'match',
        failures: (n) => `${n} provider${n === 1 ? '' : 's'} failed to load`,
        retry: 'Retry',
        footerAuto: 'Built from the shared live catalog',
        footerKeys: 'Esc to close · / to search',
        staleFavorites: (n) => `${n} favorite${n === 1 ? ' is' : 's are'} currently unavailable`,
        unavailable: 'A model selection cannot be submitted right now',
        failure: 'Model selection failed',
        groupToggle: 'Expand or collapse source',
        searchFocus: 'Search models',
        clearSearch: 'Clear search',
        closeDialog: 'Close model directory',
      legendFree: 'Free',
      legendLow: 'Low',
      legendMid: 'Mid',
      legendHigh: 'High',
      },
    };
    function texts(active) {
      return String(active || 'zh').toLowerCase().startsWith('en') ? DICT.en : DICT.zh;
    }

    // Presentation only: give every model source a stable colour so it is easy to
    // recognise across the sidebar, group headers, rows and the current card.
    // Behaviour never branches on these names.
    const FALLBACK_COLORS = ['#00e5ff', '#2bff88', '#d16bff', '#ff8c1a', '#ff5cc8', '#b6ff3b', '#ff5c7c', '#7b8cff'];
    function providerColor(provider) {
      const signature = `${provider && provider.id ? provider.id : ''} ${provider && provider.name ? provider.name : ''}`.toLowerCase();
      if (signature.includes('workbuddy')) return '#2bff88';
      if (signature.includes('opencode')) return '#00b3ff';
      if (signature.includes('modelgo')) return '#d16bff';
      if (signature.includes('ollama')) return '#ff8c1a';
      if (/deepseek.*api/.test(signature)) return '#00f0ff';
      if (/deepseek.*(account|账号)/.test(signature)) return '#7b8cff';
      let hash = 0;
      for (let i = 0; i < signature.length; i++) hash = ((hash << 5) - hash + signature.charCodeAt(i)) | 0;
      return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
    }

    const ICON_PATHS = {
      search: ['circle:11,11,6.5', 'path:m16 16 4.5 4.5'],
      x: ['path:m6 6 12 12M18 6 6 18'],
      refresh: ['path:M20 11a8 8 0 1 0-2.35 6.25M20 4v7h-7'],
      chevronDown: ['path:m6 9 6 6 6-6'],
      chevronUp: ['path:m6 15 6-6 6 6'],
      chevronRight: ['path:m9 6 6 6-6 6'],
      layers: ['path:m12 3 9 5-9 5-9-5 9-5Z', 'path:m3 13 9 5 9-5', 'path:m3 17 9 5 9-5'],
      star: ['path:m12 3.5 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.5Z'],
      check: ['path:m5 12.5 4.3 4.3L19 7'],
      info: ['circle:12,12,9', 'path:M12 11v5.5M12 7.5v.1'],
      alert: ['path:M12 3.8 2.7 19.3h18.6L12 3.8Z', 'path:M12 9.5v4.6M12 17.2v.1'],
    };
    function Icon({ name, size = 16, filled = false, className = '' }) {
      const children = (ICON_PATHS[name] || []).map((spec, i) => {
        const cut = spec.indexOf(':');
        const type = spec.slice(0, cut);
        const data = spec.slice(cut + 1);
        if (type === 'circle') {
          const [cx, cy, r] = data.split(',').map(Number);
          return h('circle', { key: i, cx, cy, r });
        }
        return h('path', { key: i, d: data });
      });
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: filled ? 'currentColor' : 'none',
        stroke: 'currentColor', strokeWidth: filled ? 1.1 : 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, className: 'mdq-icon ' + className, focusable: false,
      }, children);
    }

    function readJSON(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return fallback;
        const value = JSON.parse(raw);
        return value === null || typeof value !== 'object' ? fallback : value;
      } catch { return fallback; }
    }
    function writeJSON(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode / quota */ }
    }
    function loadFavorites() {
      const value = readJSON(KEY_FAVORITES, []);
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
    }
    function loadCollapsed() {
      const value = readJSON(KEY_COLLAPSED, null);
      if (value === null) return null;
      return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'boolean'));
    }
    function toneClass(tone) {
      const t = String(tone || '').toLowerCase();
      if (t.includes('success') || t.includes('green')) return 'mdq-badge-success';
      if (t.includes('warn') || t.includes('amber')) return 'mdq-badge-warn';
      if (t.includes('error') || t.includes('danger') || t.includes('red')) return 'mdq-badge-error';
      if (t.includes('info') || t.includes('blue') || t.includes('new')) return 'mdq-badge-new';
      return '';
    }
    function badgeClass(text, tone) {
      const value = String(text || '').trim();
      if (/^(?:新|new)$/i.test(value)) return 'mdq-badge-new';
      if (/^(?:v\d+(?:\.\d+)*|版本[\s.:-]*\S*|\d{3,4})$/i.test(value)) return '';
      return toneClass(tone);
    }
    function badgeText(model, resolveText) {
      const badge = model && model.badge;
      if (!badge || badge.text === undefined || badge.text === null) return '';
      try {
        const resolved = resolveText ? resolveText(badge.text) : badge.text;
        if (typeof resolved === 'string' && resolved.trim()) return resolved;
        return typeof badge.text === 'string' ? badge.text : '';
      } catch {
        return typeof badge.text === 'string' ? badge.text : '';
      }
    }
    function badgesFor(model, resolveText) {
      const text = badgeText(model, resolveText);
      return text ? [{ text, cls: badgeClass(text, model.badge && model.badge.tone) }] : [];
    }

    /** Split a provider-authored suffix such as "DeepSeek-V4.1-Flash · x0.11". */
    function splitModelName(name) {
      const text = String(name || '');
      const match = text.match(/^(.*?)(?:\s*[·•]\s*|\s+)([x×]\d+(?:\.\d+)?)\s*$/i);
      if (match && match[1].trim()) return { base: match[1].trim(), multiplier: match[2] };
      return { base: text, multiplier: '' };
    }
    function multiplierTier(value) {
      const number = Number.parseFloat(String(value || '').replace(/^[x×]/i, ''));
      if (!Number.isFinite(number)) return 'mid';
      if (number === 0) return 'free';
      if (number <= 0.10) return 'low';
      if (number <= 0.50) return 'mid';
      return 'high';
    }
    function nameParts(name) {
      const parsed = splitModelName(name);
      return h(React.Fragment, null,
        h('strong', { key: 'base' }, parsed.base),
        parsed.multiplier ? h('span', {
          key: 'mult',
          className: 'mdq-name-mult mdq-mult-' + multiplierTier(parsed.multiplier),
          title: parsed.multiplier,
        }, parsed.multiplier) : null,
      );
    }

    const CSS = `
/* menu row added to the built-in model menu */
.mdq-menu-option{display:flex;align-items:center;gap:7px;width:auto;min-width:100%;height:34px;padding:0 8px;border:none;border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-primary,#172033);font:inherit;font-size:13px;line-height:20px;cursor:pointer;text-align:left;outline:none}
.mdq-menu-option:hover:not(:disabled),.mdq-menu-option:focus-visible{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}
.mdq-menu-option:disabled{opacity:.5;cursor:default}
.mdq-menu-option-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mdq-menu-option .mdq-icon{flex:0 0 auto}

.mdq-overlay{--mdq-bg:#fff;--mdq-surface:#f4f7fa;--mdq-surface-2:color-mix(in srgb,var(--mdq-surface) 62%,var(--mdq-bg));--mdq-line:#e5eaf1;--mdq-line-2:#cdd7e5;--mdq-ink:#172033;--mdq-muted:color-mix(in srgb,#64748b 88%,#172033);--mdq-accent:#3560f4;--mdq-ok:#07856f;--mdq-warn:#b07518;--mdq-bad:#c43f3f;--mdq-fav:#e5a300;--mdq-neon-green:#39d98a;--mdq-neon-cyan:#12c2e0;--mdq-neon-amber:#f0b90b;--mdq-neon-red:#f25570;--mdq-neon-violet:#b45cf0;--mdq-neon-orange:#f08a24;--mdq-neon-blue:#1aa4f0;position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:16px;background:color-mix(in srgb,#0f172a 42%,transparent);-webkit-backdrop-filter:blur(6px) saturate(1.08);backdrop-filter:blur(6px) saturate(1.08);color:var(--mdq-ink);font-family:inherit}
.mdq-overlay *{box-sizing:border-box}
.mdq-modal{position:relative;width:min(960px,calc(100vw - 32px));height:min(788px,calc(100vh - 32px));display:flex;flex-direction:column;overflow:hidden;border-radius:20px;border:1px solid color-mix(in srgb,var(--mdq-line-2) 88%,transparent);background:var(--mdq-bg);box-shadow:0 40px 90px -30px color-mix(in srgb,black 50%,transparent),0 12px 30px -10px color-mix(in srgb,black 20%,transparent),inset 0 1px 0 color-mix(in srgb,white 55%,transparent);outline:none;animation:mdq-enter .17s cubic-bezier(.2,.8,.2,1) both}
.mdq-modal:before{content:"";position:absolute;left:-140px;top:-180px;width:460px;height:360px;z-index:0;pointer-events:none;background:radial-gradient(circle,color-mix(in srgb,var(--mdq-accent) 10%,transparent) 0%,transparent 68%)}
@keyframes mdq-enter{from{opacity:0;transform:translateY(8px) scale(.988)}to{opacity:1;transform:none}}
.mdq-shell{position:relative;z-index:1;flex:1;min-height:0;display:flex}
.mdq-nav{flex:0 0 224px;min-width:0;padding:18px 12px 14px;display:flex;flex-direction:column;border-right:1px solid var(--mdq-line);background:linear-gradient(180deg,color-mix(in srgb,var(--mdq-surface) 92%,var(--mdq-bg)),color-mix(in srgb,var(--mdq-surface) 52%,var(--mdq-bg)))}
.mdq-brand{display:flex;align-items:center;gap:10px;padding:0 6px 16px}
.mdq-brand-mark{width:36px;height:36px;flex:0 0 auto;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(140deg,color-mix(in srgb,var(--mdq-accent) 92%,#00e5ff) 0%,color-mix(in srgb,var(--mdq-accent) 58%,#b45cf0) 100%);color:#fff;box-shadow:0 9px 20px -8px color-mix(in srgb,var(--mdq-accent) 68%,transparent),inset 0 1px 0 rgba(255,255,255,.34)}
.mdq-brand-title{font-size:15.5px;line-height:1.25;font-weight:740;letter-spacing:-.2px;color:var(--mdq-ink)}
.mdq-brand-sub{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:10px;line-height:1.3;color:var(--mdq-ok);white-space:nowrap;font-weight:600}
.mdq-live-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--mdq-ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--mdq-ok) 18%,transparent);flex:0 0 auto}
.mdq-nav-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:2px;scrollbar-width:thin}
.mdq-nav-scroll::-webkit-scrollbar{width:5px}
.mdq-nav-scroll::-webkit-scrollbar-thumb{border-radius:5px;background:var(--mdq-line-2)}
.mdq-nav-section{padding:0 10px 7px;font-size:10px;font-weight:760;letter-spacing:1.1px;text-transform:uppercase;color:var(--mdq-muted);opacity:.85}
.mdq-nav-section+.mdq-nav-item{margin-top:0}
.mdq-nav-rule{height:1px;margin:14px 10px;background:var(--mdq-line)}
.mdq-nav-item{position:relative;width:100%;display:flex;align-items:center;gap:9px;min-height:36px;padding:0 10px;margin:0 0 3px;border:none;border-radius:10px;background:transparent;color:var(--mdq-muted);font:inherit;font-size:12.6px;line-height:1.3;text-align:left;cursor:pointer;outline:none;transition:background .12s ease,color .12s ease}
.mdq-nav-item:hover{background:color-mix(in srgb,var(--mdq-ink) 5%,transparent);color:var(--mdq-ink)}
.mdq-nav-item:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-nav-item.active{background:color-mix(in srgb,var(--mdq-accent) 11%,transparent);color:var(--mdq-accent);font-weight:700;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mdq-accent) 16%,transparent)}
.mdq-nav-item.active:before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:3px;background:var(--mdq-provider,var(--mdq-accent))}
.mdq-nav-item .mdq-icon{flex:0 0 auto;color:var(--mdq-muted)}
.mdq-nav-item.active .mdq-icon{color:var(--mdq-accent)}
.mdq-nav-item.mdq-nav-fav .mdq-icon{color:var(--mdq-fav)}
.mdq-nav-item.mdq-nav-fav.active{--mdq-provider:var(--mdq-fav);background:color-mix(in srgb,var(--mdq-fav) 15%,transparent);color:color-mix(in srgb,var(--mdq-fav) 72%,var(--mdq-ink));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mdq-fav) 24%,transparent)}
.mdq-nav-item.mdq-nav-fav.active .mdq-icon{color:var(--mdq-fav)}
.mdq-nav-item.mdq-nav-provider.active{background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 14%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 68%,var(--mdq-ink));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 22%,transparent)}
.mdq-nav-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mdq-nav-count{margin-left:auto;min-width:24px;height:20px;display:inline-flex;align-items:center;justify-content:center;padding:0 6px;border-radius:6px;background:color-mix(in srgb,var(--mdq-muted) 12%,transparent);color:var(--mdq-muted);font-size:10.4px;font-weight:720;font-variant-numeric:tabular-nums;flex:0 0 auto}
.mdq-nav-item.active .mdq-nav-count{background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 18%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 70%,var(--mdq-ink))}
.mdq-main{position:relative;flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;padding:20px 22px 12px;background:radial-gradient(circle at 100% 0%,color-mix(in srgb,var(--mdq-accent) 3.5%,transparent),transparent 42%),var(--mdq-bg)}
.mdq-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.mdq-head h2{margin:0;font-size:20px;line-height:1.25;font-weight:740;letter-spacing:-.4px;color:var(--mdq-ink)}
.mdq-head .mdq-sub{margin-top:3px;font-size:11.2px;line-height:1.45;color:var(--mdq-muted)}
.mdq-head-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}
.mdq-icon-btn{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--mdq-muted);cursor:pointer;outline:none;transition:background .12s ease,color .12s ease,border-color .12s ease}
.mdq-icon-btn:hover:not(:disabled){background:var(--mdq-surface-2);border-color:var(--mdq-line);color:var(--mdq-ink)}
.mdq-icon-btn:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-icon-btn:disabled{opacity:.5;cursor:default}
.mdq-spin{animation:mdq-spin .9s linear infinite}
@keyframes mdq-spin{to{transform:rotate(360deg)}}
.mdq-tools{display:flex;align-items:center;gap:8px;margin-top:12px}
.mdq-search{flex:1;min-width:0;height:40px;display:flex;align-items:center;gap:8px;padding:0 11px;border:1px solid var(--mdq-line);border-radius:11px;background:var(--mdq-surface-2);color:var(--mdq-muted);box-shadow:inset 0 1px 2px color-mix(in srgb,black 2%,transparent);transition:border-color .14s ease,box-shadow .14s ease}
.mdq-search:focus-within{border-color:color-mix(in srgb,var(--mdq-accent) 62%,var(--mdq-line));box-shadow:0 0 0 3px color-mix(in srgb,var(--mdq-accent) 11%,transparent)}
.mdq-search input{flex:1;min-width:0;height:100%;padding:0;border:none;outline:none;background:transparent;color:var(--mdq-ink);font:inherit;font-size:12.8px;-webkit-appearance:none;appearance:none}
.mdq-search input::placeholder{color:var(--mdq-muted);opacity:.82}
.mdq-search input::-webkit-search-decoration,.mdq-search input::-webkit-search-cancel-button,.mdq-search input::-webkit-search-results-button,.mdq-search input::-webkit-search-results-decoration{-webkit-appearance:none;appearance:none;display:none}
.mdq-search-hint{display:inline-flex;align-items:center;flex:0 0 auto;opacity:.85}
.mdq-search .mdq-clear{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border:none;border-radius:50%;background:color-mix(in srgb,var(--mdq-ink) 9%,transparent);color:var(--mdq-muted);cursor:pointer;outline:none}
.mdq-search .mdq-clear:hover{color:var(--mdq-ink)}
.mdq-fold-all{height:34px;display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;padding:0 11px;border:1px solid var(--mdq-line);border-radius:10px;background:var(--mdq-surface-2);color:var(--mdq-muted);font:inherit;font-size:11px;font-weight:640;white-space:nowrap;cursor:pointer;outline:none;transition:background .12s ease,color .12s ease}
.mdq-fold-all:hover:not(:disabled){background:var(--mdq-surface);color:var(--mdq-ink)}
.mdq-fold-all:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-fold-all:disabled{opacity:.42;cursor:default}
.mdq-statusline{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:0 2px;font-size:10.4px;line-height:1.4;color:var(--mdq-muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.mdq-statusline .mdq-order{display:inline-flex;align-items:center;gap:4px}
.mdq-statusline .mdq-order .mdq-icon{color:var(--mdq-ok);opacity:.85}
.mdq-current{position:relative;margin-top:11px;padding:13px 14px 12px;border:1px solid color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 34%,var(--mdq-line));border-radius:15px;background:linear-gradient(135deg,color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 10%,var(--mdq-bg)) 0%,var(--mdq-surface-2) 62%,var(--mdq-bg) 100%);box-shadow:0 12px 26px -20px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 55%,transparent),inset 3px 0 0 var(--mdq-provider,var(--mdq-accent));flex:0 0 auto}
.mdq-current-top{display:flex;align-items:flex-start;justify-content:space-between;gap:9px}
.mdq-current-id{display:flex;align-items:center;gap:8px;min-width:0}
.mdq-current-text{min-width:0}
.mdq-name-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.mdq-name-row strong{font-size:15px;line-height:1.4;font-weight:750;letter-spacing:-.15px;color:var(--mdq-ink);overflow-wrap:anywhere}
.mdq-provider-name{margin-top:3px;display:flex;align-items:center;gap:6px;font-size:11px;line-height:1.4;color:var(--mdq-muted);overflow-wrap:anywhere}
.mdq-pill{display:inline-flex;align-items:center;justify-content:center;height:20px;padding:0 7px;border-radius:6px;border:1px solid color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 34%,transparent);background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 15%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 66%,var(--mdq-ink));font-size:10px;font-weight:760;line-height:1;white-space:nowrap}
.mdq-badge{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:6px;border:1px solid var(--mdq-line);background:var(--mdq-surface-2);color:var(--mdq-muted);font-size:10.2px;line-height:1;font-weight:680;white-space:nowrap}
.mdq-badge-success{color:color-mix(in srgb,var(--mdq-neon-green) 52%,var(--mdq-ink));border-color:color-mix(in srgb,var(--mdq-neon-green) 42%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-neon-green) 14%,transparent)}
.mdq-badge-warn{color:color-mix(in srgb,var(--mdq-neon-amber) 56%,var(--mdq-ink));border-color:color-mix(in srgb,var(--mdq-neon-amber) 44%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-neon-amber) 16%,transparent)}
.mdq-badge-error{color:color-mix(in srgb,var(--mdq-neon-red) 58%,var(--mdq-ink));border-color:color-mix(in srgb,var(--mdq-neon-red) 42%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-neon-red) 14%,transparent)}
.mdq-badge-new{color:color-mix(in srgb,var(--mdq-neon-cyan) 54%,var(--mdq-ink));border-color:color-mix(in srgb,var(--mdq-neon-cyan) 42%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-neon-cyan) 15%,transparent);font-weight:760}
.mdq-name-mult{display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:6px;border:1px solid transparent;font-family:"Segoe UI",sans-serif;font-size:10.8px;line-height:1;font-weight:760;letter-spacing:.05px;white-space:nowrap;font-variant-numeric:tabular-nums;flex:0 0 auto}
.mdq-mult-free{color:color-mix(in srgb,var(--mdq-neon-green) 54%,var(--mdq-ink));background:color-mix(in srgb,var(--mdq-neon-green) 15%,transparent);border-color:color-mix(in srgb,var(--mdq-neon-green) 42%,transparent)}
.mdq-mult-low{color:color-mix(in srgb,var(--mdq-neon-cyan) 52%,var(--mdq-ink));background:color-mix(in srgb,var(--mdq-neon-cyan) 14%,transparent);border-color:color-mix(in srgb,var(--mdq-neon-cyan) 40%,transparent)}
.mdq-mult-mid{color:color-mix(in srgb,var(--mdq-neon-amber) 56%,var(--mdq-ink));background:color-mix(in srgb,var(--mdq-neon-amber) 17%,transparent);border-color:color-mix(in srgb,var(--mdq-neon-amber) 44%,transparent)}
.mdq-mult-high{color:color-mix(in srgb,var(--mdq-neon-red) 60%,var(--mdq-ink));background:color-mix(in srgb,var(--mdq-neon-red) 14%,transparent);border-color:color-mix(in srgb,var(--mdq-neon-red) 42%,transparent)}
.mdq-desc{margin:8px 0 0;font-size:11px;line-height:1.55;color:var(--mdq-muted);max-height:3.2em;overflow:hidden}
.mdq-effort-row{display:flex;align-items:center;gap:9px;margin-top:10px}
.mdq-effort-label{display:inline-flex;align-items:center;gap:4px;font-size:10.6px;font-weight:680;color:var(--mdq-muted);white-space:nowrap;flex:0 0 auto}
.mdq-seg{display:flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px;border-radius:10px;border:1px solid var(--mdq-line);background:var(--mdq-surface-2)}
.mdq-seg button{height:27px;min-width:46px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--mdq-muted);font:inherit;font-size:11.2px;font-weight:660;cursor:pointer;outline:none;transition:background .12s ease,color .12s ease,border-color .12s ease}
.mdq-seg button:hover:not(:disabled){color:var(--mdq-ink);background:color-mix(in srgb,var(--mdq-ink) 5%,transparent)}
.mdq-seg button.on{background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 16%,var(--mdq-bg));border-color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 44%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 64%,var(--mdq-ink));font-weight:780}
.mdq-seg button:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-bg)}
.mdq-seg button:disabled{opacity:.55;cursor:default}
.mdq-apply-note{margin-top:7px;font-size:9.9px;line-height:1.4;color:var(--mdq-muted)}
.mdq-current-unavailable{padding:5px 0 2px;font-size:12px;color:var(--mdq-muted)}
.mdq-star{width:29px;height:29px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border:none;border-radius:8px;background:transparent;color:var(--mdq-muted);opacity:.55;cursor:pointer;outline:none;transition:opacity .12s ease,background .12s ease,color .12s ease}
.mdq-star:hover:not(:disabled){opacity:1;background:color-mix(in srgb,var(--mdq-fav) 13%,transparent);color:var(--mdq-fav)}
.mdq-star.on{opacity:1;color:var(--mdq-fav);background:color-mix(in srgb,var(--mdq-fav) 13%,transparent)}
.mdq-star:focus-visible{opacity:1;box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-star:disabled{opacity:.35;cursor:default}
.mdq-alert{margin-top:8px;display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--mdq-bad) 26%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-bad) 7%,var(--mdq-bg));font-size:10.6px;line-height:1.5;color:color-mix(in srgb,var(--mdq-bad) 82%,var(--mdq-ink));flex:0 0 auto}
.mdq-alert.warn{border-color:color-mix(in srgb,var(--mdq-warn) 28%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-warn) 7%,var(--mdq-bg));color:color-mix(in srgb,var(--mdq-warn) 82%,var(--mdq-ink))}
.mdq-alert .mdq-icon{flex:0 0 auto;margin-top:1px}
.mdq-alert-text{flex:1;min-width:0;overflow-wrap:anywhere}
.mdq-alert button{flex:0 0 auto;border:none;background:transparent;color:inherit;font:inherit;font-size:10.6px;font-weight:720;text-decoration:underline;cursor:pointer;padding:0 2px}
.mdq-scroll{position:relative;flex:1;min-height:0;margin-top:10px;overflow-y:auto;overflow-x:hidden;padding-right:5px;scrollbar-width:thin}
.mdq-scroll::-webkit-scrollbar{width:6px}
.mdq-scroll::-webkit-scrollbar-thumb{border-radius:6px;background:var(--mdq-line-2);border:1px solid var(--mdq-bg)}
.mdq-scroll::-webkit-scrollbar-track{background:transparent}
.mdq-group{position:relative;margin-bottom:9px}
.mdq-group-head{position:sticky;top:0;z-index:2;width:100%;height:36px;display:flex;align-items:center;gap:7px;padding:0 10px 0 9px;border:1px solid color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 22%,var(--mdq-line));border-radius:10px;background:color-mix(in srgb,var(--mdq-bg) 88%,var(--mdq-surface));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:inset 3px 0 0 var(--mdq-provider,var(--mdq-accent)),0 3px 8px -6px color-mix(in srgb,black 35%,transparent);color:var(--mdq-ink);font:inherit;text-align:left;cursor:pointer;outline:none}
.mdq-group-head:before{content:"";width:8px;height:8px;flex:0 0 auto;border-radius:50%;background:var(--mdq-provider,var(--mdq-accent));box-shadow:0 0 0 2px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 22%,transparent)}
.mdq-group-head:disabled{cursor:default;opacity:1}
.mdq-group-head:hover:not(:disabled){background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 10%,var(--mdq-bg))}
.mdq-group-head:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-group-head .mdq-chev{display:flex;flex:0 0 auto;color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 68%,var(--mdq-ink));transition:transform .14s ease}
.mdq-group-head.collapsed .mdq-chev{transform:rotate(-90deg)}
.mdq-group-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.6px;line-height:1.3;font-weight:740;color:var(--mdq-ink)}
.mdq-group-head .mdq-count{display:inline-flex;align-items:center;justify-content:center;height:20px;min-width:24px;padding:0 6px;border-radius:6px;background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 15%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 66%,var(--mdq-ink));font-size:10.4px;font-weight:760;font-variant-numeric:tabular-nums;flex:0 0 auto}
.mdq-group-hint{margin-left:auto;flex:0 0 auto;font-size:9.8px;color:var(--mdq-muted);opacity:.9;white-space:nowrap}
.mdq-rows{padding-top:4px}
.mdq-row{display:flex;align-items:center;gap:2px;min-height:44px;padding-right:2px;border:1px solid transparent;border-radius:11px;transition:background .12s ease,border-color .12s ease}
.mdq-row+.mdq-row{margin-top:1px}
.mdq-row:hover{background:var(--mdq-surface-2);border-color:var(--mdq-line)}
.mdq-row.selected{background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 10%,var(--mdq-bg));border-color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 30%,var(--mdq-line));box-shadow:inset 3px 0 0 var(--mdq-provider,var(--mdq-accent))}
.mdq-row-pick{flex:1;min-width:0;min-height:42px;display:flex;align-items:center;gap:10px;padding:5px 4px 5px 10px;border:none;border-radius:10px;background:transparent;color:var(--mdq-ink);font:inherit;text-align:left;cursor:pointer;outline:none}
.mdq-row-pick:hover:not(:disabled){background:transparent}
.mdq-row-pick:focus-visible{box-shadow:inset 0 0 0 2px var(--mdq-accent)}
.mdq-row-pick:disabled{opacity:.6;cursor:default}
.mdq-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.mdq-row-title{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.mdq-row-title strong{font-size:13.4px;line-height:1.35;font-weight:700;letter-spacing:-.08px;color:var(--mdq-ink);overflow-wrap:anywhere}
.mdq-row-current{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:6px;border:1px solid color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 30%,transparent);background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 14%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 66%,var(--mdq-ink));font-size:9.8px;font-weight:780;white-space:nowrap}
.mdq-source-dot{display:inline-block;width:9px;height:9px;flex:0 0 auto;border-radius:50%;background:var(--mdq-provider,var(--mdq-accent));box-shadow:0 0 0 2px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 24%,transparent),0 0 6px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 32%,transparent)}
.mdq-source-dot.tiny{width:8px;height:8px;box-shadow:0 0 0 2px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 24%,transparent)}
.mdq-row-sub{display:block;font-size:10.9px;line-height:1.45;color:var(--mdq-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mdq-row-check{display:flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:3px;flex:0 0 auto;border-radius:50%;background:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 18%,transparent);color:color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 76%,var(--mdq-ink))}
.mdq-empty{padding:46px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:var(--mdq-muted);font-size:12.2px;line-height:1.55}
.mdq-empty .mdq-icon{width:44px;height:44px;padding:11px;border-radius:14px;background:var(--mdq-surface-2);border:1px solid var(--mdq-line);color:var(--mdq-muted);opacity:.9}
.mdq-empty strong{font-size:13.4px;font-weight:700;color:var(--mdq-ink)}
.mdq-spinner{width:22px;height:22px;border-radius:50%;border:2px solid var(--mdq-line);border-top-color:var(--mdq-accent);animation:mdq-spin .9s linear infinite}
.mdq-stale{margin:8px 2px 0;font-size:10px;line-height:1.5;color:var(--mdq-muted)}
.mdq-failures{margin-bottom:7px;display:flex;flex-direction:column;gap:5px}
.mdq-failure{padding:8px 10px;border-radius:9px;border:1px solid color-mix(in srgb,var(--mdq-warn) 26%,var(--mdq-line));background:color-mix(in srgb,var(--mdq-warn) 7%,var(--mdq-bg));color:color-mix(in srgb,var(--mdq-warn) 82%,var(--mdq-ink));font-size:10.4px;line-height:1.5;overflow-wrap:anywhere}
.mdq-footer{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;margin-top:3px;border-top:1px solid var(--mdq-line);color:var(--mdq-muted);font-size:9.9px;line-height:1.4;white-space:nowrap}
.mdq-footer .mdq-right{display:inline-flex;align-items:center;gap:4px}
.mdq-legend{display:inline-flex;align-items:center;flex-wrap:wrap;gap:10px}
.mdq-legend-item{display:inline-flex;align-items:center;gap:4px}
.mdq-legend-item i{width:7px;height:7px;border-radius:50%;display:inline-block;flex:0 0 auto}
.mdq-kbd{display:inline-flex;align-items:center;justify-content:center;height:18px;padding:0 5px;border:1px solid var(--mdq-line);border-radius:5px;background:var(--mdq-surface-2);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:9px;color:var(--mdq-muted)}
.mdq-nav-dot{display:inline-block;width:10px;height:10px;flex:0 0 auto;border-radius:50%;background:var(--mdq-provider,var(--mdq-accent));box-shadow:0 0 0 2px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 24%,transparent),0 0 6px color-mix(in srgb,var(--mdq-provider,var(--mdq-accent)) 30%,transparent)}
.mdq-icon{display:inline-block;flex:0 0 auto}
.mdq-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media (max-width:760px){
  .mdq-nav{flex-basis:180px}
}
@media (max-width:700px){
  .mdq-overlay{padding:0}
  .mdq-modal{width:100vw;height:100vh;max-width:100vw;max-height:100vh;border:0;border-radius:0}
  .mdq-nav{flex-basis:142px;padding-left:8px;padding-right:8px}
  .mdq-brand{padding-left:4px;padding-right:4px}
  .mdq-brand-sub{display:none}
  .mdq-main{padding:14px 14px 10px}
  .mdq-head h2{font-size:19px}
  .mdq-head .mdq-sub{display:none}
  .mdq-statusline .mdq-order{display:none}
  .mdq-footer .mdq-right{flex-wrap:wrap;white-space:normal}
  .mdq-legend{display:none}
  .mdq-group-hint{display:none}
}
@media (max-width:480px){
  .mdq-nav{flex-basis:114px}
  .mdq-brand-mark{width:31px;height:31px}
  .mdq-brand-title{font-size:13.5px}
  .mdq-nav-item{font-size:11.5px;gap:6px;padding-left:6px;padding-right:6px}
}
@media (prefers-reduced-motion:reduce){
  .mdq-modal,.mdq-spin,.mdq-spinner{animation:none}
  .mdq-group-head .mdq-chev{transition:none}
}
`;

    return {
      inject: ['slots', 'modelDirectories', 'locale'],
      apply(ctx) {
        let snapshot = {
          open: false, sessionId: null, opener: null,
          dirSubscribe: () => () => {}, dirGet: () => null,
          select: null, load: null, retry: null, normalize: null, resolveText: null,
          localeSub: fn => ctx.locale.subscribe(fn), localeGet: () => ctx.locale.getLocale(),
        };
        const subscribers = new Set();
        const getSnapshot = () => snapshot;
        const subscribe = (fn) => { subscribers.add(fn); return () => subscribers.delete(fn); };
        const update = (patch) => {
          snapshot = { ...snapshot, ...patch };
          for (const fn of Array.from(subscribers)) fn();
        };

        const openDirectory = (sessionId, opener) => {
          let directory;
          try { directory = ctx.modelDirectories.directoryFor(sessionId); } catch { return; }
          update({
            open: true, sessionId, opener: opener || null,
            dirSubscribe: (fn) => directory.store.subscribe(fn),
            dirGet: () => directory.store.getSnapshot(),
            select: (selection) => directory.select(selection),
            load: () => directory.load().catch(() => {}),
            retry: () => ctx.modelDirectories.refreshCatalog().catch(() => {}),
            normalize: (groups) => ctx.modelDirectories.pickerGroups(groups),
            resolveText: (text) => ctx.locale.resolveText(text),
          });
          void directory.load().catch(() => {});
        };
        const closeDirectory = () => {
          const opener = snapshot.opener;
          update({ open: false, sessionId: null, opener: null, select: null, load: null, retry: null, normalize: null, resolveText: null });
          if (opener && typeof opener.focus === 'function') {
            window.setTimeout(() => { try { opener.focus(); } catch { /* opener was removed */ } }, 0);
          }
        };

        ctx.effect(() => {
          const style = document.createElement('style');
          style.dataset.mdqQuick = '1';
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => { style.remove(); };
        });

        function MenuOption(props) {
          const L = texts(ctx.locale.getLocale().active);
          const locked = props.locked === true;
          const sessionId = props.sessionId;
          return h('button', {
            type: 'button',
            role: 'menuitem',
            className: 'mdq-menu-option',
            disabled: locked || !sessionId,
            onClick: (event) => {
              event.preventDefault();
              event.stopPropagation();
              if (locked || !sessionId) return;
              try { props.dismiss(); } catch { /* menu already closing */ }
              const opener = document.activeElement;
              openDirectory(sessionId, opener);
            },
          },
          h(Icon, { name: 'layers', size: 15 }),
          h('span', { className: 'mdq-menu-option-label' }, L.menuLabel),
          h(Icon, { name: 'chevronRight', size: 12 }),
          );
        }

        function DirectoryRow({ provider, model, selected, favorite, busy, subtitle, L, resolveText, onChoose, onStar, accent }) {
          const badges = badgesFor(model, resolveText);
          return h('div', { className: 'mdq-row' + (selected ? ' selected' : ''), style: { '--mdq-provider': accent } },
            h('button', {
              type: 'button',
              className: 'mdq-row-pick',
              disabled: busy,
              'aria-current': selected ? 'true' : undefined,
              title: model.description || model.name,
              onClick: onChoose,
            },
            h('span', { className: 'mdq-row-text' },
              h('span', { className: 'mdq-row-title' },
                h('span', { className: 'mdq-source-dot', 'aria-hidden': 'true' }),
                nameParts(model.name),
                badges.map((b, i) => h('span', { key: i, className: 'mdq-badge ' + b.cls }, b.text)),
                selected ? h('span', { className: 'mdq-row-current' }, L.current) : null,
              ),
              subtitle ? h('span', { className: 'mdq-row-sub', title: subtitle }, subtitle) : null,
            ),
            selected ? h('span', { className: 'mdq-row-check' }, h(Icon, { name: 'check', size: 15 })) : null,
            ),
            h('button', {
              type: 'button',
              className: 'mdq-star' + (favorite ? ' on' : ''),
              'aria-label': favorite ? L.unstar : L.star,
              'aria-pressed': favorite ? 'true' : 'false',
              title: favorite ? L.unstar : L.star,
              disabled: busy,
              onClick: (event) => { event.stopPropagation(); onStar(); },
            }, h(Icon, { name: 'star', size: 15, filled: favorite })),
            );
        }

        function DirectoryModal({ snap, L, onClose }) {
          const dir = useSyncExternalStore(snap.dirSubscribe, snap.dirGet);
          const [query, setQuery] = useState('');
          const [view, setView] = useState('all');
          const [activeSource, setActiveSource] = useState('all');
          const [collapsedPref, setCollapsedPref] = useState(loadCollapsed);
          const [favorites, setFavorites] = useState(loadFavorites);
          const [busy, setBusy] = useState(false);
          const [actionError, setActionError] = useState(null);
          const searchRef = useRef(null);
          const modalRef = useRef(null);
          const listRef = useRef(null);

          const groups = useMemo(() => snap.normalize(dir.groups), [dir.groups, snap]);
          const currentKey = dir.current ? keyOf(dir.current.provider, dir.current.model) : null;
          const lookup = useMemo(() => {
            const map = new Map();
            const duplicateNames = new Map();
            for (const group of groups) {
              for (const model of group.models) {
                map.set(keyOf(group.id, model.id), { provider: group, model });
                const nk = group.id + SEP + model.name;
                duplicateNames.set(nk, (duplicateNames.get(nk) || 0) + 1);
              }
            }
            return { map, duplicateNames };
          }, [groups]);
          const currentPair = currentKey ? lookup.map.get(currentKey) : null;
          const currentAccent = currentPair ? providerColor(currentPair.provider) : '';
          const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
          const favoriteEntries = useMemo(() => favorites.map(k => lookup.map.get(k)).filter(Boolean), [favorites, lookup]);
          const missingFavorites = favorites.length - favoriteEntries.length;
          const totalModels = useMemo(() => groups.reduce((n, g) => n + g.models.length, 0), [groups]);
          const q = query.trim().toLowerCase();
          const matches = (group, model) => !q || [group.name, model.name, model.id, model.description || ''].some(value => String(value).toLowerCase().includes(q));

          useEffect(() => {
            const id = window.requestAnimationFrame(() => { try { searchRef.current?.focus(); } catch { /* noop */ } });
            const previous = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
              window.cancelAnimationFrame(id);
              document.body.style.overflow = previous;
            };
          }, []);

          useEffect(() => {
            if (activeSource !== 'all' && !groups.some(g => g.id === activeSource)) setActiveSource('all');
          }, [groups, activeSource]);

          const providerCount = groups.length;
          const currentProvider = dir.current?.provider;
          const firstGroupId = groups[0]?.id;
          const effectiveCollapsed = (providerId) => {
            if (collapsedPref && Object.prototype.hasOwnProperty.call(collapsedPref, providerId)) return collapsedPref[providerId] === true;
            return currentProvider ? providerId !== currentProvider : providerId !== firstGroupId;
          };
          const allCollapsed = groups.length > 0 && groups.every(g => effectiveCollapsed(g.id));
          const collapseLocked = view !== 'all' || activeSource !== 'all' || q !== '';

          const toggleGroup = (providerId) => {
            const next = {};
            for (const g of groups) next[g.id] = g.id === providerId ? !effectiveCollapsed(g.id) : effectiveCollapsed(g.id);
            setCollapsedPref(next);
            writeJSON(KEY_COLLAPSED, next);
          };
          const toggleAll = () => {
            const next = {};
            const target = !allCollapsed;
            for (const g of groups) next[g.id] = target;
            setCollapsedPref(next);
            writeJSON(KEY_COLLAPSED, next);
          };
          const toggleFavorite = (key) => {
            setFavorites(prev => {
              const next = prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key];
              writeJSON(KEY_FAVORITES, next);
              return next;
            });
          };
          const switchView = (nextView, nextSource) => {
            setView(nextView);
            setActiveSource(nextSource || 'all');
            setQuery('');
            setActionError(null);
          };

          const applySelection = async (selection) => {
            if (busy) return;
            setBusy(true);
            setActionError(null);
            try {
              const result = await snap.select(selection);
              if (!result) { setActionError(L.unavailable); setBusy(false); return; }
              if (!result.ok) {
                const detail = result.error ? [result.error.code, result.error.message].filter(Boolean).join(': ') : '';
                setActionError(detail || L.failure);
                setBusy(false);
                return;
              }
              setBusy(false);
              onClose();
            } catch (error) {
              setActionError((error && error.message) || String(error) || L.failure);
              setBusy(false);
            }
          };
          const chooseModel = (pair) => {
            if (busy) return;
            if (dir.current && dir.current.provider === pair.provider.id && dir.current.model === pair.model.id) {
              onClose();
              return;
            }
            void applySelection({ provider: pair.provider.id, model: pair.model.id });
          };
          const reasoning = currentPair?.model.reasoning;
          const effectiveEffort = dir.current?.reasoningEffort ?? reasoning?.defaultEffort;
          let effortChoices = [];
          if (reasoning) {
            const offered = reasoning.efforts.filter(level =>
              !(OFF_HIDDEN.has(currentPair.provider.id) && level.id === 'off' && level.id !== reasoning.defaultEffort));
            if (reasoning.defaultEffort === undefined) effortChoices.push({ id: undefined, label: L.providerDefault });
            // Effort option names come verbatim from the shared catalog: keep English when the provider gives English, use Chinese when it gives Chinese.
            for (const level of offered) effortChoices.push({ id: level.id, label: level.name || level.id });
          }
          const chooseEffort = (effort) => {
            if (!dir.current || busy) return;
            if (effectiveEffort === effort) { onClose(); return; }
            const selection = { provider: dir.current.provider, model: dir.current.model };
            if (effort !== undefined) selection.reasoningEffort = effort;
            void applySelection(selection);
          };

          let visibleModelCount = 0;
          const filteredGroups = [];
          if (view === 'all') {
            for (const group of (activeSource === 'all' ? groups : groups.filter(g => g.id === activeSource))) {
              const models = group.models.filter(m => matches(group, m));
              if (q && models.length === 0) continue;
              if (models.length === 0) continue;
              visibleModelCount += models.length;
              filteredGroups.push({ group, models, total: group.models.length });
            }
          }
          const favoriteResults = favoriteEntries.filter(({ provider, model }) => matches(provider, model));
          const descriptionFor = (provider, model, useProvider) => {
            const parts = [];
            if (useProvider) parts.push(provider.name);
            if (lookup.duplicateNames.get(provider.id + SEP + model.name) > 1) parts.push(model.id);
            if (model.description) parts.push(model.description);
            if (parts.length === 0) parts.push(model.id);
            return parts.join(' · ');
          };
          const renderRow = (provider, model, showProvider) => {
            const key = keyOf(provider.id, model.id);
            return h(DirectoryRow, {
              key,
              provider, model, accent: providerColor(provider),
              selected: currentKey === key,
              favorite: favoriteSet.has(key),
              busy,
              subtitle: descriptionFor(provider, model, showProvider),
              L, resolveText: snap.resolveText,
              onChoose: () => chooseModel({ provider, model }),
              onStar: () => toggleFavorite(key),
            });
          };
          const rowList = view === 'all'
            ? filteredGroups.flatMap(({ group, models, total }) => {
              const canCollapse = !collapseLocked;
              const collapsed = canCollapse && effectiveCollapsed(group.id);
              const hint = q ? (models.length < total ? `${models.length} / ${total}` : L.searchMatch) : '';
              return [
                h('section', { key: 'g:' + group.id, className: 'mdq-group' },
                  h('button', {
                    type: 'button',
                    className: 'mdq-group-head' + (collapsed ? ' collapsed' : ''),
                    style: { '--mdq-provider': providerColor(group) },
                    'aria-expanded': collapsed ? 'false' : 'true',
                    disabled: !canCollapse,
                    title: canCollapse ? L.groupToggle : group.name,
                    onClick: () => toggleGroup(group.id),
                  },
                  h('span', { className: 'mdq-chev' }, h(Icon, { name: 'chevronDown', size: 14 })),
                  h('span', { className: 'mdq-group-name' }, group.name),
                  h('span', { className: 'mdq-count' }, q ? `${models.length}` : String(total)),
                  hint ? h('span', { className: 'mdq-group-hint' }, hint) : null,
                  ),
                  !collapsed ? h('div', { className: 'mdq-rows' }, models.map(model => renderRow(group, model, false))) : null,
                ),
              ];
            })
            : favoriteResults.map(({ provider, model }) => h(React.Fragment, { key: 'f:' + keyOf(provider.id, model.id) }, renderRow(provider, model, true)));

          const hasAnyVisible = view === 'all' ? filteredGroups.length > 0 : favoriteResults.length > 0;
          const loading = (dir.status === 'idle' || dir.status === 'loading') && groups.length === 0;
          const loadErrorText = dir.error && groups.length === 0 ? dir.error : '';
          const refreshFailed = groups.length > 0 && (dir.status === 'error' || !!dir.error);
          const refreshError = refreshFailed ? String(dir.error || '') : '';
          const hasFailures = Array.isArray(dir.failures) && dir.failures.length > 0;
          const refreshing = dir.status === 'loading';

          const onQueryChange = (event) => {
            const value = event.target.value;
            setQuery(value);
            if (value.trim() && (view !== 'all' || activeSource !== 'all')) {
              setView('all');
              setActiveSource('all');
            }
          };

          const onModalKeyDown = (event) => {
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); return; }
            if (event.key === 'Tab') {
              const root = modalRef.current;
              if (!root) return;
              const focusable = Array.from(root.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
                .filter(el => el.getClientRects().length > 0);
              if (focusable.length === 0) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
                event.preventDefault(); last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first.focus();
              }
              return;
            }
            const target = event.target;
            const isText = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
            if (event.key === '/' && !isText && !event.ctrlKey && !event.metaKey && !event.altKey) {
              event.preventDefault();
              try { searchRef.current?.focus(); } catch { /* noop */ }
            }
          };
          const onScrimMouseDown = (event) => {
            if (event.target === event.currentTarget) onClose();
          };

          const activeGroup = activeSource !== 'all' ? groups.find(g => g.id === activeSource) : null;
          const heading = view === 'favorites' ? L.favorites : activeGroup ? activeGroup.name : L.title;
          const subline = view === 'favorites' ? `${favoriteResults.length} / ${favorites.length}` : activeGroup ? `${activeGroup.models.length} / ${totalModels}` : L.brandSub;

          return h('div', { className: 'mdq-overlay', onMouseDown: onScrimMouseDown },
            h('div', {
              ref: modalRef, className: 'mdq-modal', role: 'dialog', 'aria-modal': 'true',
              'aria-label': L.title, 'aria-busy': refreshing || busy ? 'true' : 'false',
              tabIndex: -1, onKeyDown: onModalKeyDown,
            },
            h('div', { className: 'mdq-shell' },
              h('aside', { className: 'mdq-nav' },
                h('div', { className: 'mdq-brand' },
                  h('span', { className: 'mdq-brand-mark' }, h(Icon, { name: 'layers', size: 18 })),
                  h('div', null,
                    h('div', { className: 'mdq-brand-title' }, L.title),
                    h('div', { className: 'mdq-brand-sub' }, h('span', { className: 'mdq-live-dot' }), L.badgeLive),
                  ),
                ),
                h('div', { className: 'mdq-nav-scroll' },
                  h('div', { className: 'mdq-nav-section' }, L.quickViews),
                  h('button', {
                    type: 'button', className: 'mdq-nav-item' + (view === 'all' && activeSource === 'all' ? ' active' : ''),
                    'aria-current': view === 'all' && activeSource === 'all' ? 'true' : undefined,
                    onClick: () => switchView('all', 'all'),
                  }, h(Icon, { name: 'layers', size: 15 }), h('span', { className: 'mdq-nav-label' }, L.allModels)),
                  h('button', {
                    type: 'button', className: 'mdq-nav-item mdq-nav-fav' + (view === 'favorites' ? ' active' : ''),
                    'aria-current': view === 'favorites' ? 'true' : undefined,
                    onClick: () => switchView('favorites', 'all'),
                  }, h(Icon, { name: 'star', size: 15 }), h('span', { className: 'mdq-nav-label' }, L.favorites), h('span', { className: 'mdq-nav-count' }, String(favorites.length))),
                  h('div', { className: 'mdq-nav-rule' }),
                  providerCount > 0 ? h('div', { className: 'mdq-nav-section' }, L.sources) : null,
                  groups.map(group => h('button', {
                    key: group.id, type: 'button',
                    className: 'mdq-nav-item mdq-nav-provider' + (view === 'all' && activeSource === group.id ? ' active' : ''),
                    style: { '--mdq-provider': providerColor(group) },
                    'aria-current': view === 'all' && activeSource === group.id ? 'true' : undefined,
                    title: group.name,
                    onClick: () => switchView('all', group.id),
                  }, h('span', { className: 'mdq-nav-dot', 'aria-hidden': 'true' }),
                    h('span', { className: 'mdq-nav-label' }, group.name),
                    h('span', { className: 'mdq-nav-count' }, String(group.models.length)))),
                ),
              ),
              h('section', { className: 'mdq-main' },
                h('div', { className: 'mdq-head' },
                  h('div', null, h('h2', null, heading), h('div', { className: 'mdq-sub' }, subline)),
                  h('div', { className: 'mdq-head-actions' },
                    h('button', {
                      type: 'button', className: 'mdq-icon-btn', title: L.refresh, 'aria-label': L.refresh,
                      disabled: dir.status === 'loading', onClick: () => { setActionError(null); snap.retry(); },
                    }, h(Icon, { name: 'refresh', size: 15, className: dir.status === 'loading' ? 'mdq-spin' : '' })),
                    h('button', {
                      type: 'button', className: 'mdq-icon-btn', title: L.close, 'aria-label': L.closeDialog, onClick: onClose,
                    }, h(Icon, { name: 'x', size: 16 })),
                  ),
                ),
                h('div', { className: 'mdq-tools' },
                  h('div', { className: 'mdq-search' },
                    h(Icon, { name: 'search', size: 15 }),
                    h('input', {
                      ref: searchRef, type: 'search', value: query, placeholder: L.searchPlaceholder,
                      'aria-label': L.searchFocus, autoComplete: 'off', spellCheck: false, disabled: busy,
                      onChange: onQueryChange,
                    }),
                    query ? h('button', {
                      type: 'button', className: 'mdq-clear', 'aria-label': L.clearSearch, title: L.clearSearch,
                      onClick: () => { setQuery(''); try { searchRef.current?.focus(); } catch { /* noop */ } },
                    }, h(Icon, { name: 'x', size: 11 })) : h('span', { className: 'mdq-search-hint', 'aria-hidden': 'true' }, h('span', { className: 'mdq-kbd' }, '/')),
                  ),
                  view === 'all' ? h('button', {
                    type: 'button', className: 'mdq-fold-all', disabled: collapseLocked || busy,
                    title: collapseLocked ? '' : L.groupToggle, onClick: toggleAll,
                  }, h(Icon, { name: allCollapsed ? 'chevronDown' : 'chevronUp', size: 12 }), allCollapsed ? L.expandAll : L.collapseAll) : null,
                ),
                h('div', { className: 'mdq-statusline', role: 'status', 'aria-live': 'polite' },
                  h('span', null, q || view === 'favorites'
                    ? (view === 'favorites' ? `${favoriteResults.length} / ${favorites.length}` : `${visibleModelCount} / ${totalModels}`)
                    : L.summary(totalModels, providerCount)),
                  h('span', { className: 'mdq-order' }, h(Icon, { name: refreshing ? 'refresh' : 'info', size: 11, className: refreshing ? 'mdq-spin' : '' }), refreshing ? L.refreshing : L.sortOrder),
                ),
                actionError ? h('div', { className: 'mdq-alert', role: 'alert' },
                  h(Icon, { name: 'alert', size: 14 }),
                  h('span', { className: 'mdq-alert-text' }, actionError),
                  h('button', { type: 'button', onClick: () => setActionError(null) }, L.close),
                ) : null,
                refreshFailed ? h('div', { className: 'mdq-alert', role: 'alert' },
                  h(Icon, { name: 'alert', size: 14 }),
                  h('span', { className: 'mdq-alert-text' }, L.refreshFailed + (refreshError ? ': ' + refreshError : '')),
                  h('button', { type: 'button', onClick: () => { setActionError(null); snap.retry(); } }, L.retry),
                ) : null,
                hasFailures ? h('div', { className: 'mdq-alert warn', role: 'status', 'aria-live': 'polite' },
                  h(Icon, { name: 'alert', size: 14 }),
                  h('span', { className: 'mdq-alert-text' }, `${L.failures(dir.failures.length)} · ${dir.failures.map(f => `${f.name}: ${f.message}`).join(' · ')}`),
                  h('button', { type: 'button', onClick: () => { setActionError(null); snap.retry(); } }, L.retry),
                ) : null,
                h('div', { className: 'mdq-current', style: currentAccent ? { '--mdq-provider': currentAccent } : undefined },
                  currentPair ? [
                    h('div', { key: 'top', className: 'mdq-current-top' },
                      h('div', { className: 'mdq-current-id' },
                        h('div', { className: 'mdq-current-text' },
                          h('div', { className: 'mdq-name-row' },
                            nameParts(currentPair.model.name),
                            badgesFor(currentPair.model, snap.resolveText).map((b, i) => h('span', { key: i, className: 'mdq-badge ' + b.cls }, b.text)),
                            h('span', { className: 'mdq-pill' }, L.current),
                          ),
                          h('div', { className: 'mdq-provider-name' },
                            h('span', { className: 'mdq-source-dot tiny', 'aria-hidden': 'true' }),
                            h('span', null, currentPair.provider.name),
                          ),
                        ),
                      ),
                      h('button', {
                        type: 'button', className: 'mdq-star' + (favoriteSet.has(currentKey) ? ' on' : ''),
                        'aria-label': favoriteSet.has(currentKey) ? L.unstar : L.star,
                        'aria-pressed': favoriteSet.has(currentKey) ? 'true' : 'false',
                        title: favoriteSet.has(currentKey) ? L.unstar : L.star, disabled: busy,
                        onClick: () => toggleFavorite(currentKey),
                      }, h(Icon, { name: 'star', size: 16, filled: favoriteSet.has(currentKey) })),
                    ),
                    currentPair.model.description ? h('p', { key: 'desc', className: 'mdq-desc', title: currentPair.model.description }, currentPair.model.description) : null,
                    reasoning && effortChoices.length > 0 ? h('div', { key: 'effort', className: 'mdq-effort-row' },
                      h('span', { className: 'mdq-effort-label' }, h(Icon, { name: 'layers', size: 12 }), L.effort),
                      h('div', { className: 'mdq-seg', role: 'group', 'aria-label': L.effort },
                        effortChoices.map(choice => {
                          const active = effectiveEffort === choice.id;
                          return h('button', {
                            key: choice.id === undefined ? '__default__' : choice.id,
                            type: 'button', className: active ? 'on' : '', 'aria-pressed': active ? 'true' : 'false',
                            disabled: busy, onClick: () => chooseEffort(choice.id),
                          }, choice.label, active ? h(Icon, { name: 'check', size: 11 }) : null);
                        }),
                      ),
                    ) : null,
                    h('div', { key: 'note', className: 'mdq-apply-note' }, L.nextMessage),
                  ] : h('div', { className: 'mdq-current-unavailable' },
                    h('strong', null, dir.current ? L.currentUnavailable : L.chooseModel),
                  ),
                ),
                h('div', { ref: listRef, className: 'mdq-scroll' },
                  loading ? h('div', { className: 'mdq-empty', role: 'status', 'aria-live': 'polite' }, h('span', { className: 'mdq-spinner' }), h('span', null, L.loading))
                    : loadErrorText ? h('div', { className: 'mdq-empty', role: 'alert' },
                      h(Icon, { name: 'alert', size: 22 }), h('strong', null, L.loadErrorTitle), h('span', null, loadErrorText),
                      h('button', { type: 'button', className: 'mdq-fold-all', onClick: () => { setActionError(null); snap.retry(); } }, h(Icon, { name: 'refresh', size: 12 }), L.retry),
                    )
                    : hasAnyVisible ? h(React.Fragment, null,
                      rowList,
                      view === 'favorites' && missingFavorites > 0 ? h('div', { className: 'mdq-stale' }, L.staleFavorites(missingFavorites)) : null,
                    )
                    : h('div', { className: 'mdq-empty', role: 'status', 'aria-live': 'polite' },
                      h(Icon, { name: view === 'favorites' ? 'star' : 'search', size: 24 }),
                      h('span', null, view === 'favorites'
                        ? (favorites.length === 0 ? L.emptyFavorites : L.staleFavorites(missingFavorites))
                        : (q ? L.noMatch : L.empty)),
                    ),
                ),
                h('div', { className: 'mdq-footer' },
                  h('span', { className: 'mdq-legend', 'aria-label': L.effort },
                    [['--mdq-neon-green', L.legendFree], ['--mdq-neon-cyan', L.legendLow], ['--mdq-neon-amber', L.legendMid], ['--mdq-neon-red', L.legendHigh]].map(([color, label]) =>
                      h('span', { key: color, className: 'mdq-legend-item' }, h('i', { style: { background: `var(${color})` } }), label))),
                  h('span', { className: 'mdq-right' }, h('span', { className: 'mdq-kbd' }, 'Esc'), h('span', null, L.close), h('span', null, '·'), h('span', { className: 'mdq-kbd' }, '/'), h('span', null, L.searchFocus)),
                ),
              ),
            ),
            ),
          );
        }

        function Overlay() {
          const snap = useSyncExternalStore(subscribe, getSnapshot);
          const locale = useSyncExternalStore(snap.localeSub, snap.localeGet);
          const L = texts(locale && locale.active);
          if (!snap.open) return null;
          return h(DirectoryModal, { snap, L, onClose: closeDirectory });
        }

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'mdq-directory-overlay', order: 1000,
          label: () => texts(ctx.locale.getLocale().active).title,
        }, Overlay));

        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options', id: 'mdq-open-directory', order: 1,
          label: () => texts(ctx.locale.getLocale().active).menuLabel,
        }, MenuOption));
      },
    };
  },
});
