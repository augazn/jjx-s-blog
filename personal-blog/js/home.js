/* =========================================================
 * home.js —— 个人主页逻辑（Vue 3）
 * 负责：打字机效果、动态时钟、折叠面板、备忘录、轮播图、
 *       帖子列表渲染、分类筛选、点赞、文章阅读弹窗
 * ========================================================= */
(function () {
  'use strict';

  var STORE = window.BlogStore;
  var createApp = Vue.createApp;
  var ref = Vue.ref;
  var reactive = Vue.reactive;
  var computed = Vue.computed;
  var watch = Vue.watch;
  var onMounted = Vue.onMounted;
  var onBeforeUnmount = Vue.onBeforeUnmount;

  /* 打字机循环展示的身份标签 */
  var TYPED_WORDS = ['前端爱好者', '计算机专业大一学生', '摄影初学者', '篮球场常客', '终身学习者'];

  /* 分类 → 卡片封面样式与装饰单词 */
  var TILE_MAP = {
    '技术': { cls: 'tech', word: 'CODE' },
    '生活': { cls: 'life', word: 'LIFE' },
    '随笔': { cls: 'note', word: 'NOTE' },
    '摄影': { cls: 'photo', word: 'PHOTO' }
  };

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  var app = createApp({
    setup: function () {
      /* ---------- 响应式状态 ---------- */
      var posts = ref(STORE.getPosts());
      var messages = ref(STORE.getMessages());
      var memos = ref(STORE.getMemos());
      var likedMap = ref({});

      var openIndex = ref(0);                // 当前展开的折叠面板，-1 表示全部收起
      var activeCategory = ref('全部');
      var categories = ['全部', '技术', '生活', '随笔', '摄影'];
      var visibleCount = ref(6);

      var currentSlide = ref(0);
      var carouselPaused = ref(false);
      var slides = [
        {
          img: 'images/cover-mountain.svg',
          tag: '旅行 · 山野',
          title: '去有风的地方',
          desc: '把周末交给山野，把心事交给风。站在湖边的那一刻，所有烦恼都变得很小。'
        },
        {
          img: 'images/cover-campus.svg',
          tag: '校园 · 秋日',
          title: '图书馆前的秋天',
          desc: '银杏黄透的季节，连赶去上课的路都像电影里的一帧。'
        },
        {
          img: 'images/cover-code.svg',
          tag: '日常 · 深夜',
          title: '凌晨十二点的书桌',
          desc: '一杯热咖啡、一段还没跑通的代码，和一块不会说谎的屏幕光。'
        }
      ];

      var readingPost = ref(null);           // 正在阅读的文章，null 表示弹窗关闭
      var memoInput = ref('');
      var typedText = ref('');
      var clock = reactive({ time: '', date: '', weekday: '' });

      var skills = [
        { name: 'HTML & CSS', pct: 80 },
        { name: 'JavaScript', pct: 72 },
        { name: 'Vue 3', pct: 65 },
        { name: 'Python', pct: 60 },
        { name: 'Git / 开发工具', pct: 50 }
      ];
      var hobbies = [
        { name: '摄影', icon: 'camera', desc: '用镜头收集光影，偏爱街头与自然风光，正在学习构图和调色。' },
        { name: '篮球', icon: 'target', desc: '控球后卫，三分不稳定但传球很稳，每周至少去球场两次。' },
        { name: '阅读', icon: 'book', desc: '偏爱科幻与技术随笔，最近在读《你不知道的 JavaScript》。' },
        { name: '咖啡', icon: 'coffee', desc: '手冲入门玩家，目前最喜欢的一支豆子是耶加雪菲。' }
      ];
      var blogTags = ['HTML5', 'CSS3', 'JavaScript ES6+', 'Vue 3', 'localStorage', 'Flex / Grid', '响应式布局'];

      /* ---------- 计算属性 ---------- */
      var totalLikes = computed(function () {
        return posts.value.reduce(function (sum, p) { return sum + (p.likes || 0); }, 0);
      });
      var filteredPosts = computed(function () {
        if (activeCategory.value === '全部') return posts.value;
        return posts.value.filter(function (p) { return p.category === activeCategory.value; });
      });
      var visiblePosts = computed(function () {
        return filteredPosts.value.slice(0, visibleCount.value);
      });
      var memoPending = computed(function () {
        return memos.value.filter(function (m) { return !m.done; }).length;
      });

      watch(activeCategory, function () {
        visibleCount.value = 6;
      });
      watch(readingPost, function (val) {
        document.body.style.overflow = val ? 'hidden' : '';
      });

      /* ---------- 从 store 同步数据 ---------- */
      function refresh() {
        posts.value = STORE.getPosts();
        messages.value = STORE.getMessages();
        memos.value = STORE.getMemos();

        // 同步点赞状态表
        var map = {};
        posts.value.forEach(function (p) { map[p.id] = STORE.isLiked(p.id); });
        likedMap.value = map;

        // 如果阅读弹窗还开着，刷新其引用的文章对象，让点赞数实时更新
        if (readingPost.value) {
          var latest = null;
          for (var i = 0; i < posts.value.length; i++) {
            if (posts.value[i].id === readingPost.value.id) { latest = posts.value[i]; break; }
          }
          readingPost.value = latest;
        }
      }

      /* ---------- 折叠面板 ---------- */
      function toggleAcc(index) {
        openIndex.value = openIndex.value === index ? -1 : index;
      }

      /* ---------- 备忘录 ---------- */
      function handleAddMemo() {
        var text = memoInput.value.trim();
        if (!text) {
          BlogUI.toast('先写下要做的事再添加哦', 'error');
          return;
        }
        STORE.addMemo(text);
        memoInput.value = '';
        BlogUI.toast('已添加到备忘录');
      }
      function handleToggleMemo(id) { STORE.toggleMemo(id); }
      function handleDeleteMemo(id) { STORE.deleteMemo(id); }

      /* ---------- 轮播 ---------- */
      var slideTimer = null;
      function goSlide(i) { currentSlide.value = (i + slides.length) % slides.length; }
      function nextSlide() { goSlide(currentSlide.value + 1); }
      function prevSlide() { goSlide(currentSlide.value - 1); }
      function autoPlay() {
        if (!carouselPaused.value) nextSlide();
      }

      /* ---------- 帖子工具 ---------- */
      function tileClass(category) {
        return (TILE_MAP[category] || TILE_MAP['随笔']).cls;
      }
      function wordOf(category) {
        return (TILE_MAP[category] || TILE_MAP['随笔']).word;
      }
      function countOf(category) {
        if (category === '全部') return posts.value.length;
        return posts.value.filter(function (p) { return p.category === category; }).length;
      }
      function isLiked(id) {
        return !!likedMap.value[id];
      }
      function handleLike(id) {
        var result = STORE.toggleLike(id);
        if (result && result.liked) BlogUI.toast('感谢你的喜欢');
      }
      function openReader(post) {
        readingPost.value = post;
      }
      function closeReader() {
        readingPost.value = null;
      }
      function paragraphs(text) {
        return String(text || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      }
      function onKeydown(event) {
        if (event.key === 'Escape' && readingPost.value) closeReader();
      }

      /* ---------- 打字机效果（原生定时器） ---------- */
      var typeTimer = null;
      var wordIndex = 0;
      var charIndex = 0;
      var deleting = false;
      function typeTick() {
        var word = TYPED_WORDS[wordIndex];
        if (!deleting) {
          charIndex++;
          typedText.value = word.slice(0, charIndex);
          if (charIndex >= word.length) {
            deleting = true;
            typeTimer = setTimeout(typeTick, 1500);
          } else {
            typeTimer = setTimeout(typeTick, 120);
          }
        } else {
          charIndex--;
          typedText.value = word.slice(0, charIndex);
          if (charIndex <= 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % TYPED_WORDS.length;
            typeTimer = setTimeout(typeTick, 320);
          } else {
            typeTimer = setTimeout(typeTick, 55);
          }
        }
      }

      /* ---------- 动态时钟 ---------- */
      var clockTimer = null;
      function updateClock() {
        var d = new Date();
        clock.time = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
        clock.date = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
        clock.weekday = STORE.weekday(d);
      }

      /* ---------- 生命周期 ---------- */
      onMounted(function () {
        refresh();
        typeTick();
        updateClock();
        clockTimer = setInterval(updateClock, 1000);
        slideTimer = setInterval(autoPlay, 5000);

        window.addEventListener('blog:change', refresh);
        window.addEventListener('pageshow', refresh);
        window.addEventListener('keydown', onKeydown);
      });

      onBeforeUnmount(function () {
        clearTimeout(typeTimer);
        clearInterval(clockTimer);
        clearInterval(slideTimer);
        window.removeEventListener('blog:change', refresh);
        window.removeEventListener('pageshow', refresh);
        window.removeEventListener('keydown', onKeydown);
        document.body.style.overflow = '';
      });

      return {
        posts: posts,
        messages: messages,
        memos: memos,
        totalLikes: totalLikes,
        memoPending: memoPending,
        openIndex: openIndex,
        toggleAcc: toggleAcc,
        skills: skills,
        hobbies: hobbies,
        blogTags: blogTags,
        memoInput: memoInput,
        handleAddMemo: handleAddMemo,
        handleToggleMemo: handleToggleMemo,
        handleDeleteMemo: handleDeleteMemo,
        slides: slides,
        currentSlide: currentSlide,
        carouselPaused: carouselPaused,
        goSlide: goSlide,
        nextSlide: nextSlide,
        prevSlide: prevSlide,
        pad: pad,
        categories: categories,
        activeCategory: activeCategory,
        filteredPosts: filteredPosts,
        visiblePosts: visiblePosts,
        visibleCount: visibleCount,
        countOf: countOf,
        tileClass: tileClass,
        wordOf: wordOf,
        isLiked: isLiked,
        handleLike: handleLike,
        openReader: openReader,
        closeReader: closeReader,
        readingPost: readingPost,
        paragraphs: paragraphs,
        typedText: typedText,
        clock: clock,
        formatDate: STORE.formatDate,
        excerpt: STORE.excerpt,
        readingTime: STORE.readingTime
      };
    }
  });

  BlogUI.install(app);
  app.mount('#app');
  BlogUI.initReveal();
})();
