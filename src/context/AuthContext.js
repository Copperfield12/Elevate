import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadUsers, saveUser } from '../storage';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null);
  const [users, setUsers] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => { loadUsers().then(u => { setUsers(u); setReady(true); }); }, []);

  async function login(email, password) {
    const key   = email.trim().toLowerCase();
    const found = users[key];
    if (found && found.password === password) { setUser({ name: found.name, email: key }); return { ok: true }; }
    if (!found) {
      const name = key.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      const u = { name, email: key, password };
      await saveUser(key, u);
      setUsers(p => ({ ...p, [key]: u }));
      setUser({ name, email: key });
      return { ok: true };
    }
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  async function register(name, email, password) {
    const key = email.trim().toLowerCase();
    const u   = { name: name.trim(), email: key, password };
    await saveUser(key, u);
    setUsers(p => ({ ...p, [key]: u }));
    setUser({ name: name.trim(), email: key });
    return { ok: true };
  }

  function logout() { setUser(null); }

  if (!ready) return null;

  return <Ctx.Provider value={{ user, login, register, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() { return useContext(Ctx); }
