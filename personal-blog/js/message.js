/* =========================================================
 * message.js —— 留言板页面逻辑（Vue 3）
 * 负责：留言双向绑定、非空校验、提交后即时展示、
 *       单条删除（带二次确认弹窗）、空状态提示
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
      var messages = ref(STORE.getMessages());
      var currentUser = ref(STORE.getCurrentUser());

      var form = reactive({ nickname: '', content: '' });
      var errors = reactive({ content: '' });
      var contentInput = ref(null);
      var pendingDelete = ref(null);

      /* ---------- 计算属性 ---------- */
      var selfName = computed(function () {
        return currentUser.value || '匿名访客';
      });

      watch(pendingDelete, function (val) {
        document.body.style.overflow = val ? 'hidden' : '';
      });

      /* ---------- 数据同步 ---------- */
      function refresh() {
        messages.value = STORE.getMessages();
        var user = STORE.getCurrentUser();
        // 登录后自动把登录名填入昵称输入框
        if (user && user !== currentUser.value && !form.nickname) {
          form.nickname = user;
        }
        currentUser.value = user;

        if (pendingDelete.value) {
          var exists = messages.value.some(function (m) { return m.id === pendingDelete.value.id; });
          if (!exists) pendingDelete.value = null;
        }
      }

      /* ---------- 提交留言 ---------- */
      function onContentInput() {
        if (errors.content) errors.content = '';
      }

      function handleSubmit() {
        var content = form.content.trim();
        errors.content = '';
        if (!content) {
          errors.content = '留言内容不能为空，写点什么再提交吧';
          BlogUI.toast('留言内容不能为空', 'error');
          nextTick(function () {
            if (contentInput.value) contentInput.value.focus();
          });
          return;
        }
        var nickname = form.nickname.trim() || (currentUser.value || '匿名访客');
        STORE.addMessage({ nickname: nickname, content: content });

        // 提交后只清空留言内容，保留昵称方便继续留言
        form.content = '';
        form.nickname = nickname === '匿名访客' ? '' : nickname;
        BlogUI.toast('留言提交成功');
        nextTick(function () {
          if (contentInput.value) contentInput.value.focus();
        });
      }

      /* ---------- 删除留言 ---------- */
      function askDelete(message) {
        pendingDelete.value = message;
      }
      function confirmDelete() {
        if (!pendingDelete.value) return;
        STORE.deleteMessage(pendingDelete.value.id);
        pendingDelete.value = null;
        BlogUI.toast('留言已删除');
      }

      function onKeydown(event) {
        if (event.key === 'Escape' && pendingDelete.value) pendingDelete.value = null;
      }

      /* ---------- 展示工具 ---------- */
      function initialOf(name) {
        return String(name || '访').trim().slice(0, 1).toUpperCase();
      }

      onMounted(function () {
        refresh();
        if (currentUser.value && !form.nickname) form.nickname = currentUser.value;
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
        messages: messages,
        currentUser: currentUser,
        selfName: selfName,
        form: form,
        errors: errors,
        contentInput: contentInput,
        pendingDelete: pendingDelete,
        onContentInput: onContentInput,
        handleSubmit: handleSubmit,
        askDelete: askDelete,
        confirmDelete: confirmDelete,
        initialOf: initialOf,
        colorOf: STORE.colorOf,
        formatDate: STORE.formatDate,
        formatDateCN: STORE.formatDateCN,
        formatRelative: STORE.formatRelative,
        excerpt: STORE.excerpt
      };
    }
  });

  BlogUI.install(app);
  app.mount('#app');
})();
