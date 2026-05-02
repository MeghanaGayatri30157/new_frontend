import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPut } from '../utils/api.js';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [companies, setCompanies] = useState([]);
  const [students, setStudents] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to CampusHire! 🎉",
      message: "Your account has been activated. Start exploring jobs and network with professionals.",
      type: 'welcome',
      timestamp: new Date(Date.now() - 24*60*60*1000),
      read: false
    },
    {
      id: 2,
      title: "New Job Matches Available",
      message: "We found 5 new jobs matching your skills. Check them out in the Jobs tab!",
      type: 'job',
      timestamp: new Date(),
      read: false
    },
    {
      id: 3,
      title: "Profile Review from Mentor",
      message: "Raj Kumar has reviewed your profile and left feedback.",
      type: 'message',
      timestamp: new Date(Date.now() - 2*60*60*1000),
      read: true
    }
  ]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchInitialData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchInitialData = async () => {
    try {
      setError(null);
      setLoading(true);
      
      // Fetch jobs
      const jobsData = await apiGet('/jobs');
      setJobs(Array.isArray(jobsData) ? jobsData : []);

      // Fetch student's applications only for student users
      if (user && user.id && user.role && user.role.toLowerCase() === 'student') {
        try {
          const appData = await apiGet(`/applications/student/${user.id}`);
          const apps = appData || [];
          setApplications(apps);
          const ids = new Set(apps.map(app => app.jobId).filter(Boolean));
          setAppliedJobIds(ids);
        } catch (err) {
          console.warn('Could not fetch applications:', err);
          setApplications([]);
          setAppliedJobIds(new Set());
        }
      }

    } catch (err) {
      console.error('Data fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addJob = async (job) => {
    try {
      const newJob = await apiPost('/jobs', job);
      setJobs(prev => [...prev, newJob]);
      return newJob;
    } catch (err) {
      console.error('Add job error:', err);
      throw err;
    }
  };

  const applyToJob = async (jobId, studentId) => {
    try {
      const applicationData = { jobId, studentId };
      const newApplication = await apiPost('/applications/apply', applicationData);
      setApplications(prev => [...prev, newApplication]);
      setAppliedJobIds(prev => {
        const newSet = new Set(prev);
        newSet.add(jobId);
        return newSet;
      });
      return newApplication;
    } catch (err) {
      console.error('Apply error:', err);
      throw err;
    }
  };

  const addApplication = async (applicationData) => {
    try {
      const jobId = applicationData.jobId || Date.now().toString(); // fallback
      const newApplication = await apiPost('/applications/apply', { ...applicationData, jobId });
      setApplications(prev => [...prev, newApplication]);
      setAppliedJobIds(prev => {
        const newSet = new Set(prev);
        newSet.add(jobId);
        return newSet;
      });
      return newApplication;
    } catch (err) {
      console.error('Add application error:', err);
      throw err;
    }
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      const updatedApp = await apiPut(`/applications/${applicationId}/status?status=${status}`, {});
      setApplications(prev => prev.map(app => app.id === applicationId ? updatedApp : app));
    } catch (err) {
      console.error('Update status error:', err);
      throw err;
    }
  };

  const addNotification = async (notification) => {
    setNotifications(prev => [...(Array.isArray(prev) ? prev : []), notification]);
    return notification;
  };

  const markNotificationAsRead = async (notifId) => {
    setNotifications(prev => prev.map(notif => notif.id === notifId ? { ...notif, read: true } : notif));
  };

  return (
    <DataContext.Provider
      value={{
        jobs,
        applications,
        appliedJobIds,
        companies,
        students,
        notifications,
        selectedNotification,
        setSelectedNotification,
        showCelebration,
        setShowCelebration,
        loading,
        error,
        addJob,
        applyToJob,
        addApplication,
        updateApplicationStatus,
        addNotification,
        markNotificationAsRead,
        refetch: fetchInitialData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
