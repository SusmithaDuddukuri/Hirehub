/**
 * HireHub Pro – SPA App (no page reload = no blink)
 */
(function () {
  'use strict';

  var titles = {
    dashboard: 'Dashboard',
    browse: 'Browse Jobs',
    myapps: 'My Applications',
    jobs: 'Manage Jobs',
    applications: 'Applications',
    candidates: 'Candidates',
    companies: 'Companies',
    reports: 'Reports',
    profile: 'Profile',
    settings: 'Settings'
  };

  function $(id) { return document.getElementById(id); }

  function showAuth() {
    $('app-auth').classList.remove('hidden');
    $('app-main').classList.add('hidden');
  }

  function showMain() {
    $('app-auth').classList.add('hidden');
    $('app-main').classList.remove('hidden');
    var u = HireAuth.getSession();
    if (u) {
      $('uname').textContent = u.name;
      $('roleTag').textContent = u.role === 'recruiter' ? 'Recruiter account' : 'Job seeker account';
      // nav visibility by role
      document.querySelectorAll('[data-role]').forEach(function (el) {
        var need = el.getAttribute('data-role');
        if (need === 'recruiter') el.style.display = u.role === 'recruiter' ? '' : 'none';
        if (need === 'seeker') el.style.display = u.role === 'seeker' ? '' : 'none';
        if (need === 'both') el.style.display = '';
      });
    }
    go(u && u.role === 'seeker' ? 'browse' : 'dashboard');
  }

  function go(name) {
    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('on'); });
    var el = $('view-' + name);
    if (!el) return;
    el.classList.add('on');
    document.querySelectorAll('#side a[data-view]').forEach(function (a) {
      a.className = a.getAttribute('data-view') === name ? 'on' : '';
    });
    $('pageTitle').textContent = titles[name] || name;
    var side = $('side');
    if (side) side.classList.remove('open');

    if (name === 'dashboard') renderDash();
    if (name === 'browse') renderBrowse();
    if (name === 'myapps') renderMyApps();
    if (name === 'jobs') renderJobs();
    if (name === 'applications') renderApps();
    if (name === 'candidates') renderCans();
    if (name === 'companies') renderComps();
    if (name === 'reports') renderReps();
    if (name === 'profile') renderProfile();
  }

  /* ---------- Dashboard (recruiter) ---------- */
  function renderDash() {
    var s = HireData.getStats();
    var apps = HireData.getApplications();
    var jobs = HireData.getJobs();
    $('stats').innerHTML =
      '<div class="stat"><b>' + s.openJobs + '</b><span>Open Jobs</span></div>' +
      '<div class="stat"><b>' + s.totalApplications + '</b><span>Applications</span></div>' +
      '<div class="stat"><b>' + s.candidates + '</b><span>Candidates</span></div>' +
      '<div class="stat"><b>' + s.users + '</b><span>Users</span></div>';
    $('ra').innerHTML = apps.slice(0, 6).map(function (a) {
      return '<tr><td>' + a.candidate + '</td><td>' + a.jobTitle + '</td><td>' + HireUI.badge(a.status) + '</td></tr>';
    }).join('') || '<tr><td colspan="3" class="empty">No applications</td></tr>';
    $('oj').innerHTML = jobs.filter(function (j) { return j.status === 'Open'; }).slice(0, 5).map(function (j) {
      return '<div style="padding:6px 0;border-bottom:1px solid var(--bd)"><b style="font-size:13px">' + j.title + '</b><div style="font-size:12px;color:var(--mu)">' + j.company + ' · ' + j.location + '</div></div>';
    }).join('') || '<span style="color:var(--mu)">None</span>';
    var sc = {};
    apps.forEach(function (a) { sc[a.status] = (sc[a.status] || 0) + 1; });
    HireUI.bars($('chart'), sc);
  }

  /* ---------- Browse jobs (seeker) ---------- */
  function renderBrowse() {
    var jobs = HireData.getJobs().filter(function (j) { return j.status === 'Open'; });
    var q = ($('browseQ').value || '').toLowerCase();
    var type = $('browseType').value;
    if (q) jobs = jobs.filter(function (j) {
      return (j.title + j.company + j.location + j.skills).toLowerCase().indexOf(q) !== -1;
    });
    if (type) jobs = jobs.filter(function (j) { return j.type === type; });
    var myApps = HireData.getMyApps();
    var session = HireAuth.getSession();
    $('browseList').innerHTML = jobs.map(function (j) {
      var already = myApps.some(function (a) { return a.jobId === j.id && a.userId === session.id; });
      return '<div class="job-card">' +
        '<h3>' + j.title + '</h3>' +
        '<div class="meta">' + j.company + ' · ' + j.location + ' · ' + j.type + ' · ' + j.experience + '</div>' +
        '<div class="meta">Salary: ' + j.salary + ' · Posted ' + HireUI.fmtDate(j.posted) + '</div>' +
        '<div class="skills">' + j.skills + '</div>' +
        (j.description ? '<p style="font-size:13px;margin-top:8px;color:var(--mu)">' + j.description + '</p>' : '') +
        '<div class="actions">' +
        (already
          ? '<button type="button" class="btn btn-sm" disabled>Applied</button>'
          : '<button type="button" class="btn btn-p btn-sm" data-apply="' + j.id + '">Apply Now</button>') +
        '</div></div>';
    }).join('') || '<div class="empty">No open jobs match your search</div>';
  }

  function applyToJob(jobId) {
    var session = HireAuth.getSession();
    if (!session) return;
    var jobs = HireData.getJobs();
    var job = jobs.find(function (j) { return j.id === jobId; });
    if (!job) return;
    var myApps = HireData.getMyApps();
    if (myApps.some(function (a) { return a.jobId === jobId && a.userId === session.id; })) {
      HireUI.toast('Already applied', 'err');
      return;
    }
    var app = {
      id: HireData.nextId('MY', myApps),
      userId: session.id,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      applied: new Date().toISOString().slice(0, 10),
      status: 'Applied'
    };
    myApps.push(app);
    HireData.saveMyApps(myApps);

    // also add to recruiter applications list
    var apps = HireData.getApplications();
    apps.unshift({
      id: HireData.nextId('APP', apps),
      candidate: session.name,
      email: session.email,
      userId: session.id,
      jobId: job.id,
      jobTitle: job.title,
      experience: '-',
      applied: app.applied,
      status: 'Applied',
      myAppId: app.id
    });
    HireData.saveApplications(apps);

    // bump applicant count
    var ji = jobs.findIndex(function (j) { return j.id === jobId; });
    if (ji >= 0) {
      jobs[ji].applicants = (jobs[ji].applicants || 0) + 1;
      HireData.saveJobs(jobs);
    }
    HireUI.toast('Application submitted');
    renderBrowse();
  }

  function renderMyApps() {
    var session = HireAuth.getSession();
    var list = HireData.getMyApps().filter(function (a) { return a.userId === session.id; });
    $('myAppsTb').innerHTML = list.map(function (a) {
      return '<tr><td><b>' + a.jobTitle + '</b></td><td>' + a.company + '</td><td>' + HireUI.fmtDate(a.applied) + '</td><td>' + HireUI.badge(a.status) + '</td></tr>';
    }).join('') || '<tr><td colspan="4" class="empty">You have not applied to any jobs yet</td></tr>';
  }

  /* ---------- Jobs CRUD (recruiter) ---------- */
  var jobsCache = [];
  function renderJobs() {
    jobsCache = HireData.getJobs();
    var f = $('jobF').value;
    var q = ($('jobQ').value || '').toLowerCase();
    var list = jobsCache.filter(function (j) {
      if (f && j.status !== f) return false;
      if (q && (j.title + j.company + j.location).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    $('jobTb').innerHTML = list.map(function (j) {
      return '<tr><td><b>' + j.title + '</b></td><td>' + j.company + '</td><td>' + j.location + '</td><td>' + j.type + '</td><td>' + (j.applicants || 0) + '</td><td>' + HireUI.badge(j.status) + '</td><td style="white-space:nowrap">' +
        '<button type="button" class="btn btn-sm" data-e="' + j.id + '">Edit</button> ' +
        '<button type="button" class="btn btn-sm" data-d="' + j.id + '">Del</button></td></tr>';
    }).join('') || '<tr><td colspan="7" class="empty">No jobs</td></tr>';
  }

  /* ---------- Applications (recruiter) ---------- */
  var appsCache = [];
  function renderApps() {
    appsCache = HireData.getApplications();
    var f = $('appF').value;
    var q = ($('appQ').value || '').toLowerCase();
    var list = appsCache.filter(function (a) {
      if (f && a.status !== f) return false;
      if (q && (a.candidate + a.jobTitle + a.email).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    $('appTb').innerHTML = list.map(function (a) {
      return '<tr><td><b>' + a.candidate + '</b><div style="font-size:11px;color:var(--mu)">' + a.email + '</div></td><td>' + a.jobTitle + '</td><td>' + HireUI.fmtDate(a.applied) + '</td><td>' + HireUI.badge(a.status) + '</td><td><button type="button" class="btn btn-sm" data-e="' + a.id + '">Status</button></td></tr>';
    }).join('') || '<tr><td colspan="5" class="empty">None</td></tr>';
  }

  /* ---------- Candidates ---------- */
  var cansCache = [];
  function renderCans() {
    cansCache = HireData.getCandidates();
    var q = ($('canQ').value || '').toLowerCase();
    var list = cansCache.filter(function (c) {
      if (q && (c.name + c.role + c.location + c.skills).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    $('canTb').innerHTML = list.map(function (c) {
      return '<tr><td><b>' + c.name + '</b></td><td>' + c.role + '</td><td>' + c.experience + '</td><td>' + c.location + '</td><td>' + HireUI.badge(c.status) + '</td><td style="white-space:nowrap">' +
        '<button type="button" class="btn btn-sm" data-e="' + c.id + '">Edit</button> ' +
        '<button type="button" class="btn btn-sm" data-d="' + c.id + '">Del</button></td></tr>';
    }).join('');
  }

  function renderComps() {
    $('compG').innerHTML = HireData.getCompanies().map(function (c) {
      return '<div class="card"><div class="card-b"><b style="font-size:15px">' + c.name + '</b> ' + HireUI.badge(c.status) +
        '<div style="font-size:13px;color:var(--mu);margin:4px 0">' + c.industry + ' · ' + c.location + '</div>' +
        '<div style="font-size:13px">Size: ' + c.size + ' · ' + c.jobs + ' jobs</div>' +
        '<div style="font-size:12px;color:var(--p);margin-top:4px">' + c.website + '</div></div></div>';
    }).join('');
  }

  function renderReps() {
    var apps = HireData.getApplications(), jobs = HireData.getJobs(), s = HireData.getStats();
    var sc = {}, tc = {};
    apps.forEach(function (a) { sc[a.status] = (sc[a.status] || 0) + 1; });
    jobs.forEach(function (j) { tc[j.type] = (tc[j.type] || 0) + 1; });
    HireUI.bars($('c1'), sc);
    HireUI.bars($('c2'), tc);
    $('metrics').innerHTML =
      '<div class="stat"><b>' + s.openJobs + '</b><span>Open Jobs</span></div>' +
      '<div class="stat"><b>' + s.totalApplications + '</b><span>Applications</span></div>' +
      '<div class="stat"><b>' + s.shortlisted + '</b><span>Pipeline</span></div>' +
      '<div class="stat"><b>' + s.offers + '</b><span>Offers</span></div>';
  }

  function renderProfile() {
    var u = HireAuth.getSession();
    if (!u) return;
    $('pfName').value = u.name || '';
    $('pfEmail').value = u.email || '';
    $('pfPhone').value = u.phone || '';
    $('pfUser').value = u.username || '';
    $('pfRole').value = u.role === 'recruiter' ? 'Recruiter' : 'Job Seeker';
  }

  /* ---------- Boot & events ---------- */
  function boot() {
    if (HireAuth.isLoggedIn()) showMain();
    else showAuth();

    // Auth tabs
    $('tabLogin').onclick = function () {
      $('tabLogin').className = 'on';
      $('tabReg').className = '';
      $('formLogin').classList.remove('hidden');
      $('formReg').classList.add('hidden');
    };
    $('tabReg').onclick = function () {
      $('tabReg').className = 'on';
      $('tabLogin').className = '';
      $('formReg').classList.remove('hidden');
      $('formLogin').classList.add('hidden');
    };

    $('formLogin').onsubmit = function (e) {
      e.preventDefault();
      var res = HireAuth.login($('loginUser').value.trim(), $('loginPass').value);
      if (res.ok) {
        HireUI.toast('Welcome, ' + res.user.name);
        showMain();
      } else HireUI.toast(res.msg, 'err');
    };

    $('formReg').onsubmit = function (e) {
      e.preventDefault();
      var res = HireAuth.register({
        name: $('regName').value,
        email: $('regEmail').value,
        username: $('regUser').value,
        password: $('regPass').value,
        phone: $('regPhone').value,
        role: $('regRole').value
      });
      if (res.ok) {
        HireUI.toast('Account created — welcome!');
        showMain();
      } else HireUI.toast(res.msg, 'err');
    };

    $('btnLogout').onclick = function () {
      HireAuth.logout();
      HireUI.toast('Logged out');
      showAuth();
    };
    $('btnTheme').onclick = HireUI.theme;
    $('btnMenu').onclick = function () { $('side').classList.toggle('open'); };

    document.querySelectorAll('#side a[data-view]').forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        go(a.getAttribute('data-view'));
      };
    });

    // Browse
    $('browseQ').oninput = renderBrowse;
    $('browseType').onchange = renderBrowse;
    $('browseList').onclick = function (e) {
      var b = e.target.closest('[data-apply]');
      if (b) applyToJob(b.getAttribute('data-apply'));
    };

    // Jobs
    $('btnAddJob').onclick = function () {
      $('jobMt').textContent = 'Post Job';
      $('jobForm').reset();
      $('jid').value = '';
      HireUI.openModal('jobModal');
    };
    $('jobMx').onclick = function () { HireUI.closeModal('jobModal'); };
    $('jobCancel').onclick = function () { HireUI.closeModal('jobModal'); };
    $('jobTb').onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.e) {
        var j = jobsCache.find(function (x) { return x.id === b.dataset.e; });
        if (!j) return;
        $('jobMt').textContent = 'Edit Job';
        $('jid').value = j.id;
        $('jt').value = j.title;
        $('jc').value = j.company;
        $('jl').value = j.location;
        $('jty').value = j.type;
        $('js').value = j.status;
        $('je').value = j.experience;
        $('jsa').value = j.salary;
        $('jsk').value = j.skills;
        $('jd').value = j.description || '';
        HireUI.openModal('jobModal');
      }
      if (b.dataset.d) {
        if (!confirm('Delete this job?')) return;
        jobsCache = jobsCache.filter(function (j) { return j.id !== b.dataset.d; });
        HireData.saveJobs(jobsCache);
        HireUI.toast('Deleted');
        renderJobs();
      }
    };
    $('jobForm').onsubmit = function (e) {
      e.preventDefault();
      var d = {
        title: $('jt').value.trim(),
        company: $('jc').value.trim(),
        location: $('jl').value.trim() || 'Remote',
        type: $('jty').value,
        status: $('js').value,
        experience: $('je').value.trim() || '-',
        salary: $('jsa').value.trim() || '-',
        skills: $('jsk').value.trim(),
        description: $('jd').value.trim(),
        posted: new Date().toISOString().slice(0, 10),
        applicants: 0
      };
      if ($('jid').value) {
        var i = jobsCache.findIndex(function (j) { return j.id === $('jid').value; });
        if (i >= 0) jobsCache[i] = Object.assign({}, jobsCache[i], d);
        HireUI.toast('Job updated');
      } else {
        d.id = HireData.nextId('JOB', jobsCache);
        jobsCache.push(d);
        HireUI.toast('Job posted');
      }
      HireData.saveJobs(jobsCache);
      HireUI.closeModal('jobModal');
      renderJobs();
    };
    $('jobF').onchange = renderJobs;
    $('jobQ').oninput = renderJobs;

    // Applications status
    $('appTb').onclick = function (e) {
      var b = e.target.closest('[data-e]');
      if (!b) return;
      var a = appsCache.find(function (x) { return x.id === b.dataset.e; });
      if (!a) return;
      $('aid').value = a.id;
      $('ainfo').innerHTML = '<b>' + a.candidate + '</b> — ' + a.jobTitle;
      $('as').value = a.status;
      HireUI.openModal('appModal');
    };
    $('appMx').onclick = function () { HireUI.closeModal('appModal'); };
    $('appCancel').onclick = function () { HireUI.closeModal('appModal'); };
    $('appForm').onsubmit = function (e) {
      e.preventDefault();
      var i = appsCache.findIndex(function (a) { return a.id === $('aid').value; });
      if (i >= 0) {
        var newStatus = $('as').value;
        appsCache[i].status = newStatus;
        HireData.saveApplications(appsCache);
        // Sync status to seeker My Applications
        var myApps = HireData.getMyApps();
        var app = appsCache[i];
        var changed = false;
        myApps.forEach(function (m) {
          var match = false;
          if (app.myAppId && m.id === app.myAppId) match = true;
          if (app.userId && m.userId === app.userId && m.jobId === app.jobId) match = true;
          if (app.email && m.userId) {
            /* also match via session email through users */
          }
          if (!match && app.email && m.jobId === app.jobId) {
            var users = HireData.getUsers();
            var u = users.find(function (x) { return x.id === m.userId; });
            if (u && u.email && u.email.toLowerCase() === String(app.email).toLowerCase()) match = true;
          }
          if (!match && app.candidate && m.jobTitle === app.jobTitle) {
            var users2 = HireData.getUsers();
            var u2 = users2.find(function (x) { return x.id === m.userId; });
            if (u2 && u2.name === app.candidate) match = true;
          }
          if (match) { m.status = newStatus; changed = true; }
        });
        if (changed) HireData.saveMyApps(myApps);
        HireUI.toast('Status updated');
      }
      HireUI.closeModal('appModal');
      renderApps();
    };
    $('appF').onchange = renderApps;
    $('appQ').oninput = renderApps;

    // Candidates
    $('btnAddCan').onclick = function () {
      $('canMt').textContent = 'Add Candidate';
      $('canForm').reset();
      $('cid').value = '';
      HireUI.openModal('canModal');
    };
    $('canMx').onclick = function () { HireUI.closeModal('canModal'); };
    $('canCancel').onclick = function () { HireUI.closeModal('canModal'); };
    $('canTb').onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.e) {
        var c = cansCache.find(function (x) { return x.id === b.dataset.e; });
        if (!c) return;
        $('canMt').textContent = 'Edit Candidate';
        $('cid').value = c.id;
        $('cn').value = c.name;
        $('ce').value = c.email || '';
        $('cp').value = c.phone || '';
        $('cr').value = c.role;
        $('cx').value = c.experience;
        $('cl').value = c.location;
        $('cs').value = c.status;
        $('ck').value = c.skills;
        HireUI.openModal('canModal');
      }
      if (b.dataset.d) {
        if (!confirm('Remove candidate?')) return;
        cansCache = cansCache.filter(function (c) { return c.id !== b.dataset.d; });
        HireData.saveCandidates(cansCache);
        HireUI.toast('Removed');
        renderCans();
      }
    };
    $('canForm').onsubmit = function (e) {
      e.preventDefault();
      var d = {
        name: $('cn').value.trim(),
        email: $('ce').value.trim(),
        phone: $('cp').value.trim(),
        role: $('cr').value.trim() || '-',
        experience: $('cx').value.trim() || '-',
        location: $('cl').value.trim() || '-',
        status: $('cs').value,
        skills: $('ck').value.trim()
      };
      if ($('cid').value) {
        var i = cansCache.findIndex(function (c) { return c.id === $('cid').value; });
        if (i >= 0) cansCache[i] = Object.assign({}, cansCache[i], d);
        HireUI.toast('Updated');
      } else {
        d.id = HireData.nextId('CAN', cansCache);
        cansCache.push(d);
        HireUI.toast('Added');
      }
      HireData.saveCandidates(cansCache);
      HireUI.closeModal('canModal');
      renderCans();
    };
    $('canQ').oninput = renderCans;

    // Profile
    $('profileForm').onsubmit = function (e) {
      e.preventDefault();
      var res = HireAuth.updateProfile({
        name: $('pfName').value,
        email: $('pfEmail').value,
        phone: $('pfPhone').value,
        password: $('pfPass').value
      });
      if (res.ok) {
        HireUI.toast('Profile saved');
        $('uname').textContent = res.user.name;
        $('pfPass').value = '';
      } else HireUI.toast(res.msg, 'err');
    };

    $('btnReset').onclick = function () {
      if (!confirm('Reset all data? Registered users will also be cleared.')) return;
      HireData.resetAll();
      HireAuth.logout();
      HireUI.toast('Data reset');
      showAuth();
    };

    document.querySelectorAll('.modal').forEach(function (m) {
      m.onclick = function (e) { if (e.target === m) m.className = 'modal'; };
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
