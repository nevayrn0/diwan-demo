// صفحة تعديل مقال — للأدمن بس
(function () {
  const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
  const SUPABASE_KEY = 'YOUR_SUPABASE_PUBLISHABLE_KEY';
  const REMEMBER_KEY = 'diwan_refresh_token';
  const BUCKET = 'article-covers';

  const $ = (id) => document.getElementById(id);
  const articleId = new URLSearchParams(location.search).get('id');

  function show(id) {
    ['authChecking', 'authNeeded', 'notFound', 'editPanel', 'donePanel'].forEach((p) => {
      $(p).hidden = p !== id;
    });
  }

  function formError(text) {
    const e = $('formError');
    e.textContent = text;
    e.hidden = !text;
  }

  function getStoredToken() {
    try { return localStorage.getItem(REMEMBER_KEY) || sessionStorage.getItem(REMEMBER_KEY); } catch (e) { return null; }
  }

  function saveToken(token) {
    try {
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
    return data;
  }

  async function ensureAdmin(accessToken, uid) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/publishers?user_id=eq.${encodeURIComponent(uid)}&is_admin=eq.true&select=id`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` } }
    );
    if (!res.ok) throw new Error('setup-missing');
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) throw new Error('not-admin');
  }

  async function loadArticle(accessToken) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/articles?id=eq.${encodeURIComponent(articleId)}&select=id,hook,publisher_name,cover_image_url,body_paragraphs`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` } }
    );
    if (!res.ok) throw new Error('load-failed');
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) return null;
    return rows[0];
  }

  async function uploadCover(accessToken, file) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `cover-${Date.now()}.${ext}`;
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': file.type,
        'x-upsert': 'false',
      },
      body: file,
    });
    if (!res.ok) throw new Error('upload-failed');
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  }

  async function saveArticle(accessToken, payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${encodeURIComponent(articleId)}`, {
      method: 'PATCH',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('save-failed');
  }

  let session = null;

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
    if (!articleId) { show('notFound'); return; }
    try {
      session = await withTimeout(refreshSession(), 12000);
    } catch (e) {
      if (e.message === 'timeout') { showConnectionError(); return; }
      show('authNeeded');
      return;
    }
    try {
      await withTimeout(ensureAdmin(session.access_token, session.user.id), 12000);
    } catch (e) {
      if (e.message === 'timeout') { showConnectionError(); return; }
      if (e.message === 'setup-missing') {
        $('authIcon').className = 'fa-solid fa-database panel-icon';
        $('authTitle').textContent = 'الإعداد ناقص';
        $('authText').textContent = 'جداول الجريدة لسه مش جاهزة في Supabase. نفّذ آخر نسخة من ملف الـ SQL الأول وبعدين حدّث الصفحة.';
      } else if (e.message === 'not-admin') {
        $('authTitle').textContent = 'الحساب ده مش أدمن';
        $('authText').textContent = 'الحساب اللي سجلت بيه مالوش صلاحية تعديل. سجّل دخول بحساب الأدمن من لوحة التحكم.';
      }
      show('authNeeded');
      return;
    }
    let article = null;
    try {
      article = await loadArticle(session.access_token);
    } catch (e) { /* يظهر notFound تحت */ }
    if (!article) { show('notFound'); return; }

    $('writerName').value = article.publisher_name || '';
    $('articleTitle').value = article.hook || '';
    // القسم: لو المقال قيمته مش من الأقسام الحالية (قديم) نضيفها كاختيار عشان متضيعش
    if (article.section) {
      const sel = $('articleSection');
      if (![...sel.options].some((o) => o.value === article.section)) {
        sel.add(new Option(article.section, article.section));
      }
      sel.value = article.section;
    }
    $('articleText').value = Array.isArray(article.body_paragraphs) ? article.body_paragraphs.join('\n\n') : '';
    if (article.cover_image_url) $('currentImg').src = article.cover_image_url;
    else $('currentPreview').hidden = true;
    show('editPanel');
  }

  $('coverImage').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) { $('imgPreview').hidden = true; return; }
    $('previewImg').src = URL.createObjectURL(f);
    $('imgPreview').hidden = false;
  });

  $('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    formError('');
    const name = $('writerName').value.trim();
    const title = $('articleTitle').value.trim();
    const section = $('articleSection').value;
    const text = $('articleText').value.trim();
    const file = $('coverImage').files && $('coverImage').files[0];
    if (!name || !title || !section || !text) { formError('اسم الكاتب وعنوان المقال والقسم ونص المقال مطلوبين.'); return; }
    if (file) {
      const okTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!okTypes.includes(file.type)) { formError('الصورة لازم تكون JPG أو PNG أو WebP.'); return; }
      if (file.size > 5 * 1024 * 1024) { formError('حجم الصورة أكبر من 5 ميجا. صغّرها وجرب تاني.'); return; }
    }

    const paragraphs = text.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
    if (!paragraphs.length) { formError('نص المقال فاضي.'); return; }
    const hook = title.length > 100 ? title.slice(0, 100) : title;

    const btn = $('submitBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جاري الحفظ…';
    try {
      const payload = {
        hook,
        section,
        publisher_name: name,
        body_paragraphs: paragraphs,
      };
      if (file) payload.cover_image_url = await uploadCover(session.access_token, file);
      await saveArticle(session.access_token, payload);
      $('viewArticleLink').href = 'maqal.html?id=' + encodeURIComponent(articleId);
      show('donePanel');
    } catch (err) {
      formError('حصلت مشكلة أثناء الحفظ (' + err.message + '). جرّب تاني، ولو استمرت تأكد إن آخر نسخة من ملف الـ SQL اتنفذت.');
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> احفظ التعديل';
    }
  });

  boot();
})();
