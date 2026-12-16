/* =========================================================
 * post.js —— 发帖页面逻辑（Vue 3）
 * 负责：表单双向绑定、非空校验、发布到 store、清空、
 *       实时预览、我的发布列表与删除确认
 * ========================================================= */
(function () {
  'use strict';

  var STORE = window.BlogStore;
  var createApp = Vue.createApp;
  var ref = Vue.ref;
  var reactive = Vue.reactive;
  var computed = Vue.computed;
  var watch = Vue.watch;
  var nextTick = Vue.nextTick;
  var onMounted = Vue.onMounted;
  var onBeforeUnmount = Vue.onBeforeUnmount;

  var app = createApp({
    setup: function () {
      /* ---------- 状态 ---------- */
      var posts = ref(STORE.getPosts());
      var currentUser = ref(STORE.getCurrentUser());

      var form = reactive({ title: '', category: '随笔', content: '' });
      var errors = reactive({ title: '', content: '' });

      var titleInput = ref(null);
      var contentInput = ref(null);
      var showPreview = ref(false);
      var published = ref(null);       // 最近一次成功发布的文章
      var pendingDelete = ref(null);   // 待确认删除的文章

      var categoryOptions = ['技术', '生活', '随笔', '摄影'];

      /* ---------- 计算属性 ---------- */
      var authorName = computed(function () {
        return currentUser.value || '游客';
      });

      var myPosts = computed(function () {
        var me = authorName.value;
        return posts.value.filter(function (p) { return p.author === me; });
      });

      var myLikes = computed(function () {
        return myPosts.value.reduce(function (sum, p) { return sum + (p.likes || 0); }, 0);
      });

      var previewParagraphs = computed(function () {
        return String(form.content || '')
          .split(/\n+/)
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
      });

      var previewReadingTime = computed(function () {
        return STORE.readingTime(form.content || '');
      });

      watch(pendingDelete, function (val) {
        document.body.style.overflow = val ? 'hidden' : '';
      });

      /* ---------- 数据同步 ---------- */
      function refresh() {
        posts.value = STORE.getPosts();
        currentUser.value = STORE.getCurrentUser();
        // 若正在确认删除的文章已不存在，关闭弹窗
        if (pendingDelete.value) {
          var exists = posts.value.some(function (p) { return p.id === pendingDelete.value.id; });
          if (!exists) pendingDelete.value = null;
        }
      }

      /* ---------- 输入时清除错误提示 ---------- */
      function onTitleInput() {
        if (errors.title) errors.title = '';
        if (published.value) published.value = null;
      }
      function onContentInput() {
        if (errors.content) errors.content = '';
        if (published.value) published.value = null;
      }

      /* ---------- 发布 ---------- */
      function handlePublish() {
        var title = form.title.trim();
        var content = form.content.trim();
        errors.title = '';
        errors.content = '';

        if (!title) errors.title = '帖子标题不能为空，请先输入标题';
        if (!content) errors.content = '帖子正文不能为空，请先输入正文内容';
        if (!title || !content) {
          BlogUI.toast('请先补全标题和正文', 'error');
          // 自动聚焦到第一个出错的输入框
          nextTick(function () {
            if (!title && titleInput.value) titleInput.value.focus();
            else if (!content && contentInput.value) contentInput.value.focus();
          });
          return;
        }

        // 保存到前端数据层（内存数组 + localStorage），并通知其他页面刷新
        var post = STORE.addPost({
          title: title,
          content: content,
          category: form.category,
          author: STORE.getCurrentUser() || '游客'
        });

        published.value = post;
        form.title = '';
        form.content = '';
        form.category = '随笔';
        showPreview.value = false;

        BlogUI.toast('发布成功，已同步到个人主页');
        // 回到页面顶部，方便看到成功提示
        nextTick(function () {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      /* ---------- 清空 ---------- */
      function handleClear() {
        var isEmpty = !form.title && !form.content;
        form.title = '';
        form.content = '';
        form.category = '随笔';
        errors.title = '';
        errors.content = '';
        published.value = null;
        if (isEmpty) {
          BlogUI.toast('输入框已经是空的了', 'info');
        } else {
          BlogUI.toast('已清空输入内容');
          if (titleInput.value) titleInput.value.focus();
        }
      }

      /* ---------- 删除我的文章 ---------- */
      function askDelete(post) {
        pendingDelete.value = post;
      }
      function confirmDelete() {
        if (!pendingDelete.value) return;
        var id = pendingDelete.value.id;
        STORE.deletePost(id);
        if (published.value && published.value.id === id) published.value = null;
        pendingDelete.value = null;
        BlogUI.toast('文章已删除');
      }

      function onKeydown(event) {
        if (event.key === 'Escape' && pendingDelete.value) pendingDelete.value = null;
      }

      onMounted(function () {
        refresh();
        window.addEventListener('blog:change', refresh);
        window.addEventListener('pageshow', refresh);
        window.addEventListener('keydown', onKeydown);
      });

      onBeforeUnmount(function () {
        window.removeEventListener('blog:change', refresh);
        window.removeEventListener('pageshow', refresh);
        window.removeEventListener('keydown', onKeydown);
        document.body.style.overflow = '';
      });

      return {
        form: form,
        errors: errors,
        titleInput: titleInput,
        contentInput: contentInput,
        categoryOptions: categoryOptions,
        showPreview: showPreview,
        published: published,
        currentUser: currentUser,
        authorName: authorName,
        myPosts: myPosts,
        myLikes: myLikes,
        previewParagraphs: previewParagraphs,
        previewReadingTime: previewReadingTime,
        pendingDelete: pendingDelete,
        onTitleInput: onTitleInput,
        onContentInput: onContentInput,
        handlePublish: handlePublish,
        handleClear: handleClear,
        askDelete: askDelete,
        confirmDelete: confirmDelete,
        formatDate: STORE.formatDate
      };
    }
  });

  BlogUI.install(app);
  app.mount('#app');
})();
