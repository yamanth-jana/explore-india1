import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { guideRegistrationRequests as seedRequests } from '../data/guideRegistrations';

const GuideRequestsContext = createContext(null);

let counter = seedRequests.length;

export function GuideRequestsProvider({ children }) {
  const [requests, setRequests] = useState(seedRequests);

  const addRequest = useCallback((data) => {
    const id = `gr-${++counter}`;
    const newReq = {
      id,
      fullName: data.fullName || 'New Applicant',
      guideType: data.guideType || 'freelance',
      guideTypeLabel: data.guideTypeLabel || 'Freelance Professional Guide',
      organization: data.organization || '—',
      mobile: data.mobile || '—',
      email: data.email || '—',
      experience: data.experience ? `${data.experience} years` : '—',
      languages: data.languages || [],
      areasCovered: data.areasCovered || [],
      specialization: data.specialization || '—',
      dailyCharges: data.dailyCharges ? `₹${data.dailyCharges}` : '—',
      submittedDate: new Date().toISOString().slice(0, 10),
      status: 'pending',
      profilePhoto: data.profilePhoto || 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200',
      documents: data.documents || [],
      adminComments: '',
    };
    setRequests((prev) => [newReq, ...prev]);
    return newReq;
  }, []);

  const updateRequest = useCallback((id, updates) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  }, []);

  const value = useMemo(() => ({ requests, addRequest, updateRequest }), [requests, addRequest, updateRequest]);

  return <GuideRequestsContext.Provider value={value}>{children}</GuideRequestsContext.Provider>;
}

export function useGuideRequests() {
  const ctx = useContext(GuideRequestsContext);
  if (!ctx) throw new Error('useGuideRequests must be used within GuideRequestsProvider');
  return ctx;
}
