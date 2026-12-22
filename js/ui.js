/**
 * HireHub Pro – UI helpers
 */
const HireUI = (function () {
  'use strict';
  var THEME = 'hirehub_theme';

  function toast(msg, type) {
    type = type || 'ok';
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    var t = document.createElement('div');
    t.className = 'toast ' + type;
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2400);
  }

  function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.className = 'modal on';
  }
  function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.className = 'modal';
  }

  function theme() {
    var dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem(THEME, dark ? 'dark' : 'light'); } catch (e) {}
    toast(dark ? 'Dark mode on' : 'Light mode on');
  }

  function badge(status) {
    var map = {
      Open: 'b-g', Active: 'b-g', Shortlisted: 'b-g', Offer: 'b-g', Verified: 'b-g',
      'Under Review': 'b-b', Interview: 'b-b', Applied: 'b-p',
      Closed: 'b-x', Rejected: 'b-r', Passive: 'b-x', Pending: 'b-a'
    };
    return '<span class="badge ' + (map[status] || 'b-x') + '">' + status + '</span>';
  }

  function fmtDate(d) {
    if (!d) return '-';
    try {
      return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) { return d; }
  }

  function bars(el, obj) {
    if (!el) return;
    var max = 1;
    Object.keys(obj).forEach(function (k) { if (obj[k] > max) max = obj[k]; });
    el.innerHTML = Object.keys(obj).map(function (k) {
      var h = Math.round((obj[k] / max) * 100);
      return '<div class="col"><i style="height:' + h + '%"></i><em>' + k + ' (' + obj[k] + ')</em></div>';
    }).join('') || '<div class="empty">No data</div>';
  }

  return {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    theme: theme,
    badge: badge,
    fmtDate: fmtDate,
    bars: bars
  };
})();
