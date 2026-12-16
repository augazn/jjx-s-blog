/* =========================================================
 * common.js —— 全站公共脚本
 * 1. 主题初始化与应用
 * 2. 轻提示 Toast
 * 3. 公共 Vue 组件：ui-icon 图标、blog-nav 导航栏、blog-footer 页脚
 * 4. 滚动渐入动画
 * ========================================================= */
(function (global) {
  'use strict';

  var STORE = global.BlogStore;

  /* ---------- 线性图标库（24×24，feather 风格） ---------- */
  var ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    'arrow-up-right': '<path d="M7 17L17 7M7 7h10v10"/>',
    'arrow-down': '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    terminal: '<path d="M4 17l6-6-6-6M12 19h8"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
    'map-pin': '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'chevron-right': '<path d="M9 18l6-6-6-6"/>',
    refresh: '<path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5zM16 8L2 22M17.5 15H9"/>',
    'trending-up': '<path d="M23 6l-9.5 9.5-5-5L1 18M17 6h6v6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    'volume-2': '<path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>'
  };

  /* ---------- 图标组件 ---------- */
  var IconComponent = {
    name: 'UiIcon',
    props: {
      name: { type: String, required: true },
      size: { type: [Number, String], default: 18 },
      filled: { type: Boolean, default: false }
    },
    computed: {
      paths: function () { return ICONS[this.name] || ''; }
    },
    template:
      '<svg class="icon" :width="size" :height="size" viewBox="0 0 24 24" ' +
      ':fill="filled ? \'currentColor\' : \'none\'" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="paths"></svg>'
  };

  /* ---------- 导航栏组件 ---------- */
  var NavComponent = {
    name: 'BlogNav',
    props: {
      active: { type: String, default: 'home' }
    },
    data: function () {
      return {
        theme: STORE.getTheme(),
        currentUser: STORE.getCurrentUser(),
        mobileOpen: false,
        scrolled: false
      };
    },
    computed: {
      initial: function () {
        return (this.currentUser || '').slice(0, 1).toUpperCase();
      }
    },
    mounted: function () {
      var self = this;
      this._onScroll = function () { self.scrolled = global.scrollY > 8; };
      this._onChange = function (event) {
        if (!event.detail || event.detail.key === STORE.KEYS.current) {
          self.currentUser = STORE.getCurrentUser();
        }
        if (!event.detail || event.detail.key === STORE.KEYS.theme) {
          self.theme = STORE.getTheme();
        }
      };
      global.addEventListener('scroll', this._onScroll, { passive: true });
      global.addEventListener('blog:change', this._onChange);
      this._onScroll();
    },
    beforeUnmount: function () {
      global.removeEventListener('scroll', this._onScroll);
      global.removeEventListener('blog:change', this._onChange);
    },
    methods: {
      toggleTheme: function () {
        var next = this.theme === 'dark' ? 'light' : 'dark';
        this.theme = next;
        STORE.setTheme(next);
        document.documentElement.setAttribute('data-theme', next);
      },
      closeMenu: function () { this.mobileOpen = false; }
    },
    template:
      '<header class="site-nav" :class="{ \'is-scrolled\': scrolled }">' +
        '<div class="container nav-inner">' +
          '<a class="brand" href="index.html" aria-label="返回个人主页">' +
            '<img class="brand-logo" src="images/favicon.svg" alt="鑫语手记 Logo">' +
            '<span class="brand-text"><strong>鑫语手记</strong><em>XIN\'S NOTES</em></span>' +
          '</a>' +
          '<nav class="nav-links" :class="{ open: mobileOpen }" aria-label="主导航">' +
            '<a href="index.html" :class="{ active: active === \'home\' }" @click="closeMenu">首页</a>' +
            '<a href="post.html" :class="{ active: active === \'post\' }" @click="closeMenu">写文章</a>' +
            '<a href="message.html" :class="{ active: active === \'message\' }" @click="closeMenu">留言板</a>' +
            '<a href="login.html" class="nav-auth-link" :class="{ active: active === \'auth\' }" @click="closeMenu">' +
              '<span v-if="currentUser" class="nav-avatar">{{ initial }}</span>' +
              '<span>{{ currentUser || \'登录 / 注册\' }}</span>' +
            '</a>' +
          '</nav>' +
          '<div class="nav-actions">' +
            '<button type="button" class="icon-btn" @click="toggleTheme" :aria-label="theme === \'dark\' ? \'切换到浅色模式\' : \'切换到深色模式\'" :title="theme === \'dark\' ? \'切换到浅色模式\' : \'切换到深色模式\'">' +
              '<ui-icon :name="theme === \'dark\' ? \'sun\' : \'moon\'" :size="18"></ui-icon>' +
            '</button>' +
            '<button type="button" class="icon-btn nav-toggle" @click="mobileOpen = !mobileOpen" aria-label="打开或关闭导航菜单">' +
              '<ui-icon :name="mobileOpen ? \'x\' : \'menu\'" :size="20"></ui-icon>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
  };

  /* ---------- 页脚组件 ---------- */
  var FooterComponent = {
    name: 'BlogFooter',
    data: function () { return { year: new Date().getFullYear() }; },
    template:
      '<footer class="site-footer">' +
        '<div class="container footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="index.html">' +
              '<img class="brand-logo" src="images/favicon.svg" alt="鑫语手记 Logo">' +
              '<span class="brand-text"><strong>鑫语手记</strong><em>XIN\'S NOTES</em></span>' +
            '</a>' +
            '<p>记录学习、生活与热爱的个人博客。<br>把日子过成代码，把代码写成诗。</p>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h4>快速导航</h4>' +
            '<a href="index.html">个人主页</a>' +
            '<a href="post.html">写文章</a>' +
            '<a href="message.html">留言板</a>' +
            '<a href="login.html">登录 / 注册</a>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h4>关于本站</h4>' +
            '<p>Web 前端设计与开发课程设计作品</p>' +
            '<p>原生 HTML + CSS + JavaScript 构建页面，Vue 3 负责数据驱动的动态交互，数据保存在浏览器本地。</p>' +
          '</div>' +
        '</div>' +
        '<div class="container footer-bottom">' +
          '<span>© {{ year }} 鑫语手记 · 金佳鑫</span>' +
          '<span>Made with HTML · CSS · JS · Vue 3</span>' +
        '</div>' +
      '</footer>'
  };

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  }

  /* 页面加载时同步一次主题（内联脚本已在 head 中提前设置，避免闪烁） */
  applyTheme(STORE.getTheme());

  /* ---------- 轻提示 ---------- */
  function toast(message, type) {
    var root = document.getElementById('toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-root';
      root.className = 'toast-root';
      document.body.appendChild(root);
    }
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'success');
    el.setAttribute('role', 'status');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 320);
    }, 2400);
  }

  /* ---------- 注册公共组件 ---------- */
  function install(app) {
    app.component('ui-icon', IconComponent);
    app.component('blog-nav', NavComponent);
    app.component('blog-footer', FooterComponent);
  }

  /* ---------- 滚动渐入 ---------- */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in global) || reduce) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-visible'); });
      return;
    }
    document.documentElement.classList.add('reveal-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    Array.prototype.forEach.call(els, function (el, i) {
      el.style.transitionDelay = (Math.min(i % 3, 2) * 80) + 'ms';
      io.observe(el);
    });
  }

  global.BlogUI = {
    icons: ICONS,
    applyTheme: applyTheme,
    toast: toast,
    install: install,
    initReveal: initReveal
  };
})(window);
