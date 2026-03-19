import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loadTasks, saveTasks, getStreakStatus, doCheckin as storageCheckin,
  getTodayMood, saveMood, computeScore,
  loadCoachHistory, appendCoachMsg, clearCoachHistory, clearAllData,
} from '../storage';

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [tasks,        setTasks]   = useState([]);
  const [streak,       setStreak]  = useState({ current:0, best:0, checkedInToday:false });
  const [todayMood,    setMood]    = useState(null);
  const [growthScore,  setScore]   = useState({ score:0, breakdown:{} });
  const [coachHistory, setHistory] = useState([]);
  const [loaded,       setLoaded]  = useState(false);

  useEffect(() => {
    Promise.all([loadTasks(), getStreakStatus(), getTodayMood(), computeScore(), loadCoachHistory()])
      .then(([t, s, m, g, h]) => {
        setTasks(t); setStreak(s); setMood(m); setScore(g); setHistory(h);
        setLoaded(true);
      });
  }, []);

  const refreshScore = useCallback(async () => {
    const g = await computeScore(); setScore(g);
  }, []);

  async function toggleTask(id) {
    const next = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    setTasks(next); await saveTasks(next); await refreshScore();
  }
  async function addTask(text, category = 'general') {
    const t = { id: Date.now().toString(), text: text.trim(), done: false, category };
    const next = [...tasks, t]; setTasks(next); await saveTasks(next);
  }
  async function deleteTask(id) {
    const next = tasks.filter(t => t.id !== id); setTasks(next);
    await saveTasks(next); await refreshScore();
  }

  async function checkin() {
    const s = await storageCheckin(); setStreak(s); await refreshScore(); return s;
  }

  async function logMood(emoji, label, value) {
    const m = await saveMood(emoji, label, value); setMood(m);
    await refreshScore();
    if (!streak.checkedInToday) { const s = await storageCheckin(); setStreak(s); }
  }

  async function addCoachMessage(role, content) {
    const h = await appendCoachMsg(role, content); setHistory(h); return h;
  }
  async function resetCoach() { await clearCoachHistory(); setHistory([]); }

  async function clearAll() {
    await clearAllData();
    const [t, s, m, g] = await Promise.all([loadTasks(), getStreakStatus(), getTodayMood(), computeScore()]);
    setTasks(t); setStreak(s); setMood(m); setScore(g); setHistory([]);
  }

  return (
    <Ctx.Provider value={{
      loaded,
      tasks, toggleTask, addTask, deleteTask,
      streak, checkin,
      todayMood, logMood,
      growthScore, refreshScore,
      coachHistory, addCoachMessage, resetCoach,
      clearAll,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() { return useContext(Ctx); }
