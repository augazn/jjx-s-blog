/* =========================================================
 * auth.js —— 登录 / 注册页面逻辑（Vue 3）
 * 负责：登录与注册表单切换、双向绑定、前端校验、
 *       账号注册与匹配登录、登录状态提示与退出
 * ========================================================= */
(function () {
  'use strict';

  var STORE = window.BlogStore;
  var createApp = Vue.createApp;
  var ref = Vue.ref;
  var reactive = Vue.reactive;
  var watch = Vue.watch;
  var nextTick = Vue.nextTick;
  var onMounted = Vue.onMounted;
  var onBeforeUnmount = Vue.onBeforeUnmount;

  var app = createApp({
    setup: function () {
      /* ---------- 状态 ---------- */
      var mode = ref('login');                 // 'login' | 'register'
      var currentUser = ref(STORE.getCurrentUser());
      var shaking = ref(false);
      var shakeTimer = null;
      var switchTimer = null;

      var loginForm = reactive({ username: '', password: '' });
      var loginErrors = reactive({ username: '', password: '' });
      var loginAlert = reactive({ type: '', text: '' });
      var showLoginPwd = ref(false);
      var loginUsernameInput = ref(null);

      var registerForm = reactive({ username: '', password: '', confirm: '' });
      var registerErrors = reactive({ username: '', password: '', confirm: '' });
      var registerAlert = reactive({ type: '', text: '' });
      var showRegPwd = ref(false);
      var regUsernameInput = ref(null);

      /* ---------- 数据同步 ---------- */
      function refresh() {
        currentUser.value = STORE.getCurrentUser();
      }

      /* ---------- 通用工具 ---------- */
      function clearErrors(obj) {
        Object.keys(obj).forEach(function (k) { obj[k] = ''; });
      }
      function triggerShake() {
        shaking.value = true;
        clearTimeout(shakeTimer);
        shakeTimer = setTimeout(function () { shaking.value = false; }, 460);
      }

      /* ---------- 切换登录 / 注册 ---------- */
      function switchMode(next) {
        if (mode.value === next) return;
        mode.value = next;
        clearErrors(loginErrors);
        clearErrors(registerErrors);
        loginAlert.type = '';
        loginAlert.text = '';
        registerAlert.type = '';
        registerAlert.text = '';
        showLoginPwd.value = false;
        showRegPwd.value = false;
      }

      /* ---------- 输入时清除对应的错误提示 ---------- */
      function onLoginInput(field) {
        loginErrors[field] = '';
        if (loginAlert.type === 'error') {
          loginAlert.type = '';
          loginAlert.text = '';
        }
      }
      function onRegisterInput(field) {
        registerErrors[field] = '';
        if (registerAlert.type === 'error') {
          registerAlert.type = '';
          registerAlert.text = '';
        }
      }

      /* ---------- 登录 ---------- */
      function handleLogin() {
        var username = loginForm.username.trim();
        var password = loginForm.password;

        loginErrors.username = '';
        loginErrors.password = '';
        loginAlert.type = '';
        loginAlert.text = '';

        if (!username) loginErrors.username = '请输入账号';
        if (!password) loginErrors.password = '请输入密码';

        if (loginErrors.username || loginErrors.password) {
          loginAlert.type = 'error';
          loginAlert.text = loginErrors.username || loginErrors.password;
          triggerShake();
          nextTick(function () {
            if (loginErrors.username && loginUsernameInput.value) loginUsernameInput.value.focus();
          });
          return;
        }

        // 与已保存的注册信息进行匹配
        var result = STORE.login(username, password);
        if (result.ok) {
          refresh();
          loginAlert.type = 'success';
          loginAlert.text = '登录成功，欢迎回来，' + username + '！';
          loginForm.password = '';
          showLoginPwd.value = false;
          BlogUI.toast('登录成功，欢迎回来');
        } else {
          loginAlert.type = 'error';
          loginAlert.text = '登录失败：' + result.message;
          triggerShake();
        }
      }

      /* ---------- 注册 ---------- */
      function handleRegister() {
        var username = registerForm.username.trim();
        var password = registerForm.password;
        var confirm = registerForm.confirm;

        clearErrors(registerErrors);
        registerAlert.type = '';
        registerAlert.text = '';

        if (!username) registerErrors.username = '账号不能为空，请输入账号';
        if (!password) {
          registerErrors.password = '密码不能为空，请输入密码';
        } else if (password.length < 6) {
          registerErrors.password = '密码长度不能少于 6 位';
        }
        if (!confirm) {
          registerErrors.confirm = '请再次输入密码以确认';
        } else if (password && confirm !== password) {
          registerErrors.confirm = '两次输入的密码不一致，请重新确认';
        }

        if (registerErrors.username || registerErrors.password || registerErrors.confirm) {
          registerAlert.type = 'error';
          registerAlert.text = '注册信息有误，请根据下方提示修改后再提交';
          triggerShake();
          nextTick(function () {
            if (registerErrors.username && regUsernameInput.value) regUsernameInput.value.focus();
          });
          return;
        }

        // 保存新账号到前端
        var result = STORE.register(username, password);
        if (!result.ok) {
          registerAlert.type = 'error';
          registerAlert.text = '注册失败：' + result.message;
          if (result.message.indexOf('已被注册') !== -1) registerErrors.username = result.message;
          triggerShake();
          return;
        }

        // 注册成功：提示并自动切回登录表单，预填刚注册的账号
        registerAlert.type = 'success';
        registerAlert.text = '注册成功！账号「' + username + '」已保存，正在为你跳转到登录…';
        loginForm.username = username;
        loginForm.password = '';
        loginAlert.type = 'success';
        loginAlert.text = '注册成功！请使用刚注册的账号「' + username + '」登录。';
        registerForm.username = '';
        registerForm.password = '';
        registerForm.confirm = '';
        showRegPwd.value = false;
        BlogUI.toast('注册成功，请登录');

        clearTimeout(switchTimer);
        switchTimer = setTimeout(function () {
          if (mode.value === 'register') {
            mode.value = 'login';
            clearErrors(registerErrors);
            registerAlert.type = '';
            registerAlert.text = '';
          }
        }, 900);
      }

      /* ---------- 一键填入演示账号 ---------- */
      function fillDemo() {
        if (mode.value !== 'login') switchMode('login');
        loginForm.username = 'jinjiaxin';
        loginForm.password = '123456';
        clearErrors(loginErrors);
        loginAlert.type = '';
        loginAlert.text = '';
        BlogUI.toast('已填入演示账号，点击登录即可');
      }

      /* ---------- 退出登录 ---------- */
      function handleLogout() {
        STORE.logout();
        refresh();
        loginForm.username = '';
        loginForm.password = '';
        loginAlert.type = '';
        loginAlert.text = '';
        BlogUI.toast('已退出登录');
      }

      /* 若已在登录状态，进入页面时清空上一次的错误提示 */
      watch(currentUser, function (val) {
        if (val && mode.value === 'login') {
          loginForm.password = '';
        }
      });

      onMounted(function () {
        refresh();
        window.addEventListener('blog:change', refresh);
        window.addEventListener('pageshow', refresh);
      });

      onBeforeUnmount(function () {
        clearTimeout(shakeTimer);
        clearTimeout(switchTimer);
        window.removeEventListener('blog:change', refresh);
        window.removeEventListener('pageshow', refresh);
      });

      return {
        mode: mode,
        currentUser: currentUser,
        shaking: shaking,
        switchMode: switchMode,
        loginForm: loginForm,
        loginErrors: loginErrors,
        loginAlert: loginAlert,
        showLoginPwd: showLoginPwd,
        loginUsernameInput: loginUsernameInput,
        registerForm: registerForm,
        registerErrors: registerErrors,
        registerAlert: registerAlert,
        showRegPwd: showRegPwd,
        regUsernameInput: regUsernameInput,
        onLoginInput: onLoginInput,
        onRegisterInput: onRegisterInput,
        handleLogin: handleLogin,
        handleRegister: handleRegister,
        fillDemo: fillDemo,
        handleLogout: handleLogout
      };
    }
  });

  BlogUI.install(app);
  app.mount('#app');
})();
