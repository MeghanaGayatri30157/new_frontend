const API_BASE = '/api';

// Demo/development mode flag - set to true to bypass backend
const DEV_MODE = true;

// Demo users stored in memory
const demoUsers = [
  { id: '1', name: 'Demo Student', email: 'student@demo.com', password: 'password', role: 'student', token: 'demo-student-token' },
  { id: '2', name: 'Demo Employer', email: 'employer@demo.com', password: 'password', role: 'employer', token: 'demo-employer-token' },
  { id: '3', name: 'Demo Officer', email: 'officer@demo.com', password: 'password', role: 'officer', token: 'demo-officer-token' },
  { id: '4', name: 'Demo Admin', email: 'admin@demo.com', password: 'password', role: 'admin', token: 'demo-admin-token' },
];

// Demo jobs data
const demoJobs = [
  { id: '1', title: 'React Developer', company: 'Google', companyName: 'Google', location: 'Bangalore', salary: '25 LPA', jobType: 'Full-time', skills: ['React', 'JavaScript', 'TypeScript'], description: 'Looking for a skilled React developer to join our frontend team.' },
  { id: '2', title: 'Full Stack Developer', company: 'Microsoft', companyName: 'Microsoft', location: 'Hyderabad', salary: '22 LPA', jobType: 'Full-time', skills: ['Node.js', 'React', 'MongoDB'], description: 'Full stack engineer to build scalable web applications.' },
  { id: '3', title: 'Data Scientist', company: 'Amazon', companyName: 'Amazon', location: 'Bangalore', salary: '28 LPA', jobType: 'Full-time', skills: ['Python', 'Machine Learning', 'TensorFlow'], description: 'Data scientist to develop ML models for recommendation systems.' },
  { id: '4', title: 'DevOps Engineer', company: 'Netflix', companyName: 'Netflix', location: 'Remote', salary: '30 LPA', jobType: 'Remote', skills: ['AWS', 'Docker', 'Kubernetes'], description: 'DevOps engineer to manage cloud infrastructure.' },
  { id: '5', title: 'Mobile Developer', company: 'Apple', companyName: 'Apple', location: 'Hyderabad', salary: '24 LPA', jobType: 'Full-time', skills: ['Swift', 'iOS', 'React Native'], description: 'iOS developer to build next-gen mobile applications.' },
  { id: '6', title: 'Backend Engineer', company: 'Meta', companyName: 'Meta', location: 'Bangalore', salary: '26 LPA', jobType: 'Full-time', skills: ['Python', 'Django', 'PostgreSQL'], description: 'Backend engineer to scale our social platforms.' },
];

// Demo applications data
let demoApplications = [];

export const apiRequest = async (endpoint, options = {}) => {
  // Handle demo mode for auth endpoints
  if (DEV_MODE) {
    return handleDemoRequest(endpoint, options);
  }

  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;

    try {
      const errorData = await response.json();
      console.error('🔴 Error JSON:', errorData);
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch (e) {}

    throw new Error(errorMessage);
  }

  return response.json();
};

// Simulate backend in demo mode
const handleDemoRequest = async (endpoint, options) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : {};

  // Auth endpoints
  if (endpoint === '/auth/login' && method === 'POST') {
    const user = demoUsers.find(u => u.email === body.email && u.password === body.password);
    if (user) {
      return { ...user, token: user.token };
    }
    throw new Error('Invalid email or password');
  }

  if (endpoint === '/auth/register' && method === 'POST') {
    const existingUser = demoUsers.find(u => u.email === body.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }
    const newUser = {
      id: String(demoUsers.length + 1),
      name: body.name,
      email: body.email,
      role: body.role,
      token: `demo-token-${Date.now()}`
    };
    demoUsers.push({ ...newUser, password: body.password });
    return newUser;
  }

  // Jobs endpoints
  if (endpoint === '/jobs' && method === 'GET') {
    return demoJobs;
  }

  if (endpoint === '/jobs' && method === 'POST') {
    const newJob = {
      id: String(demoJobs.length + 1),
      ...body,
      skills: body.skills || []
    };
    demoJobs.push(newJob);
    return newJob;
  }

  // Applications endpoints
  if (endpoint === '/applications/apply' && method === 'POST') {
    const newApp = {
      id: String(Date.now()),
      ...body,
      date: new Date().toLocaleDateString(),
      status: 'Applied'
    };
    demoApplications.push(newApp);
    return newApp;
  }

  if (endpoint.startsWith('/applications/student/') && method === 'GET') {
    const studentId = endpoint.split('/').pop();
    return demoApplications.filter(app => app.studentId === studentId);
  }

  if (endpoint.startsWith('/applications/') && endpoint.includes('/status') && method === 'PUT') {
    const appId = endpoint.split('/')[2];
    const urlParams = new URLSearchParams(endpoint.split('?')[1]);
    const status = urlParams.get('status');
    const app = demoApplications.find(a => a.id === appId);
    if (app) {
      app.status = status;
      return app;
    }
    throw new Error('Application not found');
  }

  // Default empty response
  return [];
};

export const apiGet = (endpoint) =>
  apiRequest(endpoint, { method: 'GET' });

export const apiPost = (endpoint, data) =>
  apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const apiPut = (endpoint, data) =>
  apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const apiDelete = (endpoint) =>
  apiRequest(endpoint, { method: 'DELETE' });
