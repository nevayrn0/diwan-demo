(function () {
  // لو جريدة Supabase شغالة، حمّل المقالات الحقيقية الأول وبعدين اعرض
  DiwanStore.loadRemote().then(function () {
  var activeSection = "الكل";
  var query = "";
  var feed = document.getElementById('feedList');
  var emptyState = document.getElementById('emptyState');

  // ===== حكايات الهيدر الدوارة =====
  var heroes = DiwanStore.getArticles().filter(function (a) { return a.hero; });
  var heroBox = document.getElementById('heroStories');
  var dotsBox = document.getElementById('heroDots');
  var heroIdx = 0, heroTimer = null;

  heroes.forEach(function (a, i) {
    var slide = document.createElement('a');
    slide.className = 'hero-slide' + (i === 0 ? ' active' : '');
    slide.href = 'maqal.html?id=' + encodeURIComponent(a.id);
    slide.innerHTML = '<span class="kicker"><i class="' + esc(a.icon) + '"></i> حكاية من التاريخ</span>' +
      '<span class="hook">' + esc(a.hook) + '</span>' +
      '<span class="by">كتابة: ' + esc(a.publisher) + '</span>';
    heroBox.appendChild(slide);

    var dot = document.createElement('button');
    if (i === 0) dot.className = 'active';
    dot.setAttribute('aria-label', 'حكاية ' + (i + 1));
    dot.addEventListener('click', function () { showSlide(i); restartTimer(); });
    dotsBox.appendChild(dot);
  });

  function showSlide(i) {
    heroIdx = i;
    heroBox.querySelectorAll('.hero-slide').forEach(function (s, j) { s.classList.toggle('active', j === i); });
    dotsBox.querySelectorAll('button').forEach(function (d, j) { d.classList.toggle('active', j === i); });
  }
  function restartTimer() {
    if (heroTimer) clearInterval(heroTimer);
    if (heroes.length > 1) heroTimer = setInterval(function () { showSlide((heroIdx + 1) % heroes.length); }, 6000);
  }
  restartTimer();

  // ===== الأقسام =====
  var bar = document.getElementById('sectionsBar');
  DIWAN_SECTIONS.forEach(function (s) {
    var chip = document.createElement('button');
    chip.className = 'chip' + (s === activeSection ? ' active' : '');
    chip.textContent = s;
    chip.addEventListener('click', function () {
      activeSection = s;
      bar.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c.textContent === s); });
      renderFeed();
    });
    bar.appendChild(chip);
  });

  document.getElementById('searchInput').addEventListener('input', function (e) {
    query = e.target.value.trim();
    renderFeed();
  });

  // ===== قائمة المقالات =====
  function renderFeed() {
    var items = DiwanStore.getArticles().filter(function (a) {
      var inSection = activeSection === "الكل" || a.section === activeSection;
      var q = query;
      var inQuery = !q || a.hook.indexOf(q) !== -1 || a.publisher.indexOf(q) !== -1 || a.section.indexOf(q) !== -1;
      return inSection && inQuery;
    });
    feed.innerHTML = '';
    emptyState.hidden = items.length !== 0;
    items.forEach(function (a, i) {
      var card = document.createElement('article');
      card.className = 'card';
      card.style.animationDelay = (i * 0.06) + 's';
      var excerpt = a.paragraphs[0];
      if (excerpt.length > 140) excerpt = excerpt.slice(0, 140) + '…';
      card.innerHTML =
        coverHTML(a) +
        '<div class="card-body">' +
          '<div class="card-meta"><span class="tag">' + esc(a.section) + '</span><span class="date">' + esc(a.date) + '</span></div>' +
          '<h2><a href="maqal.html?id=' + encodeURIComponent(a.id) + '">' + esc(a.hook) + '</a></h2>' +
          '<div class="byline">كتابة: <b>' + esc(a.publisher) + '</b></div>' +
          '<p class="excerpt">' + esc(excerpt) + '</p>' +
          reactionBarHTML(a.id) +
          '<a class="read-more" href="maqal.html?id=' + encodeURIComponent(a.id) + '"><i class="fa-solid fa-book-open"></i> اقرأ الحكاية</a>' +
        '</div>';
      feed.appendChild(card);
    });
    bindReactionBars(feed);
  }
  renderFeed();
  });
})();
