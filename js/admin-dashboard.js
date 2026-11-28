// إعدادات Supabase (المفتاح العام، والصلاحيات محمية داخل قاعدة البيانات)
  const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
  const SUPABASE_KEY = 'YOUR_SUPABASE_PUBLISHABLE_KEY';

  // التوكن في الذاكرة بس، ويتمسح عند الخروج أو قفل الصفحة
  let accessToken = null;
  let volunteers = [];

  const $ = (id) => document.getElementById(id);

  const COMMITTEE_CLASS = {
    'البحث والتوثيق التاريخي': 'c-res-b',
    'المحتوى والتحرير': 'c-con-b',
    'الإعلام والإنتاج': 'c-med-b',
    'البرامج والأنشطة': 'c-prg-b',
  };

  function showToast(text) {
    const t = $('toast');
    t.textContent = text;
    t.style.display = 'block';
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => (t.style.display = 'none'), 2600);
  }

  function showLogin() {
    accessToken = null;
    volunteers = [];
    clearRefreshToken();
    $('dashView').style.display = 'none';
    $('topActions').classList.remove('show');
    $('loginView').style.display = 'block';
    $('password').value = '';
  }

  function showDashboard() {
    $('loginView').style.display = 'none';
    $('dashView').style.display = 'block';
    $('topActions').classList.add('show');
  }

  async function signIn(email, password) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('auth');
    return res.json();
  }

  // «تذكرني»: متفعّل = الجلسة محفوظة في المتصفح (localStorage).
  // مش متفعّل = الجلسة لجلسة المتصفح الحالية بس (sessionStorage)،
  // وفي الحالتين صفحات النشر والتعديل والإدارة بتقدر تستخدم نفس الجلسة.
  const REMEMBER_KEY = 'diwan_refresh_token';

  function getStoredToken() {
    try { return localStorage.getItem(REMEMBER_KEY) || sessionStorage.getItem(REMEMBER_KEY); } catch (e) { return null; }
  }

  function isPersistentSession() {
    try { return !!localStorage.getItem(REMEMBER_KEY); } catch (e) { return false; }
  }

  function saveRefreshToken(token, persist) {
    try {
      if (persist) {
        localStorage.setItem(REMEMBER_KEY, token);
        sessionStorage.removeItem(REMEMBER_KEY);
      } else {
        sessionStorage.setItem(REMEMBER_KEY, token);
        localStorage.removeItem(REMEMBER_KEY);
      }
    } catch (e) { /* تخزين المتصفح غير متاح */ }
  }

  function clearRefreshToken() {
    try { localStorage.removeItem(REMEMBER_KEY); sessionStorage.removeItem(REMEMBER_KEY); } catch (e) { /* تجاهل */ }
  }

  async function refreshSession() {
    const stored = getStoredToken();
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: stored }),
    });
    if (!res.ok) {
      clearRefreshToken();
      throw new Error('refresh');
    }
    const data = await res.json();
    if (data.refresh_token) saveRefreshToken(data.refresh_token, isPersistentSession());
    return data.access_token;
  }

  async function fetchVolunteers() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/volunteers?select=*&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${accessToken}` },
    });
    if (res.status === 401 || res.status === 403) throw new Error('unauthorized');
    if (!res.ok) throw new Error('fetch');
    return res.json();
  }

  function formatDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function renderStats(list) {
    const total = list.length;
    const count = (c) => list.filter((v) => v.committee_1 === c).length;
    const pct = (n) => (total ? Math.round((n / total) * 100) : 0);

    const res = count('البحث والتوثيق التاريخي');
    const con = count('المحتوى والتحرير');
    const med = count('الإعلام والإنتاج');
    const prg = count('البرامج والأنشطة');

    $('statTotal').textContent = total;
    $('statRes').textContent = res;
    $('statCon').textContent = con;
    $('statMed').textContent = med;
    $('statPrg').textContent = prg;

    $('barRes').style.width = pct(res) + '%';
    $('barCon').style.width = pct(con) + '%';
    $('barMed').style.width = pct(med) + '%';
    $('barPrg').style.width = pct(prg) + '%';
  }

  // فلتر التبويبات: '' يعني الكل
  let statusFilter = '';
  function normStatus(s) { return s || 'معلق'; }

  function renderStatusTabs() {
    $('cntAll').textContent = volunteers.length;
    $('cntPending').textContent = volunteers.filter((v) => normStatus(v.status) === 'معلق').length;
    $('cntAccepted').textContent = volunteers.filter((v) => v.status === 'مقبول').length;
    $('cntRejected').textContent = volunteers.filter((v) => v.status === 'مرفوض').length;
  }

  function getFiltered() {
    const q = $('searchInput').value.trim().toLowerCase();
    const committee = $('committeeFilter').value;
    return volunteers.filter((v) => {
      const matchesCommittee = !committee || v.committee_1 === committee;
      const matchesStatus = !statusFilter || normStatus(v.status) === statusFilter;
      const haystack = [v.full_name, v.email, v.city, String(v.serial_no ?? '')].join(' ').toLowerCase();
      const matchesSearch = !q || haystack.includes(q);
      return matchesCommittee && matchesStatus && matchesSearch;
    });
  }

  function renderRows() {
    renderStatusTabs();
    const filtered = getFiltered();
    const tbody = $('rows');
    tbody.textContent = '';
    $('emptyState').style.display = filtered.length ? 'none' : 'block';
    $('countPill').textContent = `${filtered.length} من ${volunteers.length} طلب`;

    filtered.forEach((v) => {
      const tr = document.createElement('tr');

      const cells = [
        { text: (v.serial_no === null || v.serial_no === undefined) ? '—' : v.serial_no, cls: 'muted' },
        { text: formatDate(v.created_at), cls: 'muted' },
        { text: v.full_name, cls: 'name' },
        { badge: v.committee_1 },
        { text: v.age },
        { text: v.city },
        { text: v.phone },
        { status: normStatus(v.status) },
        // { text: (v.available_days || []).join('، ') },
        // { text: v.weekly_hours },
      ];

      cells.forEach((c) => {
        const td = document.createElement('td');
        if (c.badge !== undefined) {
          const span = document.createElement('span');
          span.className = 'badge ' + (COMMITTEE_CLASS[c.badge] || 'badge-none');
          span.textContent = c.badge || '—';
          td.appendChild(span);
        } else if (c.status !== undefined) {
          const span = document.createElement('span');
          span.className = 'badge ' + statusClass(c.status);
          span.textContent = normStatus(c.status);
          td.appendChild(span);
        } else {
          td.textContent = c.text ?? '';
          if (c.cls) td.className = c.cls;
        }
        tr.appendChild(td);
      });

      tr.addEventListener('click', () => openDetails(v));
      tbody.appendChild(tr);
    });
  }

  // حالات الطلب: معلق (الافتراضي) / مقبول / مرفوض
  const STATUS_CLASS = {
    'مقبول': 'st-accepted',
    'مرفوض': 'st-rejected',
  };
  function statusClass(s) { return STATUS_CLASS[s] || 'st-pending'; }

  // مجموعات التفاصيل
  const DETAIL_GROUPS = [
    {
      title: 'البيانات الشخصية',
      fields: [
        ['الرقم التسلسلي', (v) => v.serial_no],
        ['الاسم الكامل', (v) => v.full_name],
        ['البريد الإلكتروني', (v) => v.email],
        ['الهاتف', (v) => v.phone],
        ['المدينة', (v) => v.city],
        ['السن', (v) => v.age],
        ['المستوى التعليمي', (v) => v.education],
        ['الجامعة أو التخصص', (v) => v.major],
        ['الوظيفة', (v) => v.job],
      ],
    },
    {
      title: 'اللجنة والمهارات',
      fields: [
        ['اللجنة الأولى', (v) => v.committee_1],
        ['اللجنة الثانية', (v) => v.committee_2],
        ['المنصب في الديوان', (v) => v.position],
        ['المهارات', (v) => (v.skills || []).join('، ')],
        // ['مهارات أخرى', (v) => v.other_skills],
        // ['مستوى المهارات (من 5)', (v) => v.skill_level],
        // ['الأدوات', (v) => v.tools],
        ['سبق له التطوع أو العمل', (v) => (v.had_experience === null ? '' : v.had_experience ? 'نعم' : 'لا')],
        ['أبرز تجربة', (v) => v.experience_details],
        // ['رابط الأعمال', (v) => v.portfolio_url],
        ['لماذا يناسب هذه اللجنة', (v) => v.fit_reason],
      ],
    },
    {
      title: 'الدافع',
      fields: [
        ['لماذا يريد الانضمام', (v) => v.motivation],
        ['ما يأمل في إضافته', (v) => v.contribution],
        ['كيف عرف عن الديوان', (v) => v.heard_from],
      ],
    },
    {
      title: 'الموافقات',
      fields: [
        ['توثيق المعلومات', (v) => (v.consent_terms ? 'نعم' : 'لا')],
        ['السرية', (v) => (v.consent_confidentiality ? 'نعم' : 'لا')],
        ['استخدام البيانات', (v) => (v.consent_data ? 'نعم' : 'لا')],
        ['استخدام الصور', (v) => (v.consent_media ? 'نعم' : 'لا')],
      ],
    },
    // {
    //   title: 'التوفر والالتزام (معطل مؤقتًا)',
    //   fields: [
    //     ['أيام العمل', (v) => (v.available_days || []).join('، ')],
    //     ['الساعات الأسبوعية', (v) => v.weekly_hours],
    //     ['الأوقات المفضلة', (v) => (v.preferred_times || []).join('، ')],
    //     ['الالتزام بالمواعيد', (v) => v.commitment],
    //     ['مدة الالتزام', (v) => v.duration],
    //   ],
    // },
  ];

  let currentVolunteer = null;

  function openDetails(v) {
    currentVolunteer = v;
    showView('main');
    updateModalStatus();
    $('modalTitle').textContent = v.full_name || 'تفاصيل الطلب';
    $('modalSub').textContent = `${v.serial_no != null ? 'رقم ' + v.serial_no + ' · ' : ''}${v.committee_1 || 'بدون لجنة'} · ${formatDate(v.created_at)}`;

    const body = $('modalBody');
    body.textContent = '';

    DETAIL_GROUPS.forEach((group) => {
      const t = document.createElement('div');
      t.className = 'group-title';
      t.textContent = group.title;
      body.appendChild(t);

      group.fields.forEach(([label, getter]) => {
        const row = document.createElement('div');
        row.className = 'detail-row';
        const k = document.createElement('div');
        k.className = 'k';
        k.textContent = label;
        const val = document.createElement('div');
        val.className = 'v';
        const value = getter(v);
        val.textContent = value === null || value === undefined || value === '' ? '—' : value;
        row.append(k, val);
        body.appendChild(row);
      });
    });

    $('modalBg').style.display = 'flex';
  }

  function closeDetails() {
    $('modalBg').style.display = 'none';
    showView('main');
    currentVolunteer = null;
  }

  // ===== شاشات النافذة: عرض البيانات / اختيار المنصب =====
  function showView(view) {
    $('modalBody').style.display = view === 'main' ? '' : 'none';
    $('positionView').classList.toggle('active', view === 'position');
    $('footMain').classList.toggle('active', view === 'main');
    $('footPosition').classList.toggle('active', view === 'position');
  }

  // قبول: بتقفل شاشة البيانات وتفتح شاشة اختيار المنصب
  function openAcceptPanel() {
    if (!currentVolunteer) return;
    const v = currentVolunteer;
    $('positionHint').textContent = `هيتم قبول «${v.full_name || 'المتقدم'}» في لجنة ${v.committee_1 || 'غير محددة'} — اختار منصبه:`;
    const current = v.position || 'عضو';
    const radios = document.querySelectorAll('input[name="position"]');
    let matched = false;
    radios.forEach((r) => {
      r.checked = r.value === current;
      if (r.checked) matched = true;
    });
    if (!matched) {
      // منصب محفوظ مش موجود في القايمة: اختار «منصب آخر» واكتبه
      document.querySelector('input[name="position"][value="__other"]').checked = true;
      $('otherPositionInput').value = current;
    } else {
      $('otherPositionInput').value = '';
    }
    toggleOtherPosition();
    showView('position');
  }

  function toggleOtherPosition() {
    const other = document.querySelector('input[name="position"][value="__other"]').checked;
    $('otherPositionWrap').style.display = other ? 'block' : 'none';
    if (other) $('otherPositionInput').focus();
  }

  function selectedPosition() {
    const picked = document.querySelector('input[name="position"]:checked');
    if (!picked) return '';
    if (picked.value === '__other') return $('otherPositionInput').value.trim();
    return picked.value;
  }

  function updateModalStatus() {
    const span = $('modalStatus');
    const s = currentVolunteer ? currentVolunteer.status : null;
    span.className = 'badge ' + statusClass(s);
    span.textContent = normStatus(s);
  }

  function patchVolunteer(id, payload) {
    return fetch(`${SUPABASE_URL}/rest/v1/volunteers?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify(payload),
    });
  }

  // قبول / رفض: بيعدّل عمود الحالة في Supabase وبيحدّث الجدول
  // عند القبول بيتخزن المنصب المختار من شاشة المناصب، وبعدها بتتقفل النافذة
  async function setStatus(newStatus, position) {
    if (!currentVolunteer) return;
    const id = currentVolunteer.id;
    $('acceptBtn').disabled = true;
    $('rejectBtn').disabled = true;
    $('confirmAcceptBtn').disabled = true;
    const payload = { status: newStatus, decided_at: new Date().toISOString() };
    if (newStatus === 'مقبول') payload.position = (position || '').trim();
    try {
      let res = await patchVolunteer(id, payload);
      let positionSaved = true;
      // لو عمود المنصب لسه مش متضاف في قاعدة البيانات: كمّل القبول من غيره وحذّر
      if (res.status === 400 && 'position' in payload) {
        delete payload.position;
        positionSaved = false;
        res = await patchVolunteer(id, payload);
      }
      if (res.status === 401 || res.status === 403) throw new Error('unauthorized');
      if (res.status === 400) throw new Error('missing-column');
      if (!res.ok) throw new Error('update');
      currentVolunteer.status = newStatus;
      if ('position' in payload) currentVolunteer.position = payload.position;
      renderStats(volunteers);
      renderRows();
      updateModalStatus();
      showToast(`تم تحويل الطلب إلى «${newStatus}»`);
      if (!positionSaved) {
        setTimeout(() => showToast('المنصب متخزنش: ضيف عمود position في قاعدة البيانات'), 2700);
      }
      if (newStatus === 'مقبول') {
        closeDetails();
      }
    } catch (err) {
      if (err.message === 'unauthorized') {
        showToast('مفيش صلاحية تعديل، تأكد من سياسات قاعدة البيانات');
      } else if (err.message === 'missing-column') {
        showToast('لازم يتضاف عمود الحالة في قاعدة البيانات الأول');
      } else {
        showToast('حصل خطأ أثناء التحديث، جرّب تاني');
      }
    } finally {
      $('acceptBtn').disabled = false;
      $('rejectBtn').disabled = false;
      $('confirmAcceptBtn').disabled = false;
    }
  }

  function confirmAccept() {
    const position = selectedPosition();
    if (!position) {
      showToast('اختار المنصب الأول أو اكتبه');
      return;
    }
    setStatus('مقبول', position);
  }

  // ===== التصدير =====
  // بيصدّر الصفوف اللي ظاهرة حاليًا (بعد البحث والفلتر)، وبالأعمدة الأساسية بس
  function exportRows() {
    const rows = getFiltered();
    if (!rows.length) {
      showToast('مفيش بيانات للتصدير');
      return;
    }

    const data = rows.map((v) => ({
      'الرقم التسلسلي': v.serial_no ?? '',
      'الاسم': v.full_name || '',
      'الرقم': v.phone || '',
      'البريد الإلكتروني': v.email || '',
      'الجامعة / التخصص': v.major || '',
      'السن': v.age ?? '',
      'اللجنة': v.committee_1 || '',
      'المنصب': v.position || '',
      'المهارات': (v.skills || []).join('، '),
    }));

    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = `متطوعين-ديوان-تاريخ-${stamp}`;

    if (window.XLSX) {
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [
        { wch: 12 }, { wch: 24 }, { wch: 16 }, { wch: 30 },
        { wch: 26 }, { wch: 8 }, { wch: 24 }, { wch: 18 }, { wch: 44 },
      ];
      ws['!autofilter'] = { ref: XLSX.utils.encode_range(XLSX.utils.decode_range(ws['!ref'])) };
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'المتطوعين');
      XLSX.writeFile(wb, fileName + '.xlsx');
    } else {
      // احتياطي لو مكتبة Excel مش اتحملت: ملف CSV بيفتح في Excel مباشرة
      const headers = Object.keys(data[0]);
      const esc = (x) => `"${String(x).replace(/"/g, '""')}"`;
      const csv = [headers.map(esc).join(',')]
        .concat(data.map((r) => headers.map((h) => esc(r[h])).join(',')))
        .join('\r\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName + '.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    }
    showToast(`تم تصدير ${rows.length} طلب`);
  }

  async function loadDashboard() {
    $('dataError').style.display = 'none';
    try {
      volunteers = await fetchVolunteers();
      renderStats(volunteers);
      renderRows();
    } catch (err) {
      if (err.message === 'unauthorized') {
        try {
          accessToken = await refreshSession();
          volunteers = await fetchVolunteers();
          renderStats(volunteers);
          renderRows();
          return;
        } catch (e) { /* التجديد فشل: نرجع لشاشة الدخول */ }
        showLogin();
        $('loginError').textContent = 'انتهت الجلسة، سجّل الدخول مرة أخرى.';
        $('loginError').style.display = 'block';
        return;
      }
      $('dataError').style.display = 'block';
    }
  }

  // لو «تذكرني» متفعّل من قبل: جرّب تجديد الجلسة وادخل على طول
  (async function tryRestoreSession() {
    try {
      accessToken = await refreshSession();
      showDashboard();
      await loadDashboard();
    } catch (err) { /* مفيش جلسة محفوظة أو انتهت: تفضل شاشة الدخول */ }
  })();

  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('loginError').style.display = 'none';
    const email = $('email').value.trim();
    const password = $('password').value;
    if (!email || !password) {
      $('loginError').textContent = 'اكتب الإيميل وكلمة المرور.';
      $('loginError').style.display = 'block';
      return;
    }

    $('loginBtn').disabled = true;
    try {
      const session = await signIn(email, password);
      accessToken = session.access_token;
      if (session.refresh_token) {
        saveRefreshToken(session.refresh_token, $('rememberMe').checked);
      } else {
        clearRefreshToken();
      }
      showDashboard();
      await loadDashboard();
    } catch (err) {
      $('loginError').textContent = 'البيانات غير صحيحة، تأكد من الإيميل وكلمة المرور.';
      $('loginError').style.display = 'block';
    } finally {
      $('loginBtn').disabled = false;
    }
  });

  $('refreshBtn').addEventListener('click', loadDashboard);
  $('refreshBtnMain').addEventListener('click', loadDashboard);
  $('logoutBtn').addEventListener('click', showLogin);
  $('exportBtn').addEventListener('click', exportRows);
  $('searchInput').addEventListener('input', renderRows);
  $('committeeFilter').addEventListener('change', renderRows);
  $('closeModal').addEventListener('click', closeDetails);
  $('acceptBtn').addEventListener('click', openAcceptPanel);
  $('confirmAcceptBtn').addEventListener('click', confirmAccept);
  $('cancelAcceptBtn').addEventListener('click', () => showView('main'));
  document.querySelectorAll('input[name="position"]').forEach((r) => {
    r.addEventListener('change', toggleOtherPosition);
  });
  $('otherPositionInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      confirmAccept();
    }
  });
  $('rejectBtn').addEventListener('click', () => setStatus('مرفوض'));
  document.querySelectorAll('.status-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.status;
      document.querySelectorAll('.status-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderRows();
    });
  });
  $('modalBg').addEventListener('click', (e) => {
    if (e.target === $('modalBg')) closeDetails();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetails();
  });
