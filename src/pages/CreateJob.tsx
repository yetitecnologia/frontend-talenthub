import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import CreateJobForm from '@/components/admin/CreateJobForm';

export default function CreateJob() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

  if (user?.role !== 'admin' && user?.role !== 'recruiter') {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  return <CreateJobForm />;
}