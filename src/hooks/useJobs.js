import { useState, useEffect, useCallback } from 'react';
import { jobsAPI } from '../services/api';

export function useJobs(initialFilters = {}) {
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    category: '',
    type: '',
    experience: '',
    workMode: '',
    salaryRange: '',
    ...initialFilters,
  });

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await jobsAPI.getAll(filters);
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));
  const resetFilters = () => setFilters({ search: '', location: '', category: '', type: '', experience: '', workMode: '', salaryRange: '' });

  return { jobs, filters, updateFilter, resetFilters, total: jobs.length, loading, error };
}
