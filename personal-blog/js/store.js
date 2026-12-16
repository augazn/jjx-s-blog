/* =========================================================
 * store.js —— 个人博客数据层
 * 所有数据保存在浏览器 localStorage 中，键名统一加前缀避免冲突。
 * 写入数据后通过 window 事件（blog:change）通知页面刷新，
 * 同时监听 storage 事件，实现多个标签页之间的数据同步。
 * ========================================================= */
(function (global) {
  'use strict';

  var NS = 'xinyu_blog_v1_';
  var KEYS = {
    posts: NS + 'posts',
    messages: NS + 'messages',
    users: NS + 'users',
    current: NS + 'current_user',
    theme: NS + 'theme',
    memos: NS + 'memos',
    liked: NS + 'liked_posts'
  };

  /* ---------- 初始示例数据（首次打开时写入） ---------- */
  var SEED_POSTS = [
    {
      id: 'seed-1',
      title: '用 Vue 3 写一个会「记事」的个人博客',
      category: '技术',
      author: '金佳鑫',
      createdAt: '2026-12-14T22:36:00+08:00',
      likes: 36,
      content:
        '这周终于把 Web 课程设计的个人博客搭起来了。从最开始的静态页面，到后来用 Vue 3 接管帖子列表和留言板，最大的感受是：当数据变化时，页面会自己「跟上」，不用再一行行去改 DOM。\n\n' +
        '整个博客的数据层我放在了一个很小的 store 里：帖子、留言、账号和备忘录都存进 localStorage，再通过自定义事件通知各个页面刷新。这样在发帖页写完一篇文章，回到首页就能立刻看到它出现在最新文章里。\n\n' +
        '写的过程中也踩了几个坑：比如 v-for 里的 key 不能用 index，否则删除留言时动画会错乱；再比如用 v-model 绑定表单时，校验要在提交时再做一次 trim，不然几个空格就能骗过「不能为空」的规则。\n\n' +
        '接下来想试试把文章数据接到真正的后端接口上，再给每篇文章加上评论和标签筛选。慢慢来，先把眼前这一版打磨好。'
    },
    {
      id: 'seed-2',
      title: '大学的第一个冬天，我在图书馆靠窗的位置',
      category: '生活',
      author: '金佳鑫',
      createdAt: '2026-12-12T19:20:00+08:00',
      likes: 52,
      content:
        '南京的冬天来得比想象中早。早上七点半的校园还带着一点雾气，我抱着电脑走进图书馆，幸运地抢到了四楼靠窗的位置。\n\n' +
        '窗外那排银杏已经黄透了，风一吹就簌簌往下落。写代码写累了的时候，我会把视线从屏幕移开，看一会儿楼下背书的人，再看一会儿天上慢吞吞飘着的云。\n\n' +
        '以前总觉得「专注」是一件绷得很紧的事，后来发现真正让人能坐得住的，恰恰是这种有光、有风、有生活气的环境。一杯热美式放在手边，敲下一段能跑通的代码，这个冬天好像也没那么难熬了。\n\n' +
        '如果你也常去图书馆，或许我们某天会隔着几排书架擦肩而过。'
    },
    {
      id: 'seed-3',
      title: '写代码和写日记，其实是同一件事',
      category: '随笔',
      author: '金佳鑫',
      createdAt: '2026-12-09T09:15:00+08:00',
      likes: 28,
      content:
        '小时候写日记，是为了把一天里舍不得忘记的事留下来；现在写代码，是为了把脑子里模糊的想法，变成一行行能被运行的句子。\n\n' +
        '它们都需要先把问题说清楚。日记写不清楚，是因为自己也没想明白；代码写不清楚，往往也是因为逻辑还没理顺。所以我越来越觉得，编程真正训练的不是打字速度，而是把大问题拆成小问题、把模糊的感受讲成具体句子的能力。\n\n' +
        '现在我会在每天睡前写三行小记：今天学会了什么、卡在了哪里、明天先做哪一件。三行就够，贵在坚持。\n\n' +
        '如果你也刚开始学编程，不妨试试这个办法——先写下来，再写出来。'
    },
    {
      id: 'seed-4',
      title: '周末去了趟栖霞山，把秋天装进了取景框',
      category: '摄影',
      author: '金佳鑫',
      createdAt: '2026-12-05T16:40:00+08:00',
      likes: 41,
      content:
        '周六一早和摄影社的朋友去了栖霞山。借了一台入门微单，只带了一支 35mm 定焦，想着轻装上阵，走到哪拍到哪。\n\n' +
        '真正到了山上才发现，红枫最迷人的不是「红」，而是光穿过叶片时那种半透明的层次。逆光下把曝光压低一档，叶脉和光斑都会变得很干净。\n\n' +
        '那天最喜欢的并不是哪一张「大片」，而是帮一对老夫妻在枫树下拍合照时，爷爷认真帮奶奶整理围巾的样子。按下快门的那一刻，我突然理解了为什么有人说，摄影的本质是留住时间。\n\n' +
        '回来整理照片时挑出了九张，做了一组小合集。技术还很稚嫩，但每次翻看，都能想起山里的风和阳光。'
    },
    {
      id: 'seed-5',
      title: '零基础搭个人网页：从一张手绘线框图开始',
      category: '技术',
      author: '金佳鑫',
      createdAt: '2026-11-28T21:05:00+08:00',
      likes: 33,
      content:
        '很多同学问我零基础怎么开始做网页，我的建议是：先别急着写代码，拿一张纸，把页面分成「导航、头部、内容、侧栏、页脚」几块，画出来。\n\n' +
        '线框图能帮你提前想清楚布局。比如个人主页，我最后选择了「左侧文字 + 右侧头像」的首屏结构，下面再接折叠面板、轮播图和文章列表，大屏双栏、小屏单栏，用 CSS Grid 和媒体查询就能很优雅地实现。\n\n' +
        '样式方面，先把颜色、圆角、间距抽成 CSS 变量，再统一按钮、卡片、表单的类名。这样后面做明暗主题切换时，只需要换一组变量，整站的风格就跟着变了，非常省事。\n\n' +
        '最重要的还是动手：先做出一个能打开的页面，再一点点加交互。完成比完美更重要。'
    }
  ];

  var SEED_MESSAGES = [
    {
      id: 'msg-seed-1',
      nickname: '晚风',
      content: '博客的配色好舒服！已经把这里收藏进书签了，期待你更新下一篇随笔。',
      createdAt: '2026-12-14T20:18:00+08:00'
    },
    {
      id: 'msg-seed-2',
      nickname: '林同学',
      content: '那篇 Vue 学习笔记帮我理清了好多概念，感谢分享，一起加油！',
      createdAt: '2026-12-13T15:42:00+08:00'
    },
    {
      id: 'msg-seed-3',
      nickname: '阿泽',
      content: '佳鑫，周末有空吗？一起去球场单挑几局。',
      createdAt: '2026-12-12T09:05:00+08:00'
    }
  ];

  var SEED_USERS = [
    { username: 'jinjiaxin', password: '123456', createdAt: '2026-11-20T10:00:00+08:00' }
  ];

  var SEED_MEMOS = [
    { id: 'memo-seed-1', text: '周五前交 Web 课程设计报告', done: false, createdAt: 1765800000000 },
    { id: 'memo-seed-2', text: '预习 Vue 组件之间的通信', done: true, createdAt: 1765713000000 }
  ];

  /* ---------- 基础读写 ---------- */
  function read(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // 浏览器禁用本地存储时静默失败，页面仍可使用内存中的数据
    }
    notify(key);
    return value;
  }

  /* 通知所有页面：某个 key 的数据发生了变化 */
  function notify(key) {
    try {
      global.dispatchEvent(new CustomEvent('blog:change', { detail: { key: key } }));
    } catch (err) {
      /* 忽略旧浏览器错误 */
    }
  }

  /* 首次访问时初始化示例数据 */
  function init() {
    var seeded = read(NS + 'seeded', false);
    if (!seeded) {
      if (read(KEYS.posts, null) === null) write(KEYS.posts, SEED_POSTS);
      if (read(KEYS.messages, null) === null) write(KEYS.messages, SEED_MESSAGES);
      if (read(KEYS.users, null) === null) write(KEYS.users, SEED_USERS);
      if (read(KEYS.memos, null) === null) write(KEYS.memos, SEED_MEMOS);
      try {
        global.localStorage.setItem(NS + 'seeded', '1');
      } catch (err) { /* 忽略 */ }
    }
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function sortByTimeDesc(list) {
    return list.slice().sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  /* ---------- 帖子 ---------- */
  function getPosts() {
    return sortByTimeDesc(read(KEYS.posts, []));
  }

  function addPost(data) {
    var post = {
      id: uid('post'),
      title: String(data.title || '').trim(),
      content: String(data.content || '').trim(),
      category: data.category || '随笔',
      author: data.author || '游客',
      createdAt: new Date().toISOString(),
      likes: 0
    };
    var list = read(KEYS.posts, []);
    list.unshift(post);
    write(KEYS.posts, list);
    return post;
  }

  function deletePost(id) {
    var list = read(KEYS.posts, []);
    var next = list.filter(function (p) { return p.id !== id; });
    write(KEYS.posts, next);
    // 同时清理该帖子的点赞记录
    var liked = read(KEYS.liked, []);
    if (liked.indexOf(id) !== -1) {
      write(KEYS.liked, liked.filter(function (x) { return x !== id; }));
    }
    return next.length !== list.length;
  }

  function isLiked(id) {
    return read(KEYS.liked, []).indexOf(id) !== -1;
  }

  /* 点赞 / 取消点赞：返回操作后的状态 */
  function toggleLike(id) {
    var list = read(KEYS.posts, []);
    var liked = read(KEYS.liked, []);
    var target = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { target = list[i]; break; }
    }
    if (!target) return null;
    var idx = liked.indexOf(id);
    var nowLiked;
    if (idx === -1) {
      liked.push(id);
      target.likes = (target.likes || 0) + 1;
      nowLiked = true;
    } else {
      liked.splice(idx, 1);
      target.likes = Math.max(0, (target.likes || 0) - 1);
      nowLiked = false;
    }
    write(KEYS.liked, liked);
    write(KEYS.posts, list);
    return { liked: nowLiked, likes: target.likes };
  }

  /* ---------- 留言 ---------- */
  function getMessages() {
    return sortByTimeDesc(read(KEYS.messages, []));
  }

  function addMessage(data) {
    var message = {
      id: uid('msg'),
      nickname: String(data.nickname || '').trim() || '匿名访客',
      content: String(data.content || '').trim(),
      createdAt: new Date().toISOString()
    };
    var list = read(KEYS.messages, []);
    list.unshift(message);
    write(KEYS.messages, list);
    return message;
  }

  function deleteMessage(id) {
    var list = read(KEYS.messages, []);
    var next = list.filter(function (m) { return m.id !== id; });
    write(KEYS.messages, next);
    return next.length !== list.length;
  }

  /* ---------- 账号 ---------- */
  function getUsers() {
    return read(KEYS.users, []);
  }

  function getCurrentUser() {
    return read(KEYS.current, '') || '';
  }

  /* 注册：返回 { ok, message } */
  function register(username, password) {
    var name = String(username || '').trim();
    var pwd = String(password || '');
    if (!name) return { ok: false, message: '请输入账号' };
    if (pwd.length < 6) return { ok: false, message: '密码长度不能少于 6 位' };
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].username === name) {
        return { ok: false, message: '该账号已被注册，请直接登录' };
      }
    }
    users.push({ username: name, password: pwd, createdAt: new Date().toISOString() });
    write(KEYS.users, users);
    return { ok: true, message: '注册成功' };
  }

  /* 登录：返回 { ok, message } */
  function login(username, password) {
    var name = String(username || '').trim();
    var pwd = String(password || '');
    if (!name) return { ok: false, message: '请输入账号' };
    if (!pwd) return { ok: false, message: '请输入密码' };
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].username === name && users[i].password === pwd) {
        write(KEYS.current, name);
        return { ok: true, message: '登录成功' };
      }
    }
    return { ok: false, message: '账号或密码错误，请检查后重试' };
  }

  function logout() {
    write(KEYS.current, '');
  }

  /* ---------- 主题 ---------- */
  function getTheme() {
    var t = read(KEYS.theme, 'light');
    return t === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme) {
    write(KEYS.theme, theme === 'dark' ? 'dark' : 'light');
    return theme;
  }

  /* ---------- 备忘录 ---------- */
  function getMemos() {
    return read(KEYS.memos, []).slice().sort(function (a, b) {
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
  }

  function addMemo(text) {
    var content = String(text || '').trim();
    if (!content) return null;
    var list = read(KEYS.memos, []);
    var memo = { id: uid('memo'), text: content, done: false, createdAt: Date.now() };
    list.push(memo);
    write(KEYS.memos, list);
    return memo;
  }

  function toggleMemo(id) {
    var list = read(KEYS.memos, []);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) list[i].done = !list[i].done;
    }
    write(KEYS.memos, list);
  }

  function deleteMemo(id) {
    var list = read(KEYS.memos, []);
    write(KEYS.memos, list.filter(function (m) { return m.id !== id; }));
  }

  /* ---------- 日期与文本工具 ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function toDate(value) {
    return value instanceof Date ? value : new Date(value);
  }

  /* 2026-12-14 22:36 */
  function formatDate(value, withTime) {
    var d = toDate(value);
    if (isNaN(d.getTime())) return '';
    var base = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    return withTime === false ? base : base + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* 2026年12月14日 22:36 */
  function formatDateCN(value) {
    var d = toDate(value);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* 刚刚 / 5 分钟前 / 3 小时前 / 昨天 / 3 天前 / 具体日期 */
  function formatRelative(value) {
    var d = toDate(value);
    if (isNaN(d.getTime())) return '';
    var diff = Date.now() - d.getTime();
    if (diff < 0) diff = 0;
    var minute = 60 * 1000;
    var hour = 60 * minute;
    var day = 24 * hour;
    if (diff < minute) return '刚刚';
    if (diff < hour) return Math.floor(diff / minute) + ' 分钟前';
    if (diff < day) return Math.floor(diff / hour) + ' 小时前';
    if (diff < 2 * day) return '昨天';
    if (diff < 7 * day) return Math.floor(diff / day) + ' 天前';
    return formatDate(d, false);
  }

  /* 星期几 */
  var WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  function weekday(value) {
    return WEEK[toDate(value).getDay()];
  }

  /* 摘要：去掉换行与多余空白后截取前 n 个字符 */
  function excerpt(text, n) {
    var plain = String(text || '').replace(/\s+/g, ' ').trim();
    var max = n || 60;
    return plain.length > max ? plain.slice(0, max) + '…' : plain;
  }

  /* 预计阅读时长（按每分钟 400 字粗略估算） */
  function readingTime(text) {
    var len = String(text || '').replace(/\s+/g, '').length;
    return Math.max(1, Math.round(len / 400));
  }

  /* 根据名字生成稳定的头像底色（用于留言板） */
  var AVATAR_COLORS = ['#e2542c', '#1f6f68', '#d99a2b', '#4a63b5', '#a8557a', '#3d8b5f', '#8a5a3c'];
  function colorOf(name) {
    var sum = 0;
    var str = String(name || '');
    for (var i = 0; i < str.length; i++) sum += str.charCodeAt(i);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  /* 跨标签页同步：其他标签页修改了 localStorage 时，重新广播一次 */
  if (global.addEventListener) {
    global.addEventListener('storage', function (event) {
      if (event.key && event.key.indexOf(NS) === 0) {
        notify(event.key);
      }
    });
  }

  init();

  global.BlogStore = {
    KEYS: KEYS,
    getPosts: getPosts,
    addPost: addPost,
    deletePost: deletePost,
    toggleLike: toggleLike,
    isLiked: isLiked,
    getMessages: getMessages,
    addMessage: addMessage,
    deleteMessage: deleteMessage,
    getUsers: getUsers,
    register: register,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    getTheme: getTheme,
    setTheme: setTheme,
    getMemos: getMemos,
    addMemo: addMemo,
    toggleMemo: toggleMemo,
    deleteMemo: deleteMemo,
    formatDate: formatDate,
    formatDateCN: formatDateCN,
    formatRelative: formatRelative,
    weekday: weekday,
    excerpt: excerpt,
    readingTime: readingTime,
    colorOf: colorOf
  };
})(window);
