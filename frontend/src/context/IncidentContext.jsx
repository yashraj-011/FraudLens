import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { incidentApi } from '../services/api';

const IncidentContext = createContext(null);

function getStorageKey(userId) {
  return userId ? `fraudlens_my_reports_${userId}` : 'fraudlens_my_reports_guest';
}

function loadReportsForUser(userId) {
  try {
    const saved = localStorage.getItem(getStorageKey(userId));
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function IncidentProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [submittedReport, setSubmittedReport] = useState(null);
  const [activeMatches, setActiveMatches] = useState(null);
  const [userReports, setUserReports] = useState(() => loadReportsForUser(userId));

  const [activeCategory, setActiveCategory] = useState('Investment Scam');
  const [profileName, setProfileName] = useState(() => localStorage.getItem('fraudlens_profile_name') || 'Arjun K.');

  // Reload isolated reports whenever the authenticated user changes
  useEffect(() => {
    setUserReports(loadReportsForUser(userId));
    setSubmittedReport(null);
    setActiveMatches(null);
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(userReports));
    } catch (e) {
      console.error(e);
    }
  }, [userReports, userId]);

  const addReport = (reportData, matchesData) => {
    setSubmittedReport(reportData);
    setActiveMatches(matchesData);

    const newRecord = {
      id: reportData.public_reference,
      date: 'Today',
      cat: reportData.fraud_category,
      status: 'Pattern analysis ready',
      matches: String(matchesData?.matches_count || matchesData?.matches?.length || 0),
      title: reportData.title,
      fullReport: reportData,
      fullMatches: matchesData,
    };

    setUserReports(prev => [newRecord, ...prev.filter(r => r.id !== newRecord.id)]);
  };

  const selectReport = async (reportRecord) => {
    if (reportRecord?.fullReport) {
      setSubmittedReport(reportRecord.fullReport);
      setActiveMatches(reportRecord.fullMatches || null);
    } else {
      // Fallback for older saved reports without fullReport cached: fetch from API
      setSubmittedReport({
        public_reference: reportRecord.id,
        fraud_category: reportRecord.cat,
        title: reportRecord.title || `${reportRecord.cat} (${reportRecord.id})`,
      });
      setActiveMatches(null);
    }

    try {
      const [incRes, matchRes] = await Promise.allSettled([
        incidentApi.getById(reportRecord.id),
        incidentApi.getMatches(reportRecord.id),
      ]);

      if (incRes.status === 'fulfilled' && incRes.value?.data?.success) {
        const fetchedIncident = incRes.value.data.data;
        setSubmittedReport((prev) => ({ ...prev, ...fetchedIncident }));
      }
      if (matchRes.status === 'fulfilled' && matchRes.value?.data?.success) {
        const m = matchRes.value.data.data;
        const nextMatches = {
          highest_similarity: m.highest_similarity ?? m.highest_score,
          matches: m.matches || [],
          matching_attributes: m.matching_attributes || [],
          differing_attributes: m.differing_attributes || [],
        };
        setActiveMatches(nextMatches);
        // Backfill cache in userReports so subsequent views are instant
        setUserReports((prev) =>
          prev.map((item) =>
            item.id === reportRecord.id
              ? {
                  ...item,
                  matches: String(nextMatches.matches.length),
                  fullMatches: nextMatches,
                }
              : item
          )
        );
      }
    } catch {
      // Keep cached fullReport / fullMatches if API lookup fails
    }
  };

  const updateProfileName = (name) => {
    setProfileName(name);
    localStorage.setItem('fraudlens_profile_name', name);
  };

  return (
    <IncidentContext.Provider
      value={{
        submittedReport,
        setSubmittedReport,
        activeMatches,
        setActiveMatches,
        userReports,
        addReport,
        selectReport,
        activeCategory,
        setActiveCategory,
        profileName,
        updateProfileName,
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
}

export function useIncidents() {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return context;
}

