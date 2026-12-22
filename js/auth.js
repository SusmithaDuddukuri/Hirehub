/**
 * HireHub Pro – Auth (login + register)
 */
const HireAuth = (function () {
  'use strict';
  var SESSION = 'hirehub_session';

  function getSession() {
    try {
      var r = localStorage.getItem(SESSION);
      return r ? JSON.parse(r) : null;
    } catch (e) { return null; }
  }

  function setSession(user) {
    var safe = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || ''
    };
    localStorage.setItem(SESSION, JSON.stringify(safe));
    return safe;
  }

  function clearSession() {
    localStorage.removeItem(SESSION);
  }

  function login(username, password) {
    var users = HireData.getUsers();
    var found = users.find(function (u) {
      return u.username.toLowerCase() === username.toLowerCase() && u.password === password;
    });
    if (!found) return { ok: false, msg: 'Invalid username or password' };
    return { ok: true, user: setSession(found) };
  }

  function register(data) {
    var users = HireData.getUsers();
    if (!data.username || !data.password || !data.name || !data.email) {
      return { ok: false, msg: 'Please fill all required fields' };
    }
    if (data.password.length < 6) {
      return { ok: false, msg: 'Password must be at least 6 characters' };
    }
    if (users.some(function (u) { return u.username.toLowerCase() === data.username.toLowerCase(); })) {
      return { ok: false, msg: 'Username already taken' };
    }
    if (users.some(function (u) { return u.email.toLowerCase() === data.email.toLowerCase(); })) {
      return { ok: false, msg: 'Email already registered' };
    }
    var role = data.role === 'recruiter' ? 'recruiter' : 'seeker';
    var user = {
      id: HireData.nextId('U', users),
      username: data.username.trim(),
      password: data.password,
      name: data.name.trim(),
      email: data.email.trim(),
      role: role,
      phone: (data.phone || '').trim(),
      created: new Date().toISOString().slice(0, 10)
    };
    users.push(user);
    HireData.saveUsers(users);
    return { ok: true, user: setSession(user) };
  }

  function updateProfile(updates) {
    var session = getSession();
    if (!session) return { ok: false, msg: 'Not logged in' };
    var users = HireData.getUsers();
    var i = users.findIndex(function (u) { return u.id === session.id; });
    if (i < 0) return { ok: false, msg: 'User not found' };
    if (updates.name) users[i].name = updates.name.trim();
    if (updates.email) users[i].email = updates.email.trim();
    if (updates.phone !== undefined) users[i].phone = updates.phone.trim();
    if (updates.password && updates.password.length >= 6) users[i].password = updates.password;
    HireData.saveUsers(users);
    return { ok: true, user: setSession(users[i]) };
  }

  return {
    getSession: getSession,
    isLoggedIn: function () { return !!getSession(); },
    login: login,
    register: register,
    logout: clearSession,
    updateProfile: updateProfile,
    isRecruiter: function () {
      var s = getSession();
      return s && s.role === 'recruiter';
    },
    isSeeker: function () {
      var s = getSession();
      return s && s.role === 'seeker';
    }
  };
})();
