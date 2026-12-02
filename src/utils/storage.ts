import {INITIAL_THINKBRIDGE_STATE} from '../data/demoData';
import type {ThinkBridgeState} from '../types/thinkbridge';

const STORAGE_KEY = 'thinkbridge_demo_state_v2';

export function loadThinkBridgeState(): ThinkBridgeState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(INITIAL_THINKBRIDGE_STATE);
    }
    const parsed = JSON.parse(raw) as Partial<ThinkBridgeState>;
    const chatSessions =
      Array.isArray(parsed.chatSessions) && parsed.chatSessions.length > 0
        ? parsed.chatSessions
        : INITIAL_THINKBRIDGE_STATE.chatSessions;

    const activeSessionId =
      typeof parsed.activeSessionId === 'string' &&
      chatSessions.some((c) => c.id === parsed.activeSessionId)
        ? parsed.activeSessionId
        : chatSessions[0].id;

    return {
      student: {
        ...INITIAL_THINKBRIDGE_STATE.student,
        ...(parsed.student || {}),
      },
      chatSessions,
      activeSessionId,
      journalEntries: Array.isArray(parsed.journalEntries)
        ? parsed.journalEntries
        : INITIAL_THINKBRIDGE_STATE.journalEntries,
      redeemedRewards: Array.isArray(parsed.redeemedRewards)
        ? parsed.redeemedRewards
        : INITIAL_THINKBRIDGE_STATE.redeemedRewards,
      teacherNotes:
        parsed.teacherNotes && typeof parsed.teacherNotes === 'object'
          ? parsed.teacherNotes
          : INITIAL_THINKBRIDGE_STATE.teacherNotes,
    };
  } catch {
    return structuredClone(INITIAL_THINKBRIDGE_STATE);
  }
}

export function saveThinkBridgeState(state: ThinkBridgeState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function resetThinkBridgeState(): ThinkBridgeState {
  const fresh = structuredClone(INITIAL_THINKBRIDGE_STATE);
  saveThinkBridgeState(fresh);
  return fresh;
}
