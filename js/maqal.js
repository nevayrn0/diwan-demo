(function () {
  // لو جريدة Supabase شغالة، حمّل المقالات الحقيقية الأول وبعدين اعرض
  DiwanStore.loadRemote().then(function () {
  var params = new URLSearchParams(location.search);
  var id = params.get('id');
  var a = DiwanStore.getArticle(id);
  var post = document.getElementById('post');

  if (!a) {
    post.innerHTML = '<div class="post-body"><h1>الحكاية مش موجودة</h1><p>يمكن الرابط اتغير. <a href="index.html">ارجع للجريدة</a></p></div>';
    return;
  }
  document.title = a.hook + ' | ديوان تاريخ';

  post.innerHTML =
    coverHTML(a) +
    '<div class="post-body">' +
      '<div class="post-meta"><span class="tag">' + esc(a.section) + '</span><span class="date">' + esc(a.date) + '</span></div>' +
      '<h1>' + esc(a.hook) + '</h1>' +
      '<div class="byline">كتابة: <b>' + esc(a.publisher) + '</b></div>' +
      a.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      (a.source ? '<div class="source">المصدر: ' + esc(a.source) + '</div>' : '') +
      reactionBarHTML(a.id) +
      '<div class="comments">' +
        '<h3><i class="fa-solid fa-comments"></i> التعليقات</h3>' +
        '<div id="commentsList"></div>' +
        '<form class="comment-form" id="commentForm">' +
          '<input id="cName" type="text" placeholder="اسمك" required maxlength="40">' +
          '<span class="hp-field" aria-hidden="true"><input id="cWebsite" type="text" tabindex="-1" autocomplete="off" placeholder="موقعك"></span>' +
          '<textarea id="cText" rows="3" placeholder="اكتب تعليقك…" required maxlength="500"></textarea>' +
          '<button type="submit">أضف تعليقك</button>' +
        '</form>' +
      '</div>' +
    '</div>';
  bindReactionBars(post);

  // التعليقات
  var list = document.getElementById('commentsList');
  var isReal = !!DiwanStore.remoteArticles;
  function renderComments(cs) {
    list.innerHTML = cs.length ? '' : '<p style="color:var(--muted);font-size:14px">لسه مفيش تعليقات، كن أول واحد</p>';
    cs.forEach(function (c) {
      var d = document.createElement('div');
      d.className = 'comment';
      d.innerHTML = '<span class="c-name"></span><span class="c-at"></span><p class="c-text"></p>';
      d.querySelector('.c-name').textContent = c.name;
      d.querySelector('.c-at').textContent = c.at;
      d.querySelector('.c-text').textContent = c.text;
      list.appendChild(d);
    });
  }
  if (isReal) {
    // المقالات الحقيقية: التعليقات المعتمدة بس من قاعدة البيانات
    DiwanStore.fetchComments(a.id).then(renderComments);
  } else {
    renderComments(DiwanStore.getComments(a.id));
  }
  // حماية بسيطة من السبام: تعليق واحد كل 30 ثانية على نفس المقال
  var lastKey = 'diwan:last-comment:' + a.id;
  // حماية من البوتات: وقت ظهور الفورم (الحد الأدنى لكتابة تعليق ثانيتين)
  var commentFormShownAt = Date.now();
  document.getElementById('commentForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var name = document.getElementById('cName').value.trim();
    var text = document.getElementById('cText').value.trim();
    if (!name || !text) return;
    // لو الحقل المخفي اتملأ أو التعليق اتبعت فورًا، نظهر نجاحًا وهميًا من غير تسجيل
    var honeypot = document.getElementById('cWebsite');
    if ((honeypot && honeypot.value !== '') || Date.now() - commentFormShownAt < 2000) {
      document.getElementById('cText').value = '';
      list.innerHTML = '<p style="color:var(--muted);font-size:14px">وصل تعليقك وهيظهر بعد ما الإدارة تراجعه.</p>' + list.innerHTML;
      return;
    }
    var last = 0;
    try { last = parseInt(localStorage.getItem(lastKey) || '0', 10) || 0; } catch (err) {}
    if (Date.now() - last < 30000) {
      var btn = document.querySelector('#commentForm button');
      btn.textContent = 'استنى شوية قبل ما تعلق تاني';
      setTimeout(function () { btn.textContent = 'أضف تعليقك'; }, 2500);
      return;
    }
    if (isReal) {
      // المقالات الحقيقية: التعليق يروح للمراجعة وميظهرش على طول
      var ok = await DiwanStore.addCommentRemote(a.id, name, text);
      if (ok) {
        try { localStorage.setItem(lastKey, String(Date.now())); } catch (err) {}
        document.getElementById('cText').value = '';
        list.innerHTML = '<p style="color:var(--muted);font-size:14px">وصل تعليقك وهيظهر بعد ما الإدارة تراجعه.</p>' + list.innerHTML;
      }
      return;
    }
    try { localStorage.setItem(lastKey, String(Date.now())); } catch (err) {}
    DiwanStore.addComment(a.id, name, text);
    document.getElementById('cText').value = '';
    renderComments(DiwanStore.getComments(a.id));
  });

  // حكايات عشوائية
  var others = DiwanStore.getArticles().filter(function (x) { return x.id !== a.id; });
  for (var i = others.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = others[i]; others[i] = others[j]; others[j] = t;
  }
  var grid = document.getElementById('relatedGrid');
  others.slice(0, 3).forEach(function (r) {
    var card = document.createElement('a');
    card.className = 'rel-card';
    card.href = 'maqal.html?id=' + encodeURIComponent(r.id);
    card.innerHTML = coverHTML(r) +
      '<div class="rel-body"><span class="tag">' + esc(r.section) + '</span>' +
      '<h4>' + esc(r.hook) + '</h4><div class="by">كتابة: ' + esc(r.publisher) + '</div></div>';
    grid.appendChild(card);
  });
  });
})();
