// صفحة نشر وإدارة المقالات — للأدمن بس، بتنشر وتدير جداول الجريدة على Supabase
(function () {
  const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
  const SUPABASE_KEY = 'YOUR_SUPABASE_PUBLISHABLE_KEY';
  const REMEMBER_KEY = 'diwan_refresh_token'; // نفس مفتاح جلسة لوحة التحكم
  const BUCKET = 'article-covers';

  const $ = (id) => document.getElementById(id);
  let session = null;
  const articleTitles = {};
  let pendingDeleteId = null;
  let pendingDeleteType = 'article';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showToast(text) {
    const t = $('toast');
    t.textContent = text;
    t.style.display = 'block';
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => (t.style.display = 'none'), 2600);
  }

  function formError(text) {
    const e = $('formError');
    e.textContent = text;
    e.hidden = !text;
  }

  // ===== الجلسة (نفس نظام لوحة التحكم) =====
  function getStoredToken() {
    try { return localStorage.getItem(REMEMBER_KEY) || sessionStorage.getItem(REMEMBER_KEY); } catch (e) { return null; }
  }

  function saveToken(token) {
    try {
      // نرجّع التوكن الجديد لنفس المخزن اللي اتخزن فيه
      if (localStorage.getItem(REMEMBER_KEY)) localStorage.setItem(REMEMBER_KEY, token);
      else sessionStorage.setItem(REMEMBER_KEY, token);
    } catch (e) {}
  }

  async function refreshSession() {
    const stored = getStoredToken();
    if (!stored) throw new Error('no-session');
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: stored }),
    });
    if (!res.ok) throw new Error('bad-session');
    const data = await res.json();
    if (data.refresh_token) saveToken(data.refresh_token);
    return data; // { access_token, user: { id } }
  }

  async function ensureAdmin(uid) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/publishers?user_id=eq.${encodeURIComponent(uid)}&is_admin=eq.true&select=id`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` } }
    );
    if (!res.ok) {
      // غالباً جداول الجريدة لسه ما اتعملتش (ملف الـ SQL لم يُنفذ)
      throw new Error('setup-missing');
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) throw new Error('not-admin');
    return rows[0].id;
  }

  // ===== النشر =====
  async function uploadCover(file) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `cover-${Date.now()}.${ext}`;
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': file.type || 'image/jpeg',
        'x-upsert': 'false',
      },
      body: file,
    });
    if (!res.ok) throw new Error('upload-failed');
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  }

  async function insertArticle(payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/articles`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('insert-failed');
    const rows = await res.json();
    return rows[0];
  }

  // ===== مقالات الجريدة =====
  async function loadArticles() {
    const list = $('articlesList');
    $('articlesError').hidden = true;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?select=id,hook,publisher_name,cover_image_url,published_at,status&order=published_at.desc`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('fail');
      const rows = await res.json();
      $('articlesCount').textContent = `${rows.length} مقال`;
      list.innerHTML = '';
      if (!rows.length) {
        list.innerHTML = '<div class="empty"><strong>مفيش مقالات بعد</strong>انشر أول مقال من الفورم اللي فوق.</div>';
        return;
      }
      rows.forEach((r) => {
        articleTitles[String(r.id)] = r.hook;
        const row = document.createElement('div');
        row.className = 'row-item';
        const img = r.cover_image_url
          ? '<img class="r-thumb" src="' + esc(r.cover_image_url) + '" alt="">'
          : '<span class="r-thumb r-thumb-empty"><i class="fa-solid fa-newspaper"></i></span>';
        row.innerHTML =
          img +
          '<div class="r-info"><b>' + esc(r.hook) + '</b>' +
          '<small>' + esc(r.publisher_name || 'ديوان تاريخ') + (r.status === 'draft' ? ' — مسودة' : '') + '</small></div>' +
          '<div class="r-actions">' +
          '<a class="icon-btn edit" href="tahrir.html?id=' + encodeURIComponent(r.id) + '" title="تعديل" aria-label="تعديل المقال"><i class="fa-solid fa-pen-to-square"></i></a>' +
          '<button class="icon-btn del del-article" data-id="' + esc(String(r.id)) + '" data-hook="' + esc(r.hook) + '" title="حذف" aria-label="حذف المقال"><i class="fa-solid fa-trash"></i></button>' +
          '</div>';
        list.appendChild(row);
      });
    } catch (e) {
      $('articlesError').hidden = false;
      list.innerHTML = '';
      $('articlesCount').textContent = '0 مقال';
    }
  }

  // ===== تعليقات القراء =====
  async function loadComments() {
    const list = $('commentsList');
    $('commentsError').hidden = true;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/comments?select=id,article_id,author_name,body,status,created_at&order=created_at.desc&limit=50`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('fail');
      const rows = await res.json();
      const pending = rows.filter((r) => r.status === 'pending').length;
      $('commentsCount').textContent = pending ? `${pending} بانتظار المراجعة` : `${rows.length} تعليق`;
      list.innerHTML = '';
      if (!rows.length) {
        list.innerHTML = '<div class="empty"><strong>مفيش تعليقات بعد</strong>تعليقات القراء هتظهر هنا لما توصل.</div>';
        return;
      }
      rows.forEach((r) => {
        const date = new Date(r.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
        const badge = r.status === 'pending' ? '<span class="badge st-pending">بانتظار المراجعة</span>' : '<span class="badge st-accepted">معتمد</span>';
        const approveBtn = r.status === 'pending'
          ? '<button class="icon-btn ok approve-comment" data-id="' + esc(String(r.id)) + '" title="اعتماد" aria-label="اعتماد التعليق"><i class="fa-solid fa-check"></i></button>'
          : '';
        const row = document.createElement('div');
        row.className = 'row-item comment-row';
        row.innerHTML =
          '<div class="r-info"><b>' + esc(r.body) + '</b>' +
          '<small>' + esc(r.author_name) + ' — على مقال: ' + esc(articleTitles[String(r.article_id)] || 'مقال رقم ' + r.article_id) + ' — ' + date + ' ' + badge + '</small></div>' +
          '<div class="r-actions">' + approveBtn +
          '<button class="icon-btn del del-comment" data-id="' + esc(String(r.id)) + '" data-hook="' + esc(r.body.slice(0, 60)) + '" title="حذف" aria-label="حذف التعليق"><i class="fa-solid fa-trash"></i></button>' +
          '</div>';
        list.appendChild(row);
      });
    } catch (e) {
      $('commentsError').hidden = false;
      list.innerHTML = '';
      $('commentsCount').textContent = '0 تعليق';
    }
  }

  // ===== تأكيد الحذف =====
  function openDeleteModal(id, label, type) {
    pendingDeleteId = id;
    pendingDeleteType = type;
    $('deleteModalTitle').textContent = type === 'comment' ? 'حذف التعليق' : 'حذف المقال';
    $('deleteModalText').textContent = type === 'comment'
      ? 'متأكد إنك عايز تمسح التعليق ده؟ الحذف نهائي ومفيش أي طريقة لاسترجاعه.'
      : 'متأكد إنك عايز تمسح المقال ده؟ هيختفي من الجريدة على طول، والحذف نهائي ومفيش أي طريقة لاسترجاعه.';
    $('deleteModalSub').textContent = label;
    $('deleteModalBg').style.display = 'flex';
  }
  function closeDeleteModal() {
    pendingDeleteId = null;
    $('deleteModalBg').style.display = 'none';
  }

  $('closeDeleteModal').addEventListener('click', closeDeleteModal);
  $('cancelDeleteBtn').addEventListener('click', closeDeleteModal);
  $('deleteModalBg').addEventListener('click', (e) => {
    if (e.target === $('deleteModalBg')) closeDeleteModal();
  });

  $('confirmDeleteBtn').addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    $('confirmDeleteBtn').disabled = true;
    const table = pendingDeleteType === 'comment' ? 'comments' : 'articles';
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(pendingDeleteId)}`, {
        method: 'DELETE',
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('fail');
      showToast(pendingDeleteType === 'comment' ? 'تم حذف التعليق' : 'تم حذف المقال');
      closeDeleteModal();
      if (pendingDeleteType === 'comment') await loadComments();
      else { await loadArticles(); await loadComments(); }
    } catch (err) {
      showToast('حصلت مشكلة أثناء الحذف، جرّب تاني');
    } finally {
      $('confirmDeleteBtn').disabled = false;
    }
  });

  $('articlesList').addEventListener('click', (e) => {
    const del = e.target.closest('.del-article');
    if (del) openDeleteModal(del.dataset.id, del.dataset.hook, 'article');
  });

  $('commentsList').addEventListener('click', async (e) => {
    const approve = e.target.closest('.approve-comment');
    if (approve) {
      approve.disabled = true;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/comments?id=eq.${encodeURIComponent(approve.dataset.id)}`, {
          method: 'PATCH',
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'approved' }),
        });
        if (!res.ok) throw new Error('fail');
        showToast('تم اعتماد التعليق');
        await loadComments();
      } catch (err) {
        showToast('حصلت مشكلة، جرّب تاني');
        approve.disabled = false;
      }
      return;
    }
    const del = e.target.closest('.del-comment');
    if (del) openDeleteModal(del.dataset.id, del.dataset.hook, 'comment');
  });

  // ===== التبويبات: نشر / إدارة =====
  function switchTab(which) {
    const publish = which === 'publish';
    $('viewPublish').hidden = !publish;
    $('viewManage').hidden = publish;
    $('tabPublish').classList.toggle('active', publish);
    $('tabManage').classList.toggle('active', !publish);
  }

  $('tabPublish').addEventListener('click', () => switchTab('publish'));
  $('tabManage').addEventListener('click', () => switchTab('manage'));
  $('navPublishBtn').addEventListener('click', () => switchTab('publish'));

  // ===== البداية =====
  function show(id) {
    ['authChecking', 'authNeeded', 'publishPanel', 'donePanel'].forEach((p) => {
      $(p).hidden = p !== id;
    });
  }

  // مهلة قصوى لأي طلب شبكة عشان شاشة «جاري التحقق من الجلسة» متفضلش معلقة لو النت بطيء
  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
    ]);
  }

  function showConnectionError() {
    $('authIcon').className = 'fa-solid fa-wifi panel-icon';
    $('authTitle').textContent = 'الاتصال بطيء أو مقطوع';
    $('authText').textContent = 'مش قادرين نتأكد من جلستك دلوقتي. اتأكد من الإنترنت وحدّث الصفحة، أو سجّل الدخول من لوحة التحكم.';
    show('authNeeded');
  }

  async function boot() {
    try {
      session = await withTimeout(refreshSession(), 12000);
    } catch (e) {
      if (e.message === 'timeout') { showConnectionError(); return; }
      show('authNeeded');
      return;
    }
    try {
      await withTimeout(ensureAdmin(session.user.id), 12000);
    } catch (e) {
      if (e.message === 'timeout') { showConnectionError(); return; }
      if (e.message === 'setup-missing') {
        $('authIcon').className = 'fa-solid fa-database panel-icon';
        $('authTitle').textContent = 'الإعداد ناقص';
        $('authText').textContent = 'جداول الجريدة لسه مش جاهزة في Supabase. نفّذ آخر نسخة من ملف الـ SQL الأول وبعدين حدّث الصفحة.';
        $('setupNote').hidden = false;
      } else if (e.message === 'not-admin') {
        $('authTitle').textContent = 'الحساب ده مش أدمن';
        $('authText').textContent = 'الحساب اللي سجلت بيه مالوش صلاحية نشر. سجّل دخول بحساب الأدمن من لوحة التحكم.';
      }
      show('authNeeded');
      return;
    }
    show('publishPanel');
    $('tabsBar').hidden = false;
    $('articlesPanel').hidden = false;
    $('commentsPanel').hidden = false;
    switchTab('publish');
    await loadArticles();
    await loadComments();
  }

  $('coverImage').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) { $('imgPreview').hidden = true; return; }
    $('previewImg').src = URL.createObjectURL(f);
    $('imgPreview').hidden = false;
  });

  $('publishForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    formError('');
    const name = $('writerName').value.trim();
    const title = $('articleTitle').value.trim();
    const section = $('articleSection').value;
    const text = $('articleText').value.trim();
    const file = $('coverImage').files && $('coverImage').files[0];
    if (!name || !title || !section || !text || !file) { formError('كمّل الحقول الخمسة: اسم الكاتب وعنوان المقال والقسم ونص المقال وصورة المقال.'); return; }
    const okTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!okTypes.includes(file.type)) { formError('الصورة لازم تكون JPG أو PNG أو WebP.'); return; }
    if (file.size > 5 * 1024 * 1024) { formError('حجم الصورة أكبر من 5 ميجا. صغّرها وجرب تاني.'); return; }

    const paragraphs = text.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
    if (!paragraphs.length) { formError('نص المقال فاضي.'); return; }
    const hook = title.length > 100 ? title.slice(0, 100) : title;

    const btn = $('submitBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جاري النشر…';
    try {
      const coverUrl = await uploadCover(file);
      const row = await insertArticle({
        hook,
        section,
        publisher_name: name,
        cover_image_url: coverUrl,
        body_paragraphs: paragraphs,
        status: 'published',
        published_at: new Date().toISOString(),
      });
      $('viewArticleLink').href = 'maqal.html?id=' + encodeURIComponent(row.id);
      show('donePanel');
      await loadArticles();
    } catch (err) {
      formError('حصلت مشكلة أثناء النشر (' + err.message + '). جرّب تاني، ولو استمرت تأكد إن ملف الـ SQL اتنفذ كامل.');
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> انشر المقال';
    }
  });

  $('anotherBtn').addEventListener('click', () => {
    $('publishForm').reset();
    $('imgPreview').hidden = true;
    show('publishPanel');
    $('submitBtn').disabled = false;
    $('submitBtn').innerHTML = '<i class="fa-solid fa-paper-plane"></i> انشر المقال';
  });

  boot();
})();
