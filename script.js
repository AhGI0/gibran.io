(function () {
  'use strict';

  // Edit this list to change categories (filters and editor dropdown both use it).
  var CATS = ['Building Orbyt', 'Business & Strategy', 'Branding & Marketing', 'Technology', 'Learning', 'Personal Notes'];
  var KEY = 'ag_site_v1';
  var pub = window.SITE || { focus: '', links: {}, posts: [] };

  var $ = function (s) { return document.querySelector(s); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function norm(s) {
    s.posts = (s.posts || []).map(function (p) {
      return {
        id: String(p.id || 'draft-' + Date.now().toString(36)),
        title: String(p.title || ''), category: String(p.category || CATS[0]),
        date: String(p.date || ''), description: String(p.description || ''),
        body: String(p.body || ''), status: p.status === 'draft' ? 'draft' : 'published'
      };
    });
    s.focus = String(s.focus || '');
    return s;
  }
  var base = norm(clone(pub));
  var state = load();

  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY));
      if (r && Array.isArray(r.posts)) return norm({ focus: r.focus, posts: r.posts });
    } catch (e) {}
    return clone(base);
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify({ focus: state.focus, posts: state.posts })); } catch (e) {} }
  function publicSnap(s) {
    return JSON.stringify({ f: s.focus, p: s.posts.filter(function (p) { return p.status !== 'draft'; }).sort(byDate) });
  }
  function byDate(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }
  function visible() { return state.posts.filter(function (p) { return p.status !== 'draft'; }).sort(byDate); }
  function fmt(d) {
    var x = new Date(d + 'T00:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function slug(t, taken) {
    var s = String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'post', n = s, i = 2;
    while (taken.indexOf(n) > -1) n = s + '-' + i++;
    return n;
  }

  /* ---------- Markdown ---------- */
  function inline(t) {
    t = esc(t);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    t = t.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return t;
  }
  function md(src) {
    return String(src || '').replace(/\r/g, '').split(/\n{2,}/).map(function (b) {
      b = b.trim();
      if (!b) return '';
      var m = b.match(/^(#{2,3})\s+(.+)$/);
      if (m) return '<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>';
      if (/^---+$/.test(b)) return '<hr>';
      if (/^>/.test(b)) return '<blockquote>' + inline(b.replace(/^>\s?/gm, '').replace(/\n/g, ' ')) + '</blockquote>';
      if (/^[-*]\s/.test(b)) return '<ul>' + b.split('\n').map(function (l) { return '<li>' + inline(l.replace(/^[-*]\s+/, '')) + '</li>'; }).join('') + '</ul>';
      if (/^\d+\.\s/.test(b)) return '<ol>' + b.split('\n').map(function (l) { return '<li>' + inline(l.replace(/^\d+\.\s+/, '')) + '</li>'; }).join('') + '</ol>';
      return '<p>' + inline(b).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  /* ---------- Home ---------- */
  var cat = 'All', q = '';
  function renderFilters() {
    $('#filters').innerHTML = ['All'].concat(CATS).map(function (c) {
      return '<button type="button" class="chip' + (c === cat ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }
  function renderList() {
    var ql = q.trim().toLowerCase();
    var list = visible().filter(function (p) {
      return (cat === 'All' || p.category === cat) &&
        (!ql || (p.title + ' ' + p.description + ' ' + p.body).toLowerCase().indexOf(ql) > -1);
    });
    $('#count').textContent = list.length + (list.length === 1 ? ' article' : ' articles') + (cat !== 'All' || ql ? ' shown' : '');
    $('#list').innerHTML = list.length ? list.map(function (p) {
      return '<li><a class="entry" href="#/post/' + esc(p.id) + '"><div class="meta"><time>' + fmt(p.date) + '</time><span>' + esc(p.category) + '</span></div>' +
        '<div><h3>' + esc(p.title) + '</h3><p>' + esc(p.description) + '</p><span class="mono more">Read article</span></div></a></li>';
    }).join('') : '<li class="empty">No articles match. Try another category or search term.</li>';
  }
  function renderChrome() {
    $('#focusText').textContent = state.focus;
    var l = pub.links || {};
    $('#fEmail').href = 'mailto:' + (l.email || '');
    $('#fLinkedin').href = l.linkedin || '#';
    $('#fTwitter').href = l.twitter || '#';
    $('#fTwitter').hidden = !l.twitter || l.twitter.indexOf('your-handle') > -1;
    $('#year').textContent = new Date().getFullYear();
    $('#localbar').hidden = JSON.stringify(state) === JSON.stringify(base);
  }
  function renderHome() { renderChrome(); renderFilters(); renderList(); }

  /* ---------- Article ---------- */
  function articleHTML(p, inEditor) {
    var words = String(p.body).trim().split(/\s+/).filter(Boolean).length;
    return '<article class="post">' + (inEditor ? '' : '<a class="mono back" href="#writing">← Back to journal</a>') +
      '<div class="meta"><span>' + esc(p.category) + '</span><time>' + fmt(p.date) + '</time><span>' + Math.max(1, Math.round(words / 220)) + ' min read</span></div>' +
      '<h1>' + esc(p.title || 'Untitled') + '</h1>' +
      (p.description ? '<p class="dek">' + esc(p.description) + '</p>' : '') +
      '<div class="prose">' + md(p.body) + '</div></article>';
  }
  function showArticle(id) {
    var v = visible(), i = v.findIndex(function (p) { return p.id === id; }), box = $('#articleView');
    if (i < 0) {
      box.innerHTML = '<article class="post"><a class="mono back" href="#writing">← Back to journal</a><h1 style="margin-top:44px">Article not found</h1><p class="dek">It may have been moved or unpublished.</p></article>';
      document.title = 'Not found — Ahmed Gibran';
    } else {
      var p = v[i], older = v[i + 1], newer = v[i - 1];
      box.innerHTML = articleHTML(p) + '<nav class="pn" aria-label="More articles"><div>' +
        (older ? '<a href="#/post/' + esc(older.id) + '"><span class="mono">Previous</span><strong>' + esc(older.title) + '</strong></a>' : '') +
        '</div><div>' + (newer ? '<a href="#/post/' + esc(newer.id) + '"><span class="mono">Next</span><strong>' + esc(newer.title) + '</strong></a>' : '') + '</div></nav>';
      document.title = p.title + ' — Ahmed Gibran';
    }
    $('#home').hidden = true; box.hidden = false; window.scrollTo(0, 0);
  }
  function route() {
    var h = decodeURIComponent(location.hash), m = h.match(/^#\/post\/(.+)$/);
    if (m) return showArticle(m[1]);
    $('#articleView').hidden = true; $('#home').hidden = false;
    document.title = 'Ahmed Gibran — Notebook';
    var t = (h === '#writing' || h === '#about') ? $(h) : null;
    if (t) t.scrollIntoView(); else window.scrollTo(0, 0);
  }

  /* ---------- Editor ---------- */
  var cur = null, previewing = false, timer = null;
  var F = { title: $('#fTitle'), cat: $('#fCat'), date: $('#fDate'), status: $('#fStatus'), desc: $('#fDesc'), body: $('#fBody') };
  F.cat.innerHTML = CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  function curPost() { return state.posts.find(function (p) { return p.id === cur; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function status(msg) {
    var pubs = state.posts.filter(function (p) { return p.status !== 'draft'; }).length, dr = state.posts.length - pubs;
    var dirty = publicSnap(state) !== publicSnap(base);
    $('#edStatus').textContent = (msg ? msg + ' — ' : '') + pubs + ' published, ' + dr + ' draft' + (dr === 1 ? '' : 's') + '. ' +
      (dirty ? 'Local changes are NOT public yet: export posts.js and upload it.' : 'Matches the published posts.js.');
  }
  function renderEdList() {
    $('#edList').innerHTML = state.posts.slice().sort(byDate).map(function (p) {
      return '<li><button type="button" data-id="' + esc(p.id) + '" class="' + (p.id === cur ? 'on' : '') + '">' + esc(p.title || 'Untitled') +
        '<small>' + (p.status === 'draft' ? 'Draft' : 'Published') + ' · ' + fmt(p.date) + '</small></button></li>';
    }).join('');
  }
  function setPreview(on) {
    previewing = on;
    F.body.hidden = on; $('#edPreview').hidden = !on;
    $('#previewBtn').textContent = on ? 'Back to editing' : 'Preview';
    if (on) { readForm(); $('#edPreview').innerHTML = articleHTML(curPost(), true); }
  }
  function select(id) {
    var p = state.posts.find(function (x) { return x.id === id; }) || state.posts[0];
    $('#edForm').hidden = !p; $('#edEmpty').hidden = !!p;
    if (!p) { cur = null; return renderEdList(); }
    cur = p.id;
    F.title.value = p.title; F.cat.value = CATS.indexOf(p.category) > -1 ? p.category : CATS[0];
    F.date.value = p.date; F.status.value = p.status; F.desc.value = p.description; F.body.value = p.body;
    setPreview(false); renderEdList(); status('');
  }
  function readForm() {
    var p = curPost(); if (!p) return;
    p.title = F.title.value; p.category = F.cat.value; p.date = F.date.value;
    p.status = F.status.value; p.description = F.desc.value; p.body = F.body.value;
    if (p.id.indexOf('draft-') === 0 && p.status === 'published' && p.title.trim()) {
      p.id = slug(p.title, state.posts.filter(function (x) { return x !== p; }).map(function (x) { return x.id; }));
      cur = p.id;
    }
  }
  function save(msg) { readForm(); persist(); renderEdList(); status(msg || 'Saved locally'); }
  function autosave() { clearTimeout(timer); timer = setTimeout(function () { save('Saved locally'); }, 600); }

  function openEditor() {
    $('#editor').hidden = false; document.body.classList.add('lock');
    $('#focusInput').value = state.focus; select(cur); F.title.focus();
  }
  function closeEditor() {
    if (!$('#editor').hidden) { save('Saved locally'); }
    $('#editor').hidden = true; document.body.classList.remove('lock');
    renderHome(); route();
  }
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- Events ---------- */
  $('#filters').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cat = b.getAttribute('data-c'); renderFilters(); renderList();
  });
  $('#search').addEventListener('input', function (e) { q = e.target.value; renderList(); });
  $('#editBtn').addEventListener('click', openEditor);
  $('#localbarBtn').addEventListener('click', openEditor);
  $('#closeBtn').addEventListener('click', closeEditor);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#editor').hidden) closeEditor(); });
  window.addEventListener('hashchange', route);

  $('#edList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    save(''); select(b.getAttribute('data-id'));
  });
  $('#edForm').addEventListener('input', function () { if (!previewing) autosave(); });
  $('#focusInput').addEventListener('input', function (e) { state.focus = e.target.value; persist(); status('Saved locally'); });
  $('#saveBtn').addEventListener('click', function () { save('Saved locally'); });
  $('#previewBtn').addEventListener('click', function () { setPreview(!previewing); });
  $('#newBtn').addEventListener('click', function () {
    if (cur) save('');
    var p = { id: 'draft-' + Date.now().toString(36), title: '', category: CATS[0], date: today(), description: '', body: '', status: 'draft' };
    state.posts.unshift(p); persist(); select(p.id); F.title.focus();
  });
  $('#delBtn').addEventListener('click', function () {
    var p = curPost(); if (!p) return;
    if (!confirm('Delete "' + (p.title || 'Untitled') + '"? This only affects your local copy until you export posts.js.')) return;
    state.posts = state.posts.filter(function (x) { return x !== p; });
    cur = null; persist(); select(null); status('Post deleted');
  });
  $('#exportBtn').addEventListener('click', function () {
    save('');
    var out = { focus: state.focus, links: pub.links || {}, posts: state.posts.filter(function (p) { return p.status !== 'draft'; }).sort(byDate) };
    download('posts.js', '// Generated by the in-browser editor on ' + new Date().toISOString() + '\n// Replace posts.js in your project with this file, then upload the site.\nwindow.SITE = ' + JSON.stringify(out, null, 2) + ';\n', 'text/javascript');
    status('Exported ' + out.posts.length + ' published post' + (out.posts.length === 1 ? '' : 's') + ' (drafts are not included). Replace posts.js and upload');
  });
  $('#backupBtn').addEventListener('click', function () {
    save('');
    download('journal-backup-' + today() + '.json', JSON.stringify({ version: 1, focus: state.focus, posts: state.posts }, null, 2), 'application/json');
    status('Backup downloaded (includes drafts)');
  });
  $('#importFile').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || !Array.isArray(d.posts)) throw new Error('bad');
        if (!confirm('Replace your local posts with the ' + d.posts.length + ' post(s) in this backup?')) return;
        state = norm({ focus: d.focus, posts: d.posts }); persist(); cur = null;
        $('#focusInput').value = state.focus; select(null); status('Backup imported');
      } catch (err) { alert('That file is not a valid journal backup (expected JSON with a "posts" list).'); }
    };
    r.readAsText(f); e.target.value = '';
  });
  $('#resetBtn').addEventListener('click', function () {
    if (!confirm('Discard all local edits and drafts, and go back to the published posts.js?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    state = clone(base); cur = null; $('#focusInput').value = state.focus; select(null); status('Local changes discarded');
  });

  renderHome(); route();
})();
