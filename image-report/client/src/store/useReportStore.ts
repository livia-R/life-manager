import { useState, useCallback } from 'react';
import { ReportData } from '../types';

// Simple global state using a custom hook pattern
let globalReport: ReportData | null = null;
let listeners: Set<() => void> = new Set();

function notify() {
  listeners.forEach(l => l());
}

export function setReport(report: ReportData | null) {
  globalReport = report;
  notify();
}

export function getReport() {
  return globalReport;
}

export function useReport() {
  const [report, setReportState] = useState<ReportData | null>(globalReport);

  const updateReport = useCallback((r: ReportData | null) => {
    setReport(r);
    setReportState(r);
  }, []);

  return { report, setReport: updateReport };
}
