/**
 * HireHub Pro – Data Layer
 */
const HireData = (function () {
  'use strict';

  const KEYS = {
    jobs: 'hirehub_jobs',
    applications: 'hirehub_applications',
    candidates: 'hirehub_candidates',
    companies: 'hirehub_companies',
    users: 'hirehub_users',
    myApps: 'hirehub_my_applications'
  };

  const DEFAULT_USERS = [
    { id: 'U1', username: 'admin', password: 'admin123', name: 'Admin Recruiter', email: 'admin@hirehub.com', role: 'recruiter', phone: '', created: '2026-01-01' },
    { id: 'U2', username: 'seeker', password: 'seeker123', name: 'Alex Candidate', email: 'alex@email.com', role: 'seeker', phone: '9876543210', created: '2026-01-15' }
  ];

  const DEFAULT_JOBS = [
    { id: 'JOB1', title: 'Senior Frontend Engineer', company: 'Nexlify Tech', location: 'Bengaluru', type: 'Full-time', experience: '4-6 years', salary: '₹25-35 LPA', skills: 'React, TypeScript, CSS', status: 'Open', posted: '2026-11-01', applicants: 18, description: 'Build modern web apps with React and TypeScript.' },
    { id: 'JOB2', title: 'Backend Developer', company: 'CloudPeak', location: 'Hyderabad', type: 'Full-time', experience: '3-5 years', salary: '₹18-28 LPA', skills: 'Node.js, PostgreSQL, AWS', status: 'Open', posted: '2026-11-05', applicants: 22, description: 'Design scalable APIs and microservices.' },
    { id: 'JOB3', title: 'Full Stack Intern', company: 'StartupHub', location: 'Remote', type: 'Internship', experience: '0-1 years', salary: '₹15-25k/mo', skills: 'JavaScript, HTML, CSS', status: 'Open', posted: '2026-11-10', applicants: 45, description: 'Learn full-stack development in a fast-paced startup.' },
    { id: 'JOB4', title: 'DevOps Engineer', company: 'InfraScale', location: 'Pune', type: 'Full-time', experience: '3-6 years', salary: '₹20-32 LPA', skills: 'Docker, K8s, CI/CD', status: 'Open', posted: '2026-11-12', applicants: 11, description: 'Own cloud infrastructure and deployment pipelines.' },
    { id: 'JOB5', title: 'UI/UX Designer', company: 'DesignFirst', location: 'Mumbai', type: 'Full-time', experience: '2-4 years', salary: '₹12-20 LPA', skills: 'Figma, Prototyping, Research', status: 'Open', posted: '2026-11-15', applicants: 30, description: 'Create delightful product experiences.' },
    { id: 'JOB6', title: 'Data Analyst', company: 'InsightCo', location: 'Delhi NCR', type: 'Full-time', experience: '2-4 years', salary: '₹10-18 LPA', skills: 'SQL, Python, Tableau', status: 'Open', posted: '2026-11-18', applicants: 27, description: 'Turn data into actionable business insights.' },
    { id: 'JOB7', title: 'QA Automation Engineer', company: 'QualityLab', location: 'Chennai', type: 'Contract', experience: '2-5 years', salary: '₹8-15 LPA', skills: 'Selenium, Cypress, API testing', status: 'Closed', posted: '2026-10-20', applicants: 14, description: 'Automate regression suites for web products.' },
    { id: 'JOB8', title: 'Product Manager', company: 'BuildRight', location: 'Bengaluru', type: 'Full-time', experience: '5-8 years', salary: '₹30-45 LPA', skills: 'Roadmaps, Agile, Analytics', status: 'Open', posted: '2026-11-20', applicants: 9, description: 'Own product strategy for B2B SaaS.' }
  ];

  const DEFAULT_APPLICATIONS = [
    { id: 'APP1', candidate: 'Priya Sharma', email: 'priya@email.com', jobId: 'JOB1', jobTitle: 'Senior Frontend Engineer', experience: '5 years', applied: '2026-11-20', status: 'Interview' },
    { id: 'APP2', candidate: 'Rahul Verma', email: 'rahul@email.com', jobId: 'JOB2', jobTitle: 'Backend Developer', experience: '4 years', applied: '2026-11-21', status: 'Under Review' },
    { id: 'APP3', candidate: 'Sneha Patel', email: 'sneha@email.com', jobId: 'JOB1', jobTitle: 'Senior Frontend Engineer', experience: '6 years', applied: '2026-11-22', status: 'Shortlisted' },
    { id: 'APP4', candidate: 'Amit Kumar', email: 'amit@email.com', jobId: 'JOB5', jobTitle: 'UI/UX Designer', experience: '3 years', applied: '2026-11-23', status: 'Applied' },
    { id: 'APP5', candidate: 'Neha Gupta', email: 'neha@email.com', jobId: 'JOB4', jobTitle: 'DevOps Engineer', experience: '4 years', applied: '2026-11-24', status: 'Offer' },
    { id: 'APP6', candidate: 'Vikram Singh', email: 'vikram@email.com', jobId: 'JOB6', jobTitle: 'Data Analyst', experience: '2 years', applied: '2026-11-25', status: 'Rejected' },
    { id: 'APP7', candidate: 'Ananya Reddy', email: 'ananya@email.com', jobId: 'JOB3', jobTitle: 'Full Stack Intern', experience: 'Fresher', applied: '2026-11-26', status: 'Shortlisted' },
    { id: 'APP8', candidate: 'Karthik Nair', email: 'karthik@email.com', jobId: 'JOB8', jobTitle: 'Product Manager', experience: '7 years', applied: '2026-11-27', status: 'Under Review' }
  ];

  const DEFAULT_CANDIDATES = [
    { id: 'CAN1', name: 'Priya Sharma', email: 'priya@email.com', phone: '9000000001', role: 'Frontend Engineer', experience: '5 years', location: 'Bengaluru', status: 'Active', skills: 'React, TypeScript, CSS' },
    { id: 'CAN2', name: 'Rahul Verma', email: 'rahul@email.com', phone: '9000000002', role: 'Backend Developer', experience: '4 years', location: 'Hyderabad', status: 'Active', skills: 'Node.js, AWS, SQL' },
    { id: 'CAN3', name: 'Sneha Patel', email: 'sneha@email.com', phone: '9000000003', role: 'Frontend Engineer', experience: '6 years', location: 'Pune', status: 'Active', skills: 'React, Vue, Design Systems' },
    { id: 'CAN4', name: 'Amit Kumar', email: 'amit@email.com', phone: '9000000004', role: 'UI/UX Designer', experience: '3 years', location: 'Mumbai', status: 'Passive', skills: 'Figma, Research' },
    { id: 'CAN5', name: 'Neha Gupta', email: 'neha@email.com', phone: '9000000005', role: 'DevOps Engineer', experience: '4 years', location: 'Pune', status: 'Active', skills: 'K8s, Terraform' },
    { id: 'CAN6', name: 'Vikram Singh', email: 'vikram@email.com', phone: '9000000006', role: 'Data Analyst', experience: '2 years', location: 'Delhi', status: 'Active', skills: 'SQL, Python' }
  ];

  const DEFAULT_COMPANIES = [
    { id: 'COM1', name: 'Nexlify Tech', industry: 'Software', location: 'Bengaluru', size: '200-500', jobs: 3, status: 'Verified', website: 'nexlify.example' },
    { id: 'COM2', name: 'CloudPeak', industry: 'Cloud', location: 'Hyderabad', size: '50-200', jobs: 2, status: 'Verified', website: 'cloudpeak.example' },
    { id: 'COM3', name: 'StartupHub', industry: 'Startup', location: 'Remote', size: '10-50', jobs: 1, status: 'Pending', website: 'startuphub.example' },
    { id: 'COM4', name: 'InfraScale', industry: 'DevOps', location: 'Pune', size: '50-200', jobs: 1, status: 'Verified', website: 'infrascale.example' },
    { id: 'COM5', name: 'DesignFirst', industry: 'Design', location: 'Mumbai', size: '20-50', jobs: 1, status: 'Verified', website: 'designfirst.example' },
    { id: 'COM6', name: 'InsightCo', industry: 'Analytics', location: 'Delhi NCR', size: '100-300', jobs: 1, status: 'Verified', website: 'insightco.example' }
  ];

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    localStorage.setItem(key, JSON.stringify(fallback));
    return JSON.parse(JSON.stringify(fallback));
  }

  function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function nextId(prefix, list) {
    var max = 0;
    list.forEach(function (item) {
      var n = parseInt(String(item.id).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return prefix + (max + 1);
  }

  return {
    getUsers: function () { return load(KEYS.users, DEFAULT_USERS); },
    saveUsers: function (d) { save(KEYS.users, d); },
    getJobs: function () { return load(KEYS.jobs, DEFAULT_JOBS); },
    saveJobs: function (d) { save(KEYS.jobs, d); },
    getApplications: function () { return load(KEYS.applications, DEFAULT_APPLICATIONS); },
    saveApplications: function (d) { save(KEYS.applications, d); },
    getCandidates: function () { return load(KEYS.candidates, DEFAULT_CANDIDATES); },
    saveCandidates: function (d) { save(KEYS.candidates, d); },
    getCompanies: function () { return load(KEYS.companies, DEFAULT_COMPANIES); },
    saveCompanies: function (d) { save(KEYS.companies, d); },
    getMyApps: function () { return load(KEYS.myApps, []); },
    saveMyApps: function (d) { save(KEYS.myApps, d); },
    nextId: nextId,
    getStats: function () {
      var jobs = this.getJobs();
      var apps = this.getApplications();
      return {
        totalJobs: jobs.length,
        openJobs: jobs.filter(function (j) { return j.status === 'Open'; }).length,
        totalApplications: apps.length,
        shortlisted: apps.filter(function (a) { return a.status === 'Shortlisted' || a.status === 'Interview' || a.status === 'Offer'; }).length,
        interviews: apps.filter(function (a) { return a.status === 'Interview'; }).length,
        offers: apps.filter(function (a) { return a.status === 'Offer'; }).length,
        candidates: this.getCandidates().length,
        companies: this.getCompanies().length,
        users: this.getUsers().length
      };
    },
    resetAll: function () {
      Object.keys(KEYS).forEach(function (k) { localStorage.removeItem(KEYS[k]); });
    }
  };
})();
