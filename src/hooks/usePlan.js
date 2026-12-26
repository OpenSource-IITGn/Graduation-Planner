import { useCallback, useRef, useState } from 'react';
import { freshPlan } from '../lib/actions.js';
import { cleanPlan } from '../lib/planFile.js';

const KEY = 'gradplan';
const UNDO_LIMIT = 60;

function load() {
  try {
    const plan = cleanPlan(JSON.parse(localStorage.getItem(KEY)));
    if (plan) return { plan, past: [], saved: 'Saved in this browser' };
  } catch { /* nothing usable stored */ }
  const y = new Date().getFullYear();
  return { plan: freshPlan('CS', Math.min(2026, Math.max(2022, y - 1))), past: [], saved: '' };
}
function store(plan) {
  try { localStorage.setItem(KEY, JSON.stringify(plan)); return 'Saved in this browser'; }
  catch { return 'Not saved: this browser blocks storage'; }
}

// The plan, its undo history and saving. `change` hands you a copy to edit
// (or return a whole new plan from `replace`), then stores the result.
export function usePlan() {
  const [state, setState] = useState(load);
  const latest = useRef(state);
  const commit = useCallback((plan, past) => {
    latest.current = { plan, past, saved: store(plan) };
    setState(latest.current);
  }, []);
  const replace = useCallback(plan => {
    const { plan: before, past } = latest.current;
    commit({ ...plan, touched: 1, t: Date.now() }, [...past, before].slice(-UNDO_LIMIT));
  }, [commit]);
  const change = useCallback(edit => {
    const draft = structuredClone(latest.current.plan), result = edit(draft);
    replace(draft);
    return result;
  }, [replace]);
  const undo = useCallback(() => {
    const { past } = latest.current;
    if (past.length) commit({ ...past.at(-1), t: Date.now() }, past.slice(0, -1));
  }, [commit]);
  return { plan: state.plan, saved: state.saved, canUndo: state.past.length > 0, change, replace, undo };
}
