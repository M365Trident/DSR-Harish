import * as React from 'react';
import { ISpfxFullScreenProps } from './ISpfxFullScreenProps';
/* eslint-disable @typescript-eslint/no-explicit-any */

let repoHeaderLogo: string | undefined;
try { repoHeaderLogo = require('../assets/logo-orange.png'); } catch {
try { repoHeaderLogo = require('../assets/header-logo.svg'); } catch { repoHeaderLogo = undefined; }
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const DAILY_STATUS_FLOW_URL =
'https://default059227afdbff4759b2c38e7e7945fc.db.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/ffab25cf3e924b3eb5090f2efcd4cbb8/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=Lu-UlIq4_Sr_GAtc9ihAMNtnH28zCVMv7Q6ejBqk7QU';

const GET_USERS_FLOW_URL =
'https://default059227afdbff4759b2c38e7e7945fc.db.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/REPLACE_WITH_YOUR_GETUSERFLOW_ID/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=REPLACE_WITH_YOUR_SIG';

const HR_EMAIL = 'm365dev@tridentsqa.com';
const DSR_LIST_NAME = 'Daily%20Status%20Report';

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface ITask { id: string; task: string; description: string; hours: string; }
interface IUser { key: string; text: string; initials: string; jobTitle?: string; department?: string; photoUrl?: string; }
interface IDSRRecord {
id: string; listItemId: string;
employeeName: string; employeeEmail: string;
reportDate: string; status: string;
manager: string; submittedTime: string;
body?: string; tasks?: ITask[];
toRecipients?: string; ccRecipients?: string;
warning?: string;
}
interface IAzureUser { key: string; text: string; initials: string; jobTitle?: string; department?: string; }
type ThemeMode = 'light' | 'dark';
type SendState = 'idle' | 'sending' | 'sent' | 'error';
type AppView = 'dsr' | 'dashboard';
type KpiFilter = 'all' | 'received' | 'pending' | 'warnings' | 'leave';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getInitials = (name: string): string => {
const t = (name || '').trim(); if (!t) return 'NA';
const p = t.split(/\s+/);
return p.length >= 2 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : t.slice(0, 2).toUpperCase();
};
const stripHtml = (html: string): string => (html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
const todayStr = (): string => { const n = new Date(); return new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().split('T')[0]; };
const escapeHtml = (v: string): string => (v || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const formatBytes = (b: number): string => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(1)+' MB';
const uid = (): string => Math.random().toString(36).slice(2,9);
const formatDate = (d: string): string => { if (!d) return '—'; try { return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); } catch { return d; } };
const formatTime = (d: string): string => { if (!d) return '—'; try { return new Date(d).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}); } catch { return d; } };
const currentMonthKey = (): string => { const n = new Date(); return `${n.getFullYear()}-${('0'+(n.getMonth()+1)).slice(-2)}`; };
const recordMonthKey = (d: string): string => d ? d.slice(0,7) : '';

const AVATAR_COLORS = ['#7C3AED','#2563EB','#059669','#DC2626','#D97706','#0891B2','#7C3AED','#DB2777'];
const avatarColor = (s: string): string => AVATAR_COLORS[(s||'').charCodeAt(0) % AVATAR_COLORS.length];

// ─── DSR THEME ────────────────────────────────────────────────────────────────
const getTheme = (mode: ThemeMode) => ({
bg: mode==='dark' ? '#060818' : '#F4F6FB',
surface: mode==='dark' ? '#0D1225' : '#FFFFFF',
surfaceAlt: mode==='dark' ? '#121830' : '#F8FAFC',
surfaceCard: mode==='dark' ? '#0F1830' : '#FFFFFF',
nav: mode==='dark' ? 'rgba(6,8,24,0.97)' : 'rgba(255,255,255,0.98)',
taskPanel: mode==='dark' ? '#0D1225' : '#F8FAFC',
border: mode==='dark' ? 'rgba(99,102,241,0.22)' : 'rgba(15,23,42,0.09)',
borderInput: mode==='dark' ? 'rgba(255,255,255,0.18)' : '#CBD5E1',
borderFocus: mode==='dark' ? '#6366F1' : '#4F46E5',
text: mode==='dark' ? '#F1F5FF' : '#0F172A',
textMuted: mode==='dark' ? 'rgba(241,245,255,0.65)' : '#475569',
textSub: mode==='dark' ? 'rgba(241,245,255,0.82)' : '#334155',
inputBg: mode==='dark' ? '#080C1C' : '#FFFFFF',
toolbarBg: mode==='dark' ? '#0F1428' : '#F1F5F9',
accent: mode==='dark' ? '#6366F1' : '#4F46E5',
accentHov: mode==='dark' ? '#4F46E5' : '#3730A3',
accentMuted: mode==='dark' ? 'rgba(99,102,241,0.18)' : 'rgba(79,70,229,0.08)',
accentBorder: mode==='dark' ? 'rgba(99,102,241,0.45)' : 'rgba(79,70,229,0.30)',
accentText: mode==='dark' ? '#A5B4FC' : '#4338CA',
danger: '#EF4444',
dangerMuted: mode==='dark' ? 'rgba(239,68,68,0.13)' : 'rgba(239,68,68,0.07)',
dangerBorder: mode==='dark' ? 'rgba(239,68,68,0.32)' : 'rgba(239,68,68,0.25)',
dangerText: mode==='dark' ? '#FCA5A5' : '#DC2626',
success: '#10B981',
successMuted: mode==='dark' ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.09)',
chipBg: mode==='dark' ? 'rgba(99,102,241,0.18)' : 'rgba(79,70,229,0.08)',
chipBorder: mode==='dark' ? 'rgba(99,102,241,0.42)' : 'rgba(79,70,229,0.22)',
chipText: mode==='dark' ? '#C7D2FE' : '#4338CA',
dropdownBg: mode==='dark' ? '#0D1225' : '#FFFFFF',
dropdownHov: mode==='dark' ? 'rgba(99,102,241,0.18)' : '#EEF2FF',
scrollThumb: mode==='dark' ? 'rgba(99,102,241,0.35)' : 'rgba(79,70,229,0.20)',
});

// ─── DASHBOARD THEME ──────────────────────────────────────────────────────────
const DB = {
bg:'#F0F2F8', surface:'#FFFFFF', surfaceAlt:'#F5F7FB',
navGrad:'linear-gradient(135deg,#312E81 0%,#4F46E5 50%,#7C3AED 100%)',
border:'#E2E5EF', borderLight:'#EEF0F8',
text:'#0F172A', textMuted:'#64748B', textSub:'#94A3B8',
primary:'#4F46E5', primaryHov:'#4338CA',
primaryMuted:'rgba(79,70,229,0.09)', primaryBorder:'rgba(79,70,229,0.28)',
violet:'#7C3AED', violetMuted:'rgba(124,58,237,0.09)',
success:'#10B981', successBg:'#D1FAE5', successText:'#065F46',
warning:'#F59E0B', warningBg:'#FEF3C7', warningText:'#92400E',
danger:'#EF4444', dangerBg:'#FEE2E2', dangerText:'#991B1B',
orange:'#F97316', orangeBg:'#FFEDD5', orangeText:'#9A3412',
darkRed:'#DC2626', darkRedBg:'#FEE2E2', darkRedText:'#7F1D1D',
leave:'#6366F1', leaveBg:'#EEF2FF', leaveText:'#3730A3',
shadow:'0 1px 4px rgba(15,23,42,0.07), 0 1px 2px rgba(15,23,42,0.05)',
shadowMd:'0 4px 20px rgba(15,23,42,0.10)',
shadowLg:'0 12px 40px rgba(15,23,42,0.14)',
radius:'14px', radiusSm:'9px', radiusXs:'6px',
};

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const getStatusStyle = (s: string) => {
const sl = (s||'').toLowerCase();
if (sl==='received') return { bg:DB.successBg, text:DB.successText, dot:DB.success, label:'Received' };
if (sl==='pending') return { bg:DB.warningBg, text:DB.warningText, dot:DB.warning, label:'Pending' };
if (sl==='on leave'||sl==='leave') return { bg:DB.leaveBg, text:DB.leaveText, dot:DB.leave, label:'On Leave' };
if (sl.includes('warning 1')) return { bg:'#FEE2E2', text:'#991B1B', dot:'#EF4444', label:'Warning 1' };
if (sl.includes('warning 2')) return { bg:'#FFEDD5', text:'#9A3412', dot:'#F97316', label:'Warning 2' };
if (sl.includes('warning 3')) return { bg:'#FEE2E2', text:'#7F1D1D', dot:'#DC2626', label:'Warning 3' };
return { bg:'#F1F5F9', text:'#475569', dot:'#94A3B8', label:s||'—' };
};

// ─── INJECT GLOBAL STYLES ─────────────────────────────────────────────────────
let stylesInjected = false;
const injectGlobalStyles = (): void => {
if (stylesInjected || typeof document==='undefined') return;
stylesInjected = true;
const el = document.createElement('style');
el.id = 'dsr-global-styles-v3';
el.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
@keyframes dsr-fadeIn { from{opacity:0} to{opacity:1} }
@keyframes dsr-fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
@keyframes dsr-slideR { from{opacity:0;transform:translateX(24px)} to{opacity:1;transform:translateX(0)} }
@keyframes dsr-spin { to{transform:rotate(360deg)} }
@keyframes dsr-scaleIn { from{opacity:0;transform:scale(0.88)} to{opacity:1;transform:scale(1)} }
@keyframes dsr-shimmer { 0%{background-position:-700px 0} 100%{background-position:700px 0} }
@keyframes db-slideP { from{opacity:0;transform:translateX(48px)} to{opacity:1;transform:translateX(0)} }
@keyframes kpi-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
@keyframes toast-in { from{opacity:0;transform:translateY(24px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
@keyframes toast-out { from{opacity:1;transform:translateY(0) scale(1)} to{opacity:0;transform:translateY(24px) scale(0.96)} }
.dsr-root { font-family:'Inter','Segoe UI',system-ui,sans-serif; }
.dsr-root *,*::before,*::after { box-sizing:border-box; }
.dsr-root ::-webkit-scrollbar { width:5px; height:5px; }
.dsr-root ::-webkit-scrollbar-track { background:transparent; }
.dsr-root ::-webkit-scrollbar-thumb { border-radius:4px; }
.dsr-root [contenteditable]:empty::before { content:attr(data-placeholder); pointer-events:none; opacity:0.4; }
.dsr-root [contenteditable] table { border-collapse:collapse; width:100%; margin:8px 0; }
.dsr-root [contenteditable] td,.dsr-root [contenteditable] th { border:1px solid currentColor; padding:6px 10px; min-width:80px; opacity:0.9; }
.dsr-root [contenteditable] th { font-weight:600; }
.dsr-root [contenteditable] a { color:#818cf8; }
.dsr-root [contenteditable]:focus { outline:none; }
.dsr-btn-ghost { transition:background 0.13s,color 0.13s,border-color 0.13s; }
.dsr-btn-ghost:hover { background:rgba(99,102,241,0.14) !important; color:#6366F1 !important; }
.dsr-task-del:hover { color:#ef4444 !important; }
.dsr-shimmer { background:linear-gradient(90deg,rgba(99,102,241,0.09) 25%,rgba(99,102,241,0.18) 50%,rgba(99,102,241,0.09) 75%); background-size:700px 100%; animation:dsr-shimmer 1.6s infinite; }
.db-shimmer { background:linear-gradient(90deg,#e2e8f0 25%,#f4f6fb 50%,#e2e8f0 75%); background-size:700px 100%; animation:dsr-shimmer 1.6s infinite; }
.dsr-picker-box:focus-within { border-color:var(--dsr-focus,#4F46E5) !important; box-shadow:0 0 0 3px var(--dsr-ring,rgba(79,70,229,0.15)) !important; }
.dsr-input:focus { border-color:var(--dsr-focus,#4F46E5) !important; box-shadow:0 0 0 3px var(--dsr-ring,rgba(79,70,229,0.15)) !important; }
.dsr-richbox:focus-within { border-color:var(--dsr-focus,#4F46E5) !important; box-shadow:0 0 0 3px var(--dsr-ring,rgba(79,70,229,0.15)) !important; }
.dsr-icon-btn { transition:all 0.13s; }
.dsr-icon-btn:hover { background:rgba(99,102,241,0.14) !important; border-color:rgba(99,102,241,0.45) !important; color:#6366F1 !important; }
.db-nav-btn { transition:all 0.15s; cursor:pointer; border:none; font-family:'Inter',sans-serif; }
.db-row { transition:background 0.12s; cursor:pointer; }
.db-row:hover { background:#EEF0F8 !important; }
.db-kpi { transition:transform 0.2s,box-shadow 0.2s; cursor:pointer; }
.db-kpi:hover { transform:translateY(-4px); box-shadow:0 16px 40px rgba(15,23,42,0.14) !important; }
.db-kpi.active-kpi { outline:3px solid #4F46E5; outline-offset:2px; }
.db-action-btn:hover { background:rgba(79,70,229,0.09) !important; color:#4F46E5 !important; }
.db-filter-select:focus { outline:none; border-color:#4F46E5 !important; box-shadow:0 0 0 3px rgba(79,70,229,0.14) !important; }
.db-search-input:focus { outline:none; }
.warn-btn:hover { opacity:0.85; }
.dsr-hover-row:hover { background:rgba(79,70,229,0.06) !important; }
.dsr-nav-item:hover { background:rgba(99,102,241,0.14) !important; color:#6366F1 !important; }
.db-badge-pill { display:inline-flex; align-items:center; gap:5px; border-radius:99px; padding:4px 11px; font-size:12px; font-weight:600; white-space:nowrap; }
`;
document.head.appendChild(el);
};

// ─── ICONS ───────────────────────────────────────────────────────────────────
const I = {
Bold: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>,
Italic: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>,
Underline: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" y1="20" x2="20" y2="20"/></svg>,
Strike: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="12" x2="20" y2="12"/><path d="M17.5 6.5C17.5 4.5 15.5 3 12 3S6.5 5 6.5 7.5c0 2 1.5 3.5 5.5 4.5"/><path d="M6.5 17.5C6.5 19.5 8.5 21 12 21s5.5-2 5.5-4.5"/></svg>,
Bullet: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>,
Ordered: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="10" y1="6" x2="20" y2="6"/><line x1="10" y1="12" x2="20" y2="12"/><line x1="10" y1="18" x2="20" y2="18"/><text x="2" y="8" fontSize="6" fill="currentColor" stroke="none" fontFamily="sans-serif">1.</text><text x="2" y="14" fontSize="6" fill="currentColor" stroke="none" fontFamily="sans-serif">2.</text><text x="2" y="20" fontSize="6" fill="currentColor" stroke="none" fontFamily="sans-serif">3.</text></svg>,
Indent: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="9" y1="18" x2="21" y2="18"/><polyline points="3,9 6,12 3,15"/></svg>,
Outdent: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="9" y1="18" x2="21" y2="18"/><polyline points="7,9 4,12 7,15"/></svg>,
Table: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>,
Link: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
Undo: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 10h10a6 6 0 0 1 0 12H7"/><polyline points="3,6 3,10 7,10"/></svg>,
Redo: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10H11a6 6 0 0 0 0 12h6"/><polyline points="21,6 21,10 17,10"/></svg>,
AlignL: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>,
AlignC: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>,
AlignR: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="21" y2="18"/></svg>,
Sig: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
Pencil: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/><path d="M15 5l4 4"/></svg>,
Attach: ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66L9.41 17.41a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>,
Send: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
Task: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="3"/></svg>,
Calendar: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
Report: ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/></svg>,
X: ()=><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
Sun: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
Moon: ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
Fullscreen: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>,
ExitFull: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="10" y1="14" x2="3" y2="21"/><line x1="21" y1="3" x2="14" y2="10"/></svg>,
Refresh: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.17"/></svg>,
Spinner: ({color,size=14}:{color:string;size?:number})=><span style={{display:'inline-block',width:size,height:size,border:`2px solid ${color}33`,borderTopColor:color,borderRadius:'50%',animation:'dsr-spin 0.75s linear infinite',flexShrink:0}}/>,
CheckCircle:()=><svg width="60" height="60" viewBox="0 0 60 60" fill="none"><circle cx="30" cy="30" r="28" stroke="#10b981" strokeWidth="2" fill="rgba(16,185,129,0.1)"/><path d="M18 31l8 8 16-18" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
Dashboard: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
DSRIcon: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
Eye: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
Search: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
Close: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
Check: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
Alert: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
Hourglass: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg>,
TrendUp: ()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
Bell: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
Slash: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>,
Mail: ()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
Users: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
ChevronR: ()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>,
};

// ─── TABLE PICKER ─────────────────────────────────────────────────────────────
const InlineTablePicker: React.FC<{onInsert:(r:number,c:number)=>void;onClose:()=>void;T:ReturnType<typeof getTheme>}> = ({onInsert,onClose,T}) => {
const [hover,setHover] = React.useState({r:0,c:0});
const R=8,C=10;
return (
<div onMouseLeave={()=>setHover({r:0,c:0})}
style={{position:'absolute',top:'100%',left:0,zIndex:9999,marginTop:6,background:T.dropdownBg,border:`1px solid ${T.border}`,borderRadius:10,boxShadow:'0 20px 50px rgba(0,0,0,0.3)',padding:'14px 14px 10px',minWidth:230}}>
<div style={{fontSize:12,fontWeight:600,color:T.textMuted,marginBottom:12,minHeight:16}}>{hover.r>0?`${hover.r} × ${hover.c} table`:'Insert table'}</div>
<div style={{display:'grid',gridTemplateColumns:`repeat(${C},20px)`}}>
{Array.from({length:R*C}).map((_,idx)=>{const r=Math.floor(idx/C)+1,c=(idx%C)+1;const active=r<=hover.r&&c<=hover.c;return(
<div key={idx} style={{width:20,height:20,border:`1px solid ${T.borderInput}`,background:active?T.accentMuted:'transparent',boxSizing:'border-box',cursor:'pointer',transition:'background 0.08s'}}
onMouseEnter={()=>setHover({r,c})} onMouseDown={e=>{e.preventDefault();onInsert(r,c);onClose();}}/>
);})}
</div>
</div>
);
};

// ─── RICH EDITOR ─────────────────────────────────────────────────────────────
interface IRichEditorProps {value:string;onChange:(v:string)=>void;hasError?:boolean;placeholder?:string;T:ReturnType<typeof getTheme>;minHeight?:number;toolbarEnd?:React.ReactNode;}

const RichEditor: React.FC<IRichEditorProps> = ({value,onChange,hasError,placeholder,T,minHeight=200,toolbarEnd}) => {
const editorRef=React.useRef<HTMLDivElement>(null);
const containerRef=React.useRef<HTMLDivElement>(null);
const tpRef=React.useRef<HTMLDivElement>(null);
const ctxRef=React.useRef<HTMLDivElement>(null);
const activeCellRef=React.useRef<HTMLElement|null>(null);
const selRef=React.useRef<Range|null>(null);
const initRef=React.useRef(false);
const [editorHeight,setEditorHeight]=React.useState(minHeight);
const [words,setWords]=React.useState(0);
const [chars,setChars]=React.useState(0);
const [showTP,setShowTP]=React.useState(false);
const [showLink,setShowLink]=React.useState(false);
const [linkUrl,setLinkUrl]=React.useState('');
const [linkText,setLinkText]=React.useState('');
const [ctxVisible,setCtxVisible]=React.useState(false);
const [ctxPos,setCtxPos]=React.useState({x:0,y:0});

const updateWC=():void=>{if(!editorRef.current)return;const t=editorRef.current.innerText||'';setWords(t.trim()?t.trim().split(/\s+/).length:0);setChars(t.replace(/\n/g,'').length);};
const startResize=(e:React.MouseEvent):void=>{if(!containerRef.current)return;const sy=e.clientY,sh=editorHeight;const mv=(me:MouseEvent):void=>{setEditorHeight(Math.max(minHeight,sh+(me.clientY-sy)));};const up=():void=>{document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);};document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);};

React.useEffect(()=>{if(!editorRef.current)return;if(!initRef.current){initRef.current=true;editorRef.current.innerHTML=value||'';updateWC();return;}if(editorRef.current.innerHTML!==value){editorRef.current.innerHTML=value||'';updateWC();}},[value]);
React.useEffect(()=>{const hide=(e:MouseEvent):void=>{if(tpRef.current&&!tpRef.current.contains(e.target as Node))setShowTP(false);};document.addEventListener('mousedown',hide);return()=>document.removeEventListener('mousedown',hide);},[]);
React.useEffect(()=>{const hide=():void=>setCtxVisible(false);document.addEventListener('click',hide);document.addEventListener('keydown',hide);return()=>{document.removeEventListener('click',hide);document.removeEventListener('keydown',hide);};},[]);

const saveS=():void=>{if(!editorRef.current)return;const s=window.getSelection();if(!s||s.rangeCount===0)return;const r=s.getRangeAt(0);let c=r.commonAncestorContainer;if(c.nodeType===3&&c.parentNode)c=c.parentNode;if(editorRef.current.contains(c))selRef.current=r.cloneRange();};
const restoreS=():void=>{if(!editorRef.current)return;editorRef.current.focus();const s=window.getSelection();if(!s||!selRef.current)return;try{s.removeAllRanges();s.addRange(selRef.current);}catch{selRef.current=null;}};
const caretAt=(el:HTMLElement):void=>{const s=window.getSelection();if(!s)return;const r=document.createRange();r.selectNodeContents(el);r.collapse(true);s.removeAllRanges();s.addRange(r);selRef.current=r.cloneRange();};
const emit=():void=>{if(!editorRef.current)return;saveS();onChange(editorRef.current.innerHTML);updateWC();};
const fmt=(cmd:string,val?:string):void=>{restoreS();document.execCommand(cmd,false,val||undefined);emit();};
const inTbl=():boolean=>{try{const s=window.getSelection();if(!s||s.rangeCount===0)return false;let n:Node|null=s.getRangeAt(0).commonAncestorContainer;if(n?.nodeType===3&&n.parentNode)n=n.parentNode;return !!(n&&(n as HTMLElement).closest?.('table'));}catch{return false;}};
const mkTd=(bg:string):HTMLTableCellElement=>{const td=document.createElement('td');td.contentEditable='true';td.style.cssText=`border:1px solid ${T.borderInput};padding:7px 12px;min-width:80px;color:${T.text};background:${bg}`;td.innerHTML='&nbsp;';return td;};
const appendRow=(table:HTMLTableElement):HTMLTableRowElement=>{const body=table.tBodies.length>0?table.tBodies[0]:table.createTBody();const cols=table.rows[0].cells.length;const row=document.createElement('tr');for(let i=0;i<cols;i++)row.appendChild(mkTd('transparent'));body.appendChild(row);return row;};
const insertTable=(rows:number,cols:number):void=>{if(inTbl())return;const id=uid();let html=`<table data-tid="${id}" style="border-collapse:collapse;width:100%;margin:10px 0;font-size:13px"><thead><tr>`;for(let c=0;c<cols;c++)html+=`<th style="border:1px solid ${T.accentBorder};padding:7px 12px;background:${T.accentMuted};color:${T.accentText};font-weight:600;text-align:left;min-width:80px" contenteditable="true">Column ${c+1}</th>`;html+='</tr></thead><tbody>';for(let r=0;r<rows-1;r++)html+='<tr>'+Array(cols).fill(`<td style="border:1px solid ${T.borderInput};padding:7px 12px;min-width:80px;color:${T.text}" contenteditable="true">&nbsp;</td>`).join('')+'</tr>';html+='</tbody></table><p><br></p>';restoreS();document.execCommand('insertHTML',false,html);if(editorRef.current){const t=editorRef.current.querySelector(`table[data-tid="${id}"]`) as HTMLTableElement|null;if(t){t.removeAttribute('data-tid');const fc=t.querySelector('th,td') as HTMLElement|null;if(fc)caretAt(fc);}}emit();};
const onKD=(e:React.KeyboardEvent<HTMLDivElement>):void=>{if(e.key!=='Tab')return;const cell=(e.target as HTMLElement).closest('td,th') as HTMLTableCellElement|null;if(!cell)return;const table=cell.closest('table') as HTMLTableElement|null;if(!table)return;const cells:HTMLTableCellElement[]=[];for(let ri=0;ri<table.rows.length;ri++)for(let ci=0;ci<table.rows[ri].cells.length;ci++)cells.push(table.rows[ri].cells[ri]);const ci=cells.indexOf(cell);if(ci===-1)return;e.preventDefault();if(e.shiftKey){if(ci>0)caretAt(cells[ci-1]);return;}if(ci<cells.length-1){caretAt(cells[ci+1]);return;}const nr=appendRow(table);if(nr.cells.length>0)caretAt(nr.cells[0]);emit();};
const onCtx=(e:React.MouseEvent):void=>{const cell=(e.target as HTMLElement).closest('td,th') as HTMLElement|null;if(cell){e.preventDefault();activeCellRef.current=cell;setCtxPos({x:e.clientX,y:e.clientY});setCtxVisible(true);}};
const tableAction=(action:string):void=>{setCtxVisible(false);const cell=activeCellRef.current;if(!cell)return;const row=cell.closest('tr') as HTMLTableRowElement;const table=cell.closest('table') as HTMLTableElement;const ci=(cell as HTMLTableCellElement).cellIndex;if(action==='addRowBelow'||action==='addRowAbove'){const cols=table.rows[0].cells.length;const nr=document.createElement('tr');for(let i=0;i<cols;i++)nr.appendChild(mkTd('transparent'));action==='addRowBelow'?row.after(nr):row.before(nr);}if(action==='addColRight'||action==='addColLeft'){for(let r=0;r<table.rows.length;r++){const isH=!!table.rows[r].closest('thead');const nc=document.createElement(isH?'th':'td');nc.contentEditable='true';nc.style.cssText=isH?`border:1px solid ${T.accentBorder};padding:7px 12px;background:${T.accentMuted};color:${T.accentText};font-weight:600;text-align:left;min-width:80px`:`border:1px solid ${T.borderInput};padding:7px 12px;min-width:80px;color:${T.text}`;nc.innerHTML=isH?'Column':'&nbsp;';const ref=table.rows[r].cells[ci];if(ref)action==='addColRight'?ref.after(nc):ref.before(nc);}}if(action==='deleteRow')table.rows.length>1?row.remove():table.remove();if(action==='deleteCol'){if(table.rows[0].cells.length>1)for(let r=0;r<table.rows.length;r++){if(table.rows[r].cells[ci])table.rows[r].cells[ci].remove();}else table.remove();}if(action==='deleteTable')table.remove();emit();};

const TBtn:React.FC<{title:string;cmd?:string;onClick:()=>void;active?:boolean;children:React.ReactNode}>=({title,cmd,onClick,active,children})=>{const isActive=active!==undefined?active:(cmd?document.queryCommandState(cmd):false);return(<button title={title} className="dsr-btn-ghost" onMouseDown={e=>{e.preventDefault();onClick();}} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:32,height:30,border:'none',borderRadius:6,cursor:'pointer',flexShrink:0,background:isActive?T.accentMuted:'transparent',color:isActive?T.accentText:T.textSub}}>{children}</button>);};
const Sep=():JSX.Element=><div style={{width:1,height:18,background:T.borderInput,margin:'0 3px',flexShrink:0}}/>;
const Sel=({children,width=80,onChange:onChg}:{children:React.ReactNode;width?:number;onChange:(v:string)=>void}):JSX.Element=>(<select onChange={e=>onChg(e.target.value)} style={{height:30,padding:'0 7px',background:T.inputBg,border:`1px solid ${T.borderInput}`,borderRadius:6,color:T.textSub,fontSize:13,cursor:'pointer',outline:'none',fontFamily:'Inter,Segoe UI,sans-serif',width}}>{children}</select>);

return (
<div ref={containerRef} className="dsr-richbox" style={{position:'relative',background:T.surface,border:`1.5px solid ${hasError?T.danger:T.borderInput}`,borderRadius:10,display:'flex',flexDirection:'column',transition:'border-color 0.15s, box-shadow 0.15s',boxShadow:hasError?`0 0 0 3px ${T.dangerMuted}`:'none',height:editorHeight}}>
<div style={{display:'flex',alignItems:'center',flexWrap:'wrap',gap:3,padding:'9px 12px',borderBottom:`1px solid ${T.border}`,background:T.toolbarBg,borderRadius:'10px 10px 0 0',flexShrink:0}}>
<Sel width={90} onChange={v=>fmt('fontName',v)}><option value="inherit">Inter</option><option value="Arial">Arial</option><option value="Calibri">Calibri</option><option value="Georgia">Georgia</option><option value="Courier New">Courier</option></Sel>
<Sel width={48} onChange={v=>fmt('fontSize',v)}><option value="2">10</option><option value="3">12</option><option value="4">14</option><option value="5">18</option><option value="6">24</option></Sel>
<Sel width={80} onChange={v=>fmt('formatBlock',v)}><option value="p">Normal</option><option value="h1">H1</option><option value="h2">H2</option><option value="h3">H3</option></Sel>
<Sep/>
<TBtn title="Bold" cmd="bold" onClick={()=>fmt('bold')}><I.Bold/></TBtn>
<TBtn title="Italic" cmd="italic" onClick={()=>fmt('italic')}><I.Italic/></TBtn>
<TBtn title="Underline" cmd="underline" onClick={()=>fmt('underline')}><I.Underline/></TBtn>
<TBtn title="Strikethrough" cmd="strikeThrough" onClick={()=>fmt('strikeThrough')}><I.Strike/></TBtn>
<Sep/>
<label title="Font colour" style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:28,height:26,borderRadius:5,cursor:'pointer',position:'relative',fontSize:12,fontWeight:700,color:T.textSub}}>
<span style={{borderBottom:'2.5px solid #ef4444',paddingBottom:1}}>A</span>
<input type="color" defaultValue="#000000" onInput={e=>fmt('foreColor',(e.target as HTMLInputElement).value)} style={{position:'absolute',opacity:0,inset:0,cursor:'pointer',width:'100%',height:'100%'}}/>
</label>
<label title="Highlight" style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:28,height:26,borderRadius:5,cursor:'pointer',position:'relative',fontSize:11,fontWeight:700,color:T.textSub}}>
<span style={{background:'#fbbf24',padding:'1px 2px',borderRadius:2,color:'#000'}}>ab</span>
<input type="color" defaultValue="#fbbf24" onInput={e=>fmt('hiliteColor',(e.target as HTMLInputElement).value)} style={{position:'absolute',opacity:0,inset:0,cursor:'pointer',width:'100%',height:'100%'}}/>
</label>
<Sep/>
<TBtn title="Align left" onClick={()=>fmt('justifyLeft')}><I.AlignL/></TBtn>
<TBtn title="Center" onClick={()=>fmt('justifyCenter')}><I.AlignC/></TBtn>
<TBtn title="Align right" onClick={()=>fmt('justifyRight')}><I.AlignR/></TBtn>
<Sep/>
<TBtn title="Bullet list" onClick={()=>fmt('insertUnorderedList')}><I.Bullet/></TBtn>
<TBtn title="Numbered list" onClick={()=>fmt('insertOrderedList')}><I.Ordered/></TBtn>
<TBtn title="Indent" onClick={()=>fmt('indent')}><I.Indent/></TBtn>
<TBtn title="Outdent" onClick={()=>fmt('outdent')}><I.Outdent/></TBtn>
<Sep/>
{!inTbl()&&(<div style={{position:'relative'}} ref={tpRef}><button title="Insert table" className="dsr-btn-ghost" style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:32,height:30,border:'none',borderRadius:6,cursor:'pointer',background:showTP?T.accentMuted:'transparent',color:showTP?T.accentText:T.textSub}} onMouseDown={e=>{e.preventDefault();if(!showTP)saveS();setShowTP(v=>!v);}}><I.Table/></button>{showTP&&<InlineTablePicker T={T} onInsert={(r,c)=>{insertTable(r,c);setShowTP(false);}} onClose={()=>setShowTP(false)}/>}</div>)}
<TBtn title="Insert link" onClick={()=>{saveS();const s=window.getSelection();setLinkText(s?.toString()||'');setLinkUrl('');setShowLink(true);}}><I.Link/></TBtn>
<Sep/>
<TBtn title="Undo" onClick={()=>fmt('undo')}><I.Undo/></TBtn>
<TBtn title="Redo" onClick={()=>fmt('redo')}><I.Redo/></TBtn>
{toolbarEnd&&(<><div style={{flex:1,minWidth:8}}/>{toolbarEnd}</>)}
</div>

{showLink&&(<div role="dialog" style={{position:'fixed',inset:0,zIndex:10000,background:'rgba(0,0,0,0.6)',backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:420,background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:24,boxShadow:'0 24px 64px rgba(0,0,0,0.4)'}}><div style={{fontSize:15,fontWeight:700,color:T.text,marginBottom:16,display:'flex',alignItems:'center',gap:8}}><I.Link/> Insert Link</div>{[{label:'Display text',val:linkText,set:setLinkText,ph:'Link text',auto:true},{label:'URL',val:linkUrl,set:setLinkUrl,ph:'https://'}].map((f,fi)=>(<div key={fi} style={{marginBottom:12}}><div style={{fontSize:11,fontWeight:600,color:T.textMuted,marginBottom:5,textTransform:'uppercase',letterSpacing:'0.06em'}}>{f.label}</div><input autoFocus={f.auto} value={f.val} onChange={e=>f.set(e.target.value)} placeholder={f.ph} className="dsr-input" style={{width:'100%',padding:'9px 12px',fontSize:13,borderRadius:8,border:`1.5px solid ${T.borderInput}`,background:T.inputBg,color:T.text,outline:'none',fontFamily:'Inter,sans-serif'}}/></div>))}<div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16}}><button onClick={()=>setShowLink(false)} style={{padding:'8px 14px',borderRadius:8,background:T.surfaceAlt,border:`1px solid ${T.border}`,color:T.textSub,cursor:'pointer',fontSize:13,fontFamily:'Inter,sans-serif'}}>Cancel</button><button disabled={!linkUrl.trim()} onClick={()=>{restoreS();const url=linkUrl.trim();if(!url){setShowLink(false);return;}const sel=selRef.current?.toString()||'';if(sel.trim())fmt('createLink',url);else if(linkText.trim())fmt('insertHTML',`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkText.trim())}</a>`);setShowLink(false);}} style={{padding:'8px 16px',borderRadius:8,background:linkUrl.trim()?T.accent:T.accentMuted,color:'#fff',border:'none',cursor:linkUrl.trim()?'pointer':'not-allowed',opacity:linkUrl.trim()?1:0.5,fontSize:13,fontWeight:600,fontFamily:'Inter,sans-serif'}}>Insert</button></div></div></div>)}

<div ref={editorRef} contentEditable suppressContentEditableWarning spellCheck
data-placeholder={placeholder||'Write your status update here…'}
onInput={emit} onKeyUp={emit} onMouseUp={emit} onKeyDown={onKD} onFocus={saveS} onContextMenu={onCtx}
style={{flex:1,padding:'18px 20px',outline:'none',fontSize:15,fontFamily:'Inter, Segoe UI, sans-serif',lineHeight:1.75,color:T.text,overflowY:'auto',background:'transparent'}}/>
<div style={{display:'flex',justifyContent:'space-between',padding:'6px 14px',borderTop:`1px solid ${T.border}`,fontSize:11,color:T.textMuted,borderRadius:'0 0 10px 10px',background:T.toolbarBg,flexShrink:0}}>
<span aria-live="polite">{words} words · {chars} chars</span><span>Drag corner to resize</span>
</div>
<div onMouseDown={startResize} style={{position:'absolute',bottom:0,right:0,width:22,height:22,cursor:'nwse-resize',background:`linear-gradient(135deg,transparent 50%,${T.accentMuted} 50%)`,borderRadius:'0 0 10px 0'}}/>
{ctxVisible&&(<div ref={ctxRef} onClick={e=>e.stopPropagation()} style={{position:'fixed',left:ctxPos.x,top:ctxPos.y,zIndex:9999,background:T.dropdownBg,border:`1px solid ${T.border}`,borderRadius:10,boxShadow:'0 20px 50px rgba(0,0,0,0.4)',padding:4,minWidth:185,fontFamily:'Inter,sans-serif',fontSize:13}}>{[['+ Row above','addRowAbove'],['+ Row below','addRowBelow'],['+ Col left','addColLeft'],['+ Col right','addColRight']].map(([l,a])=>(<button key={a} onMouseDown={()=>tableAction(a)} className="dsr-hover-row" style={{display:'block',width:'100%',padding:'7px 14px',border:'none',background:'transparent',textAlign:'left',cursor:'pointer',color:T.text,fontSize:13,fontFamily:'Inter,sans-serif',borderRadius:6}}>{l}</button>))}<div style={{height:1,background:T.border,margin:'4px 0'}}/>{[['Delete row','deleteRow'],['Delete col','deleteCol'],['Delete table','deleteTable']].map(([l,a])=>(<button key={a} onMouseDown={()=>tableAction(a)} style={{display:'block',width:'100%',padding:'7px 14px',border:'none',background:'transparent',textAlign:'left',cursor:'pointer',color:T.dangerText,fontSize:13,fontFamily:'Inter,sans-serif',borderRadius:6}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background=T.dangerMuted;}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>{l}</button>))}</div>)}
</div>
);
};

// ─── PEOPLE PICKER ────────────────────────────────────────────────────────────
const PeoplePicker: React.FC<{label:string;required?:boolean;allUsers:IUser[];selected:IUser[];onChange:(u:IUser[])=>void;placeholder?:string;hasError?:boolean;errorMsg?:string;loadingUsers?:boolean;lockedKeys?:string[];T:ReturnType<typeof getTheme>}> = ({label,required,allUsers,selected,onChange,placeholder,hasError,errorMsg,loadingUsers,lockedKeys,T}) => {
const [q,setQ]=React.useState('');const [open,setOpen]=React.useState(false);const [ai,setAi]=React.useState(0);
const inputRef=React.useRef<HTMLInputElement>(null);const dropRef=React.useRef<HTMLDivElement>(null);
const filtered=React.useMemo(()=>{if(!q.trim())return[];const ql=q.toLowerCase();return allUsers.filter(u=>!selected.some(s=>s.key===u.key)&&(u.text.toLowerCase().includes(ql)||u.key.toLowerCase().includes(ql)||(u.jobTitle||'').toLowerCase().includes(ql))).slice(0,8);},[q,allUsers,selected]);
React.useEffect(()=>{setOpen(filtered.length>0);setAi(0);},[filtered]);
React.useEffect(()=>{const h=(e:MouseEvent):void=>{if(dropRef.current&&!dropRef.current.contains(e.target as Node)&&inputRef.current&&!inputRef.current.contains(e.target as Node))setOpen(false);};document.addEventListener('mousedown',h);return()=>document.removeEventListener('mousedown',h);},[]);
const add=(u:IUser):void=>{onChange([...selected,u]);setQ('');setOpen(false);inputRef.current?.focus();};
const remove=(key:string):void=>{if(lockedKeys?.some(k=>k.toLowerCase()===key.toLowerCase()))return;onChange(selected.filter(u=>u.key!==key));};
const onKey=(e:React.KeyboardEvent<HTMLInputElement>):void=>{if(e.key==='ArrowDown'){setAi(i=>Math.min(i+1,filtered.length-1));e.preventDefault();}else if(e.key==='ArrowUp'){setAi(i=>Math.max(i-1,0));e.preventDefault();}else if(e.key==='Enter'&&filtered[ai]){add(filtered[ai]);e.preventDefault();}else if(e.key==='Escape')setOpen(false);else if(e.key==='Backspace'&&!q&&selected.length>0){const last=selected[selected.length-1];if(last&&lockedKeys?.some(k=>k.toLowerCase()===last.key.toLowerCase()))return;remove(last.key);}};
return (
<div style={{display:'flex',flexDirection:'column',gap:7}}>
<span style={{fontSize:13,fontWeight:700,color:T.text,display:'flex',alignItems:'center',gap:4}}>{label}{required&&<span style={{color:T.danger}}>*</span>}</span>
<div className="dsr-picker-box" style={{position:'relative',minHeight:50,background:T.inputBg,border:`1.5px solid ${hasError?T.danger:T.borderInput}`,borderRadius:9,padding:'8px 12px',display:'flex',flexWrap:'wrap',gap:6,cursor:'text',transition:'border-color 0.15s, box-shadow 0.15s',boxShadow:hasError?`0 0 0 3px ${T.dangerMuted}`:'none'}} onClick={()=>inputRef.current?.focus()}>
{selected.map(u=>{const locked=lockedKeys?.some(k=>k.toLowerCase()===u.key.toLowerCase());return(<span key={u.key} style={{display:'inline-flex',alignItems:'center',gap:5,background:T.chipBg,border:`1px solid ${T.chipBorder}`,borderRadius:20,padding:'3px 9px 3px 4px',fontSize:13,fontWeight:500,color:T.chipText,maxWidth:220}}><span style={{width:22,height:22,borderRadius:'50%',background:locked?T.textMuted:avatarColor(u.key),display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,color:'#fff',flexShrink:0}}>{u.photoUrl?<img src={u.photoUrl} alt={u.text} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}}/>:getInitials(u.text)}</span><span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:140}}>{u.text}</span><button style={{background:'none',border:'none',cursor:locked?'not-allowed':'pointer',color:locked?T.textMuted:T.accentText,padding:0,display:'inline-flex',alignItems:'center',opacity:locked?0.4:1}} onClick={()=>!locked&&remove(u.key)} tabIndex={-1}><I.X/></button></span>);})}
<input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={onKey} placeholder={selected.length===0?(placeholder||'Search people…'):''} style={{flex:1,minWidth:100,border:'none',outline:'none',background:'transparent',color:T.text,fontSize:14,padding:'3px 4px',fontFamily:'Inter,sans-serif'}}/>
{(open||loadingUsers)&&(<div ref={dropRef} style={{position:'absolute',top:'calc(100% + 6px)',left:0,right:0,background:T.dropdownBg,border:`1px solid ${T.border}`,borderRadius:10,boxShadow:'0 20px 50px rgba(0,0,0,0.28)',zIndex:200,maxHeight:240,overflowY:'auto'}}>{loadingUsers?[1,2,3].map(i=>(<div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px'}}><div className="dsr-shimmer" style={{width:28,height:28,borderRadius:'50%',flexShrink:0}}/><div style={{flex:1,display:'flex',flexDirection:'column',gap:5}}><div className="dsr-shimmer" style={{height:9,borderRadius:4,width:'70%'}}/><div className="dsr-shimmer" style={{height:9,borderRadius:4,width:'45%'}}/></div></div>)):filtered.length===0?<div style={{padding:14,fontSize:14,color:T.textMuted,textAlign:'center'}}>No results found</div>:filtered.map((u,i)=>(<div key={u.key} className="dsr-hover-row" style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',cursor:'pointer',background:i===ai?T.dropdownHov:'transparent',transition:'background 0.1s'}} onMouseDown={()=>add(u)} onMouseEnter={()=>setAi(i)}><span style={{width:32,height:32,borderRadius:'50%',background:avatarColor(u.key),display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'#fff',flexShrink:0}}>{u.photoUrl?<img src={u.photoUrl} alt={u.text} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}}/>:getInitials(u.text)}</span><span style={{display:'flex',flexDirection:'column',minWidth:0}}><span style={{fontSize:14,fontWeight:500,color:T.text}}>{u.text}</span><span style={{fontSize:12,color:T.textMuted}}>{u.key}{u.jobTitle&&<span style={{color:T.accentText}}> · {u.jobTitle}</span>}</span></span></div>))}</div>)}
</div>
{hasError&&errorMsg&&<span style={{fontSize:12,color:T.dangerText,display:'flex',alignItems:'center',gap:5,fontWeight:600}}>⚠ {errorMsg}</span>}
</div>
);
};

// ─── TASK PANEL ───────────────────────────────────────────────────────────────
const TaskPanelContent: React.FC<{tasks:ITask[];onAdd:(t:ITask)=>void;onDelete:(id:string)=>void;T:ReturnType<typeof getTheme>}> = ({tasks,onAdd,onDelete,T}) => {
const [cur,setCur]=React.useState({task:'',description:'',hours:''});const [err,setErr]=React.useState('');
const total=tasks.reduce((s,t)=>s+parseFloat(t.hours||'0'),0);
const add=():void=>{if(!cur.task.trim()){setErr('Task name is required');return;}const h=parseFloat(cur.hours);if(!cur.hours.trim()||isNaN(h)||h<=0){setErr('Valid hours required');return;}onAdd({id:uid(),task:cur.task.trim(),description:cur.description.trim(),hours:cur.hours.trim()});setCur({task:'',description:'',hours:''});setErr('');};
const onKD=(e:React.KeyboardEvent):void=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();add();}};
return (
<>
<div style={{background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:10,padding:14,display:'flex',flexDirection:'column',gap:9}}>
{[{label:'Task Name *',key:'task',ph:'e.g. Code review',type:'text'},{label:'Description',key:'description',ph:'Optional',type:'text'},{label:'Hours *',key:'hours',ph:'e.g. 2.5',type:'number'}].map(f=>(<div key={f.key}><div style={{fontSize:10,fontWeight:700,color:T.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:4}}>{f.label}</div><input type={f.type} value={(cur as any)[f.key]} onChange={e=>setCur({...cur,[f.key]:e.target.value})} onKeyDown={onKD} placeholder={f.ph} className="dsr-input" style={{width:'100%',background:T.surfaceAlt,border:`1.5px solid ${T.borderInput}`,borderRadius:7,padding:'8px 10px',fontSize:13,color:T.text,outline:'none',fontFamily:'Inter,sans-serif',transition:'border-color 0.15s'}}/></div>))}
{err&&<span style={{fontSize:11.5,color:T.dangerText}}>⚠ {err}</span>}
<button onClick={add} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:5,background:T.accent,color:'#fff',border:'none',borderRadius:8,padding:'9px 14px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'Inter,sans-serif',marginTop:2,boxShadow:`0 4px 14px ${T.accentBorder}`}}>＋ Add Task</button>
</div>
<div style={{display:'flex',flexDirection:'column',gap:7}}>
{tasks.length===0?<div style={{textAlign:'center',padding:'28px 12px',color:T.textMuted,fontSize:13}}><div style={{fontSize:28,marginBottom:8}}>📋</div><div style={{fontWeight:500}}>No tasks yet</div><div style={{fontSize:12,marginTop:4,opacity:0.7}}>Add tasks to include in your report</div></div>:<>
{tasks.map(t=>(<div key={t.id} style={{display:'flex',alignItems:'flex-start',gap:10,background:T.inputBg,border:`1.5px solid ${T.border}`,borderRadius:10,padding:'12px 14px',transition:'all 0.15s'}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.boxShadow=`0 4px 16px ${T.accentBorder}`;(e.currentTarget as HTMLElement).style.borderColor=T.accentBorder;}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.boxShadow='none';(e.currentTarget as HTMLElement).style.borderColor=T.border;}}><div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:700,color:T.text,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{t.task}</div>{t.description&&<div style={{fontSize:12,color:T.textMuted,marginTop:3,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{t.description}</div>}<div style={{fontSize:12,fontWeight:700,color:T.accentText,marginTop:4}}>{t.hours}h</div></div><button className="dsr-task-del" onClick={()=>onDelete(t.id)} title="Delete" style={{background:'none',border:'none',cursor:'pointer',color:T.textMuted,padding:2,borderRadius:4,lineHeight:1,display:'inline-flex',alignItems:'center',transition:'color 0.1s'}}><I.X/></button></div>))}
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 12px',background:T.accentMuted,border:`1px solid ${T.accentBorder}`,borderRadius:8,fontSize:12,fontWeight:700,color:T.accentText,marginTop:2}}><span>Total Hours</span><span>{total.toFixed(1)}h</span></div>
</>}
</div>
</>
);
};

// ─── SUCCESS SCREEN ───────────────────────────────────────────────────────────
const SuccessScreen: React.FC<{date:string;onNewReport:()=>void;T:ReturnType<typeof getTheme>}> = ({date,onNewReport,T}) => {
React.useEffect(()=>{const t=setTimeout(onNewReport,3500);return()=>clearTimeout(t);},[onNewReport]);
return (
<div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:24,padding:60,textAlign:'center',animation:'dsr-scaleIn 0.35s ease'}}>
<I.CheckCircle/>
<div style={{fontSize:30,fontWeight:800,color:T.text,letterSpacing:'-0.02em',lineHeight:1.2}}>Report Submitted!</div>
<div style={{fontSize:15,color:T.textSub,lineHeight:1.8,maxWidth:400}}>Your DSR for <strong style={{color:T.accentText}}>{date}</strong> has been delivered to all recipients.</div>
<div style={{fontSize:13,color:T.textMuted}}>Opening new report in a moment…</div>
<button onClick={onNewReport} style={{marginTop:8,padding:'12px 32px',borderRadius:10,background:T.accent,color:'#fff',border:'none',fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'Inter,sans-serif',boxShadow:`0 6px 24px ${T.accentBorder}`,transition:'all 0.15s'}}>＋ New Report</button>
</div>
);
};

// ─── SIGNATURE MODAL ──────────────────────────────────────────────────────────
const SignatureModal: React.FC<{initial:string;onSave:(html:string)=>void;onClose:()=>void;T:ReturnType<typeof getTheme>}> = ({initial,onSave,onClose,T}) => {
const [draft,setDraft]=React.useState(initial);
return (
<div role="dialog" aria-modal="true" onKeyDown={e=>{if(e.key==='Escape')onClose();}} style={{position:'fixed',inset:0,zIndex:10001,background:'rgba(0,0,0,0.65)',backdropFilter:'blur(8px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
<div style={{width:600,maxWidth:'95vw',maxHeight:'90vh',background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,boxShadow:'0 40px 100px rgba(0,0,0,0.5)',display:'flex',flexDirection:'column',overflow:'hidden',animation:'dsr-fadeUp 0.25s ease'}}>
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 20px',borderBottom:`1px solid ${T.border}`,background:T.toolbarBg}}>
<span style={{fontSize:16,fontWeight:700,color:T.text,display:'flex',alignItems:'center',gap:9}}><I.Pencil/> Email Signature</span>
<button onClick={onClose} style={{background:'none',border:'none',color:T.textMuted,fontSize:20,cursor:'pointer',padding:'2px 6px',borderRadius:5,lineHeight:1}}>×</button>
</div>
<div style={{padding:'8px 20px 4px',fontSize:12,color:T.textMuted}}>Appended to the bottom of every report. Persists across sessions.</div>
<div style={{padding:'12px 20px',flex:1,overflowY:'auto'}}><RichEditor T={T} value={draft} onChange={setDraft} placeholder="e.g. Regards,&#10;Your Name | Company" minHeight={160}/></div>
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 20px',borderTop:`1px solid ${T.border}`,background:T.toolbarBg}}>
<button onClick={()=>{onSave('');onClose();}} style={{padding:'7px 14px',borderRadius:8,border:`1px solid ${T.dangerBorder}`,background:T.dangerMuted,color:T.dangerText,cursor:'pointer',fontSize:13,fontFamily:'Inter,sans-serif'}}>🗑 Clear</button>
<div style={{display:'flex',gap:8}}>
<button onClick={onClose} style={{padding:'7px 14px',borderRadius:8,border:`1px solid ${T.border}`,background:T.surfaceAlt,color:T.textSub,cursor:'pointer',fontSize:13,fontFamily:'Inter,sans-serif'}}>Cancel</button>
<button disabled={!draft||!stripHtml(draft)} onClick={()=>{onSave(draft);onClose();}} style={{padding:'7px 20px',borderRadius:8,border:'none',background:(!draft||!stripHtml(draft))?T.accentMuted:T.accent,color:'#fff',cursor:(!draft||!stripHtml(draft))?'not-allowed':'pointer',opacity:(!draft||!stripHtml(draft))?0.5:1,fontSize:13,fontWeight:700,fontFamily:'Inter,sans-serif'}}>Save Signature</button>
</div>
</div>
</div>
</div>
);
};

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
const StatusBadge: React.FC<{status:string;size?:'sm'|'md'}> = ({status,size='md'}) => {
const s=getStatusStyle(status);
return (<span className="db-badge-pill" style={{background:s.bg,color:s.text,fontSize:size==='sm'?11:12,padding:size==='sm'?'3px 8px':'4px 11px'}}><span style={{width:size==='sm'?5:6,height:size==='sm'?5:6,borderRadius:'50%',background:s.dot,flexShrink:0,display:'inline-block'}}/>{s.label}</span>);
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
interface IToast { id:string; message:string; type:'success'|'error'|'info'; }
const ToastContainer: React.FC<{toasts:IToast[];onRemove:(id:string)=>void}> = ({toasts,onRemove}) => (
<div style={{position:'fixed',bottom:24,right:24,zIndex:99999,display:'flex',flexDirection:'column',gap:10,pointerEvents:'none'}}>
{toasts.map(t=>(
<div key={t.id} style={{display:'flex',alignItems:'center',gap:10,padding:'13px 18px',borderRadius:12,background:t.type==='success'?'#065F46':t.type==='error'?'#7F1D1D':'#312E81',color:'#fff',fontSize:13,fontWeight:600,fontFamily:'Inter,sans-serif',boxShadow:'0 8px 32px rgba(0,0,0,0.28)',animation:'toast-in 0.3s ease',pointerEvents:'all',cursor:'pointer',maxWidth:340}} onClick={()=>onRemove(t.id)}>
<span>{t.type==='success'?'✓':t.type==='error'?'✕':'ℹ'}</span>
<span style={{flex:1}}>{t.message}</span>
</div>
))}
</div>
);

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
const KpiCard: React.FC<{label:string;value:number;icon:React.ReactNode;accent:string;accentBg:string;loading:boolean;active:boolean;onClick:()=>void;subtitle?:string}> = ({label,value,icon,accent,accentBg,loading,active,onClick,subtitle}) => (
<div className={`db-kpi${active?' active-kpi':''}`} onClick={onClick}
style={{background:active?accent:DB.surface,borderRadius:DB.radius,border:`1.5px solid ${active?accent:DB.border}`,padding:'20px 22px',boxShadow:active?`0 8px 32px ${accent}44`:DB.shadow,display:'flex',alignItems:'center',gap:16,flex:1,minWidth:170,transition:'all 0.2s'}}>
<div style={{width:50,height:50,borderRadius:13,background:active?'rgba(255,255,255,0.22)':accentBg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,color:active?'#fff':accent}}>
{icon}
</div>
<div>
{loading
? <><div className="db-shimmer" style={{height:26,width:54,borderRadius:6,marginBottom:6}}/><div className="db-shimmer" style={{height:12,width:78,borderRadius:4}}/></>
: <>
<div style={{fontSize:30,fontWeight:800,color:active?'#fff':DB.text,lineHeight:1,letterSpacing:'-0.02em'}}>{value}</div>
<div style={{fontSize:12,color:active?'rgba(255,255,255,0.8)':DB.textMuted,marginTop:5,fontWeight:600,letterSpacing:'0.01em',textTransform:'uppercase'}}>{label}</div>
{subtitle&&<div style={{fontSize:11,color:active?'rgba(255,255,255,0.65)':DB.textSub,marginTop:2}}>{subtitle}</div>}
</>
}
</div>
{active&&<div style={{marginLeft:'auto',color:'rgba(255,255,255,0.7)',fontSize:18}}>✓</div>}
</div>
);

// ─── WARNING ACTION MODAL ─────────────────────────────────────────────────────
const WarningModal: React.FC<{record:IDSRRecord;action:string;resolvedStatus:string;isCreate:boolean;onConfirm:(note:string)=>Promise<void>;onClose:()=>void}> = ({record,action,resolvedStatus,isCreate,onConfirm,onClose}) => {
// resolvedStatus is the ACTUAL status this action will produce (e.g. "Warning 2"),
// computed once by the dashboard via nextWarningLevel — never re-derived here, so the
// modal can't show a different label than what actually gets written to SharePoint.
const [note,setNote]=React.useState('');const [busy,setBusy]=React.useState(false);
const isLeave=action==='leave';
const isReset=action==='received';
const colorMap:Record<string,string>={'warning 1':DB.danger,'warning 2':DB.orange,'warning 3':DB.darkRed};
const color=isLeave?DB.leave:isReset?DB.success:(colorMap[resolvedStatus.toLowerCase()]||DB.danger);
const title=isLeave?'Mark as On Leave':isReset?'Reset to Received':`Send ${resolvedStatus}`;
return (
<div style={{position:'fixed',inset:0,zIndex:9500,background:'rgba(0,0,0,0.55)',backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
<div style={{width:440,background:'#fff',borderRadius:DB.radius,boxShadow:DB.shadowLg,overflow:'hidden',animation:'dsr-fadeUp 0.22s ease'}}>
<div style={{padding:'18px 22px',borderBottom:`2px solid ${color}`,background:`${color}14`}}>
<div style={{fontSize:16,fontWeight:700,color:color}}>{title}</div>
<div style={{fontSize:13,color:DB.textMuted,marginTop:4}}>{record.employeeName}{record.reportDate?` · ${formatDate(record.reportDate)}`:''}</div>
</div>
<div style={{padding:'18px 22px'}}>
<div style={{fontSize:13,color:DB.text,marginBottom:12,lineHeight:1.6}}>
{isLeave&&`This will mark the employee as On Leave${isCreate?' by creating a new status record':' and update the existing record'} in SharePoint.`}
{isReset&&`This will reset the status to Received${isCreate?' by creating a new status record':''}. The next warning will start from Warning 1.`}
{!isLeave&&!isReset&&`This will ${isCreate?'create a new status record marked':'update the existing record to'} ${resolvedStatus} in SharePoint.`}
</div>
<div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:6}}>Note (optional)</div>
<textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} placeholder="Add a note for this action…"
style={{width:'100%',background:DB.surfaceAlt,border:`1.5px solid ${DB.border}`,borderRadius:8,padding:'9px 12px',fontSize:13,color:DB.text,outline:'none',fontFamily:'Inter,sans-serif',resize:'vertical'}}/>
</div>
<div style={{display:'flex',gap:10,padding:'12px 22px',borderTop:`1px solid ${DB.border}`,justifyContent:'flex-end'}}>
<button onClick={onClose} style={{padding:'8px 16px',borderRadius:8,border:`1px solid ${DB.border}`,background:DB.surfaceAlt,color:DB.textMuted,cursor:'pointer',fontSize:13,fontFamily:'Inter,sans-serif'}}>Cancel</button>
<button disabled={busy} onClick={async()=>{setBusy(true);try{await onConfirm(note);}finally{setBusy(false);}onClose();}}
style={{padding:'8px 20px',borderRadius:8,border:'none',background:color,color:'#fff',cursor:busy?'not-allowed':'pointer',opacity:busy?0.7:1,fontSize:13,fontWeight:700,fontFamily:'Inter,sans-serif',display:'flex',alignItems:'center',gap:7}}>
{busy&&<I.Spinner color="#fff" size={12}/>}{title}
</button>
</div>
</div>
</div>
);
};

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────────
const DetailPanel: React.FC<{record:IDSRRecord|null;onClose:()=>void;onAction:(record:IDSRRecord,action:string)=>void}> = ({record,onClose,onAction}) => {
if(!record)return null;
let parsedRecord:any={};
try{parsedRecord=JSON.parse(record.body||'{}');}catch{/**/}
const status=(record.status||'').toLowerCase();
const canW1=status==='pending'||status==='received';
const canW2=status==='warning 1';
const canW3=status==='warning 2';
const canLeave = ['on leave','leave'].indexOf(status) === -1;
const canReset=status!=='pending'&&status!=='';

return (
<div style={{position:'fixed',inset:0,zIndex:9000,display:'flex'}}>
<div onClick={onClose} style={{flex:1,background:'rgba(0,0,0,0.38)',backdropFilter:'blur(3px)'}}/>
<div style={{width:500,maxWidth:'92vw',background:DB.surface,height:'100%',overflowY:'auto',boxShadow:'-8px 0 48px rgba(0,0,0,0.18)',display:'flex',flexDirection:'column',animation:'db-slideP 0.28s ease',fontFamily:'Inter,sans-serif'}}>
{/* Panel header */}
<div style={{background:DB.navGrad,padding:'22px 24px',flexShrink:0}}>
<div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between'}}>
<div>
<div style={{fontSize:11,color:'rgba(255,255,255,0.68)',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:6}}>DSR Detail</div>
<div style={{fontSize:20,fontWeight:700,color:'#fff'}}>{record.employeeName}</div>
<div style={{fontSize:13,color:'rgba(255,255,255,0.72)',marginTop:4}}>{record.employeeEmail||'—'}</div>
</div>
<button onClick={onClose} style={{background:'rgba(255,255,255,0.15)',border:'none',borderRadius:8,width:34,height:34,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:'#fff',flexShrink:0}}><I.Close/></button>
</div>
<div style={{marginTop:14,display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
<StatusBadge status={record.status}/>
<span style={{color:'rgba(255,255,255,0.6)',fontSize:13}}>{formatDate(record.reportDate)}</span>
</div>
</div>

{/* Actions */}
<div style={{padding:'14px 20px',borderBottom:`1px solid ${DB.border}`,background:'#FAFBFF'}}>
<div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:10}}>Actions</div>
<div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
{canW1&&<button className="warn-btn" onClick={()=>onAction(record,'warning 1')} style={{padding:'6px 13px',borderRadius:7,background:'#FEE2E2',color:'#991B1B',border:'1px solid #FECACA',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>⚠ Warning 1</button>}
{canW2&&<button className="warn-btn" onClick={()=>onAction(record,'warning 2')} style={{padding:'6px 13px',borderRadius:7,background:'#FFEDD5',color:'#9A3412',border:'1px solid #FED7AA',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>⚠ Warning 2</button>}
{canW3&&<button className="warn-btn" onClick={()=>onAction(record,'warning 3')} style={{padding:'6px 13px',borderRadius:7,background:'#FEE2E2',color:'#7F1D1D',border:'1px solid #FCA5A5',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>⚠ Warning 3</button>}
{canLeave&&<button className="warn-btn" onClick={()=>onAction(record,'leave')} style={{padding:'6px 13px',borderRadius:7,background:DB.leaveBg,color:DB.leaveText,border:`1px solid ${DB.primary}44`,cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>🏖 Mark On Leave</button>}
{canReset&&<button className="warn-btn" onClick={()=>onAction(record,'received')} style={{padding:'6px 13px',borderRadius:7,background:DB.successBg,color:DB.successText,border:'1px solid #A7F3D0',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>✓ Reset to Received</button>}
</div>
</div>

<div style={{flex:1,padding:22,display:'flex',flexDirection:'column',gap:18}}>
{/* Employee info */}
<div style={{background:DB.surfaceAlt,borderRadius:DB.radiusSm,padding:16}}>
<div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:12}}>Employee Information</div>
{[{label:'Employee',value:record.employeeName},{label:'Report Date',value:formatDate(record.reportDate)},{label:'Submitted',value:`${formatDate(record.submittedTime)} at ${formatTime(record.submittedTime)}`},{label:'Manager / Sent To',value:record.manager||'—'}].map(row=>(<div key={row.label} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'7px 0',borderBottom:`1px solid ${DB.border}`}}><span style={{fontSize:12,color:DB.textMuted,fontWeight:500}}>{row.label}</span><span style={{fontSize:13,color:DB.text,fontWeight:600,maxWidth:220,textAlign:'right'}}>{row.value}</span></div>))}
</div>
{/* Recipients */}
{(parsedRecord.toRecipients||record.toRecipients||parsedRecord.ccRecipients||record.ccRecipients)&&(<div style={{background:DB.surfaceAlt,borderRadius:DB.radiusSm,padding:16}}><div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:10}}>Recipients</div>{(parsedRecord.toRecipients||record.toRecipients)&&<div style={{marginBottom:7}}><span style={{fontSize:11,color:DB.textMuted,fontWeight:600}}>TO: </span><span style={{fontSize:13,color:DB.text}}>{parsedRecord.toRecipients||record.toRecipients}</span></div>}{(parsedRecord.ccRecipients||record.ccRecipients)&&<div><span style={{fontSize:11,color:DB.textMuted,fontWeight:600}}>CC: </span><span style={{fontSize:13,color:DB.text}}>{parsedRecord.ccRecipients||record.ccRecipients}</span></div>}</div>)}
{/* Tasks */}
{parsedRecord.tasks&&parsedRecord.tasks.length>0&&(<div style={{background:DB.surfaceAlt,borderRadius:DB.radiusSm,padding:16}}><div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:12}}>Tasks · {parsedRecord.tasks.reduce((s:number,t:any)=>s+parseFloat(t.hours||'0'),0).toFixed(1)}h</div><div style={{display:'flex',flexDirection:'column',gap:7}}>{parsedRecord.tasks.map((t:any,i:number)=>(<div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',background:DB.surface,borderRadius:7,padding:'8px 12px',border:`1px solid ${DB.border}`}}><div><div style={{fontSize:13,fontWeight:600,color:DB.text}}>{t.task}</div>{t.description&&<div style={{fontSize:11,color:DB.textMuted,marginTop:2}}>{t.description}</div>}</div><span style={{fontSize:12,fontWeight:700,color:DB.primary,background:DB.primaryMuted,padding:'3px 8px',borderRadius:6,flexShrink:0,marginLeft:12}}>{t.hours}h</span></div>))}</div></div>)}
{/* Body */}
{parsedRecord.body&&(<div style={{background:DB.surfaceAlt,borderRadius:DB.radiusSm,padding:16}}><div style={{fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:10}}>Status Update</div><div style={{fontSize:13,color:DB.text,lineHeight:1.75,wordBreak:'break-word'}}>{parsedRecord.body}</div></div>)}
</div>
</div>
</div>
);
};

// ─── ESCALATION RULE (single source of truth) ────────────────────────────────
// HR resets to Received -> next warning starts back at Warning 1.
const nextWarningLevel = (currentStatus: string, recordDate?: string, monthKey?: string): string => {
const s = (currentStatus || '').toLowerCase();
if (monthKey && recordMonthKey(recordDate||'') !== monthKey) return 'Warning 1';
if (s.includes('warning 2')) return 'Warning 3';
if (s.includes('warning 1')) return 'Warning 2';
return 'Warning 1'; // received, pending, blank, or already-maxed all restart at 1
};

// ─── JOIN: tenant user -> their most recent DSR record this period ───────────
// Prefer email match (stable). Fall back to case-insensitive display-name match
// only when the record has no employeeEmail (older items created before that
// column existed, or items created via the pending-user quick-action flow).
const findLatestRecordForUser = (user: IAzureUser, records: IDSRRecord[]): IDSRRecord | null => {
const byEmail = records
.filter(r => r.employeeEmail && r.employeeEmail.toLowerCase() === user.key.toLowerCase())
.sort((a, b) => b.submittedTime.localeCompare(a.submittedTime));
if (byEmail.length) return byEmail[0];
const byName = records
.filter(r => !r.employeeEmail && r.employeeName.toLowerCase() === user.text.toLowerCase())
.sort((a, b) => b.submittedTime.localeCompare(a.submittedTime));
return byName[0] || null;
};

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
const AdminDashboard: React.FC<{context:any;onBack:()=>void;allAzureUsers:IAzureUser[]}> = ({context,onBack,allAzureUsers}) => {
const [records,setRecords]=React.useState<IDSRRecord[]>([]);
const [loading,setLoading]=React.useState(true);
const [lastRefresh,setLastRefresh]=React.useState('');
const [searchQ,setSearchQ]=React.useState('');
const [filterEmployee,setFilterEmployee]=React.useState('');
const [filterStatus,setFilterStatus]=React.useState('');
const [filterDate,setFilterDate]=React.useState<string>(todayStr());
const [kpiFilter,setKpiFilter]=React.useState<KpiFilter>('all');
const [selectedMonth,setSelectedMonth]=React.useState<string>(currentMonthKey());
const [selectedRecord,setSelectedRecord]=React.useState<IDSRRecord|null>(null);
// warningAction now carries either an existing record OR a bare user (when no record exists yet).
// resolvedStatus and isCreate are computed ONCE at click time so the confirmation modal's
// display and the actual SharePoint write can never disagree.
const [warningAction,setWarningAction]=React.useState<{record:IDSRRecord|null;targetUser:IAzureUser|null;action:string;resolvedStatus:string;isCreate:boolean}|null>(null);
const [sortCol,setSortCol]=React.useState<keyof IDSRRecord>('submittedTime');
const [sortAsc,setSortAsc]=React.useState(false);
const [toasts,setToasts]=React.useState<IToast[]>([]);
const [siteId,setSiteId]=React.useState('');
const PAGE_SIZE=10;
const [recordsPage,setRecordsPage]=React.useState(1);
const [pendingPage,setPendingPage]=React.useState(1);
// allAzureUsers is owned by the parent and loaded independently of `records`.
// While it's still empty, pending rows can't be computed meaningfully even if
// `loading` (records) has already finished — so the pending table's shimmer
// should track both, not just `loading`.
const showingPendingShimmer=loading||allAzureUsers.length===0;

const addToast=(message:string,type:IToast['type']='info'):void=>{const id=uid();setToasts(t=>[...t,{id,message,type}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),4000);};
const removeToast=(id:string):void=>setToasts(t=>t.filter(x=>x.id!==id));

const getSiteId=async():Promise<string>=>{
if(siteId)return siteId;
const client=await context.msGraphClientFactory.getClient('3');
const siteUrl=context?.pageContext?.web?.absoluteUrl||'';
const hostname=new URL(siteUrl).hostname;const sitePath=new URL(siteUrl).pathname;
const res=await client.api(`/sites/${hostname}:${sitePath}`).get();
setSiteId(res.id);
return res.id;
};

const loadRecords=async():Promise<void>=>{
setLoading(true);
try {
const sid=await getSiteId();
const client=await context.msGraphClientFactory.getClient('3');
const res=await client.api(`/sites/${sid}/lists/${DSR_LIST_NAME}/items`).expand('fields($select=EmployeeName,ReportDate,varRecord,Created,Title,EmployeeEmail)').top(500).get();
const mapped:IDSRRecord[]=(res.value||[]).map((item:any)=>{
const f=item.fields||{};let parsedVar:any={};
try{parsedVar=JSON.parse(f.varRecord||'{}');}catch{parsedVar={status:f.varRecord};}
return {
id:item.id,listItemId:item.id,
employeeName:f.EmployeeName||f.Title||'—',employeeEmail:f.EmployeeEmail||'',
reportDate:f.ReportDate||'',status:parsedVar.status||f.varRecord||'—',
manager:parsedVar.toRecipients||'',submittedTime:item.createdDateTime||f.Created||'',
body:f.varRecord||'',toRecipients:parsedVar.toRecipients||'',ccRecipients:parsedVar.ccRecipients||'',
};
});
setRecords(mapped);
setLastRefresh(new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));
} catch(err) {
console.error('Dashboard load error:',err);
addToast('Failed to load records. Check your permissions.','error');
} finally {setLoading(false);}
};

React.useEffect(()=>{loadRecords().catch(console.error);},[]);

// Pending = tenant users (from Get Users flow) without a "Received" record this month.
// This is intentionally independent of the records list's own date filters below —
// pending always reflects the *current* month regardless of what the table is showing,
// matching how HR thinks about "who hasn't submitted yet."
const monthKey=selectedMonth;
const receivedThisMonth=new Set(
	records
		.filter(r => r.status.toLowerCase()==='received' && recordMonthKey(r.reportDate||r.submittedTime)===monthKey)
		.map(r => (r.employeeEmail||r.employeeName).toLowerCase())
);

const receivedOnDate=new Set(
	records
		.filter(r => r.status.toLowerCase()==='received' && (r.reportDate||r.submittedTime) === filterDate)
		.map(r => (r.employeeEmail||r.employeeName).toLowerCase())
);

const pendingUsers:IAzureUser[]=allAzureUsers.filter(u=>
	!receivedOnDate.has(u.key.toLowerCase()) && !receivedOnDate.has(u.text.toLowerCase())
);

// KPIs
// Total Employees: unique combination of pending + received + leave + warning users on filterDate only
const totalEmployeesSet=new Set<string>();
// Add pending users (from Get Users flow)
pendingUsers.forEach(u=>totalEmployeesSet.add(u.key.toLowerCase()));
// Add received/leave/warning users on filterDate only
records
	.filter(r=>{
		const recordDate=(r.reportDate||r.submittedTime||'').split('T')[0];
		const status=r.status.toLowerCase();
		return recordDate===filterDate && (status==='received' || status.includes('warning') || ['on leave','leave'].indexOf(status)!==-1);
	})
	.forEach(r=>totalEmployeesSet.add((r.employeeEmail||r.employeeName).toLowerCase()));
const total=totalEmployeesSet.size;

// Received: filter by exact DATE only
const received=records.filter(r=>r.status.toLowerCase()==='received' && (r.reportDate||r.submittedTime||'').split('T')[0]===filterDate).length;
const pendingCount=pendingUsers.length;
// Warnings: filter by MONTH primarily, date is secondary context
const warnings=records.filter(r=>r.status.toLowerCase().includes('warning') && recordMonthKey(r.reportDate||r.submittedTime)===selectedMonth).length;
const onLeaveCount = records.filter(r => ['on leave','leave'].indexOf(r.status.toLowerCase()) !== -1 && (r.reportDate||r.submittedTime||'').split('T')[0]===filterDate).length;
const employees=Array.from(new Set(records.map(r=>r.employeeName))).filter(Boolean).sort();

// Patch an existing record's status in place.
const patchStatus=async(record:IDSRRecord,newStatus:string,note:string):Promise<void>=>{
const sid=await getSiteId();
const client=await context.msGraphClientFactory.getClient('3');
let existingVar:any={};
try{existingVar=JSON.parse(record.body||'{}');}catch{existingVar={};}
const updatedVar=JSON.stringify({...existingVar,status:newStatus,lastActionNote:note,lastActionBy:'HR',lastActionDate:new Date().toISOString()});
await client.api(`/sites/${sid}/lists/${DSR_LIST_NAME}/items/${record.listItemId}/fields`).patch({varRecord:updatedVar});
setRecords(prev=>prev.map(r=>r.id===record.id?{...r,status:newStatus,body:updatedVar}:r));
if(newStatus.toLowerCase().includes('warning')){try{const wh=JSON.stringify({type:'warning_history',status:newStatus,employeeName:record.employeeName,employeeEmail:record.employeeEmail||'',month:recordMonthKey(record.reportDate||record.submittedTime),warningDate:new Date().toISOString(),lastActionNote:note,lastActionBy:'HR'});await client.api(`/sites/${sid}/lists/${DSR_LIST_NAME}/items`).post({fields:{Title:`[WARNING_HISTORY] ${newStatus} - ${record.employeeName} - ${recordMonthKey(record.reportDate||record.submittedTime)}`,EmployeeName:record.employeeName,EmployeeEmail:record.employeeEmail||'',ReportDate:new Date().toISOString().split('T')[0],varRecord:wh}});}catch(err){console.warn('Warning history failed',err);}}
};

// Create a brand-new record for a pending user who has nothing on file this period.
// Shape matches what sendMail() produces so the detail panel renders identically
// whether the record came from a real submission or an HR-issued status.
const createStatusRecord=async(user:IAzureUser,newStatus:string,note:string):Promise<void>=>{
const sid=await getSiteId();
const client=await context.msGraphClientFactory.getClient('3');
const varRecord=JSON.stringify({
status:newStatus,body:'',tasks:[],toRecipients:'',ccRecipients:'',
lastActionNote:note,lastActionBy:'HR',lastActionDate:new Date().toISOString(),
});
const res=await client.api(`/sites/${sid}/lists/${DSR_LIST_NAME}/items`).post({
fields:{Title:`Daily Status Report – ${todayStr()}`,EmployeeName:user.text,EmployeeEmail:user.key,ReportDate:todayStr(),varRecord},
});
const newRecord:IDSRRecord={
id:res.id,listItemId:res.id,employeeName:user.text,employeeEmail:user.key,
reportDate:todayStr(),status:newStatus,manager:'',submittedTime:new Date().toISOString(),
body:varRecord,toRecipients:'',ccRecipients:'',
};
setRecords(prev=>[newRecord,...prev]);
if(newStatus.toLowerCase().includes('warning')){try{const wh=JSON.stringify({type:'warning_history',status:newStatus,employeeName:user.text,employeeEmail:user.key,month:recordMonthKey(todayStr()),warningDate:new Date().toISOString(),lastActionNote:note,lastActionBy:'HR'});await client.api(`/sites/${sid}/lists/${DSR_LIST_NAME}/items`).post({fields:{Title:`[WARNING_HISTORY] ${newStatus} - ${user.text} - ${recordMonthKey(todayStr())}`,EmployeeName:user.text,EmployeeEmail:user.key,ReportDate:todayStr(),varRecord:wh}});}catch(err){console.warn('Warning history failed',err);}}
};

// Single entry point for every status-changing action, whether it started from
// an existing record (DetailPanel) or a pending user with no record yet (pending table).
// Uses the resolvedStatus computed at click time — never recomputes nextWarningLevel here,
// so this can't drift from what the modal showed the user.
const runAction=async(note:string):Promise<void>=>{
if(!warningAction)return;
const {record,targetUser,resolvedStatus}=warningAction;
const displayName=record?.employeeName||targetUser?.text||'Employee';
try{
if(record)await patchStatus(record,resolvedStatus,note);
else if(targetUser)await createStatusRecord(targetUser,resolvedStatus,note);
else throw new Error('No record or target user to act on.');
addToast(`${displayName} updated to "${resolvedStatus}"`,'success');
}catch(err){
console.error('Action error:',err);
addToast('Failed to update status. Please try again.','error');
throw err;
}
};

// From the detail panel (record already known, action is the precise label
// the user picked: 'warning 1' / 'warning 2' / 'warning 3' / 'leave' / 'received').
const handleActionFromRecord=(record:IDSRRecord,action:string):void=>{
const resolvedStatus=action==='leave'?'On Leave':action==='received'?'Received':action.replace(/\b\w/g,c=>c.toUpperCase());
setWarningAction({record,targetUser:null,action,resolvedStatus,isCreate:false});
setSelectedRecord(null);
};
// From the pending table (action is generic 'warning'/'leave'/'received' — the
// exact warning level depends on the user's current status, computed here ONCE
// so the modal and the actual write always agree).
const handleActionFromUser=(user:IAzureUser,action:string):void=>{
const existing=findLatestRecordForUser(user,records);
const resolvedStatus=action==='leave'?'On Leave':action==='received'?'Received':nextWarningLevel(existing?.status||'', existing?.reportDate, selectedMonth);
setWarningAction({record:existing,targetUser:existing?null:user,action,resolvedStatus,isCreate:!existing});
};

// Filter logic for the main records table
const filtered=React.useMemo(()=>{
const getRecordDate=(r:IDSRRecord):string=>{const d=r.reportDate||r.submittedTime||'';return d.split('T')[0];};
const getRecordMonth=(r:IDSRRecord):string=>{const d=r.reportDate||r.submittedTime||'';return recordMonthKey(d);};

let list:IDSRRecord[]=[];

// When "Total Employees" is clicked, show all users from Get Users flow with their status for filterDate
if(kpiFilter==='all'){
// Build combined list: all users from Get Users with their status for filterDate
const statusMap=new Map<string,IDSRRecord>();
// Add all records for filterDate
records.filter(r=>getRecordDate(r)===filterDate).forEach(r=>{
const key=(r.employeeEmail||r.employeeName).toLowerCase();
statusMap.set(key,r);
});
// Add pending users (not in statusMap)
pendingUsers.forEach(u=>{
const key=u.key.toLowerCase();
if(!statusMap.has(key)){
// Create a synthetic pending record
statusMap.set(key,{
id:u.key,listItemId:'',employeeName:u.text,employeeEmail:u.key,
reportDate:filterDate,status:'Pending',manager:'',submittedTime:new Date().toISOString(),
body:'',toRecipients:'',ccRecipients:''
});
}
});
list=Array.from(statusMap.values());
}
// Received: PRIMARY filter is DATE only
else if(kpiFilter==='received')list=records.filter(r=>r.status.toLowerCase()==='received' && getRecordDate(r)===filterDate);
// Warnings: PRIMARY filter is MONTH, DATE is secondary context
else if(kpiFilter==='warnings') list = records.filter(r => r.status.toLowerCase().includes('warning') && getRecordMonth(r)===selectedMonth);
// Leave: filter by status and DATE
else if(kpiFilter==='leave') list = records.filter(r => ['on leave','leave'].indexOf(r.status.toLowerCase()) !== -1 && getRecordDate(r)===filterDate);
// Pending: show pending users only
else if(kpiFilter==='pending') list = pendingUsers.map(u=>({
id:u.key,listItemId:'',employeeName:u.text,employeeEmail:u.key,
reportDate:filterDate,status:'Pending',manager:'',submittedTime:new Date().toISOString(),
body:'',toRecipients:'',ccRecipients:''
}));
else list=[...records];

if(searchQ.trim()){const ql=searchQ.toLowerCase();list=list.filter(r=>r.employeeName.toLowerCase().includes(ql)||r.status.toLowerCase().includes(ql)||r.reportDate.includes(ql)||r.employeeEmail.toLowerCase().includes(ql));}
if(filterEmployee)list=list.filter(r=>r.employeeName===filterEmployee);
if(filterStatus)list=list.filter(r=>r.status.toLowerCase()===filterStatus.toLowerCase());
list.sort((a,b)=>{const va=String(a[sortCol]||'');const vb=String(b[sortCol]||'');return sortAsc?va.localeCompare(vb):vb.localeCompare(va);});
return list;
},[records,kpiFilter,pendingUsers,searchQ,filterEmployee,filterStatus,selectedMonth,filterDate,sortCol,sortAsc]);

const filteredPending=React.useMemo(()=>{
if(!searchQ.trim())return pendingUsers;
const ql=searchQ.toLowerCase();
return pendingUsers.filter(u=>u.text.toLowerCase().includes(ql)||u.key.toLowerCase().includes(ql)||(u.department||'').toLowerCase().includes(ql));
},[pendingUsers,searchQ]);

const toggleSort=(col:keyof IDSRRecord):void=>{if(sortCol===col)setSortAsc(v=>!v);else{setSortCol(col);setSortAsc(true);}};
const clearFilters=():void=>{setSearchQ('');setFilterEmployee('');setFilterStatus('');setFilterDate(todayStr());setKpiFilter('all');setRecordsPage(1);setPendingPage(1);};
const showPendingView=kpiFilter==='pending';

// Reset to page 1 whenever the underlying filtered set changes shape
React.useEffect(()=>{setRecordsPage(1);},[kpiFilter,searchQ,filterEmployee,filterStatus,selectedMonth]);
React.useEffect(()=>{setPendingPage(1);},[searchQ]);

const recordsTotalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
const pendingTotalPages=Math.max(1,Math.ceil(filteredPending.length/PAGE_SIZE));
const paginatedRecords=filtered.slice((recordsPage-1)*PAGE_SIZE,recordsPage*PAGE_SIZE);
const paginatedPending=filteredPending.slice((pendingPage-1)*PAGE_SIZE,pendingPage*PAGE_SIZE);

const selectSt:React.CSSProperties={height:38,padding:'0 12px',background:DB.surface,border:`1px solid ${DB.border}`,borderRadius:DB.radiusSm,color:DB.text,fontSize:13,cursor:'pointer',outline:'none',fontFamily:'Inter,sans-serif',transition:'border-color 0.15s'};
const thSt:React.CSSProperties={padding:'11px 16px',textAlign:'left',fontSize:11,fontWeight:700,color:DB.textMuted,textTransform:'uppercase',letterSpacing:'0.07em',whiteSpace:'nowrap',userSelect:'none',cursor:'pointer'};
const pagerBtnSt=(disabled:boolean):React.CSSProperties=>({padding:'6px 13px',borderRadius:7,border:`1px solid ${DB.border}`,background:disabled?DB.surfaceAlt:DB.surface,color:disabled?DB.textSub:DB.text,cursor:disabled?'not-allowed':'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif',opacity:disabled?0.55:1});

const Pager:React.FC<{page:number;totalPages:number;onPage:(p:number)=>void}>=({page,totalPages,onPage})=>(
totalPages<=1?null:(
<div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,padding:'14px 0 4px',borderTop:`1px solid ${DB.borderLight}`}}>
<button disabled={page===1} onClick={()=>onPage(page-1)} style={pagerBtnSt(page===1)}>← Previous</button>
<span style={{fontSize:13,fontWeight:700,color:DB.text}}>Page {page} of {totalPages}</span>
<button disabled={page>=totalPages} onClick={()=>onPage(page+1)} style={pagerBtnSt(page>=totalPages)}>Next →</button>
</div>
)
);

return (
<div style={{display:'flex',flexDirection:'column',height:'100vh',background:DB.bg,fontFamily:'Inter,sans-serif'}}>
{/* Nav */}
<nav style={{background:DB.navGrad,padding:'0 28px',height:66,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,boxShadow:'0 2px 16px rgba(79,70,229,0.32)'}}>
<div style={{display:'flex',alignItems:'center',gap:14}}>
<div style={{width:40,height:40,borderRadius:10,background:'rgba(255,255,255,0.18)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><I.Dashboard/></div>
<div>
<div style={{fontSize:16,fontWeight:800,color:'#fff',letterSpacing:'-0.02em'}}>DSR Dashboard</div>
<div style={{fontSize:11,color:'rgba(255,255,255,0.62)',fontWeight:500}}>
{new Date().toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})}{lastRefresh&&` · Refreshed ${lastRefresh}`}
</div>
</div>
</div>
<div style={{display:'flex',alignItems:'center',gap:10}}>
<button onClick={()=>loadRecords().catch(console.error)} className="db-nav-btn" style={{display:'flex',alignItems:'center',gap:6,background:'rgba(255,255,255,0.15)',color:'#fff',borderRadius:8,padding:'7px 14px',fontSize:13,fontWeight:500}}><I.Refresh/> Refresh</button>
<button onClick={onBack} className="db-nav-btn" style={{display:'flex',alignItems:'center',gap:6,background:'rgba(255,255,255,0.25)',color:'#fff',borderRadius:8,padding:'7px 14px',fontSize:13,fontWeight:700}}><I.DSRIcon/> My DSR</button>
</div>
</nav>

{/* Content */}
<div style={{flex:1,overflowY:'auto',padding:'24px 28px',display:'flex',flexDirection:'column',gap:22}}>
{/* KPI Cards */}
<div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
<KpiCard label="Total Employees" value={total} loading={loading} icon={<I.Report/>} accent={DB.primary} accentBg={DB.primaryMuted} active={kpiFilter==='all'} onClick={()=>setKpiFilter('all')} subtitle="Unique employees"/>
<KpiCard label="Received" value={received} loading={loading} icon={<I.Check/>} accent={DB.success} accentBg={DB.successBg} active={kpiFilter==='received'} onClick={()=>setKpiFilter('received')} subtitle="DSR list"/>
<KpiCard label="Pending" value={pendingCount} loading={loading} icon={<I.Hourglass/>} accent={DB.warning} accentBg={DB.warningBg} active={kpiFilter==='pending'} onClick={()=>setKpiFilter('pending')} subtitle="Get Users flow"/>
<KpiCard label="Warnings" value={warnings} loading={loading} icon={<I.Alert/>} accent={DB.danger} accentBg={DB.dangerBg} active={kpiFilter==='warnings'} onClick={()=>setKpiFilter('warnings')} subtitle="DSR list"/>
<KpiCard label="On Leave" value={onLeaveCount} loading={loading} icon={<I.Slash/>} accent={DB.leave} accentBg={DB.leaveBg} active={kpiFilter==='leave'} onClick={()=>setKpiFilter('leave')} subtitle="DSR list"/>
</div>

{showPendingView&&(
<div style={{display:'flex',alignItems:'center',gap:10,background:'#FFFBEB',border:`1px solid ${DB.warning}`,borderRadius:10,padding:'12px 18px',fontSize:13,color:'#92400E'}}>
<I.Alert/>
<span>Pending compares tenant users from the <strong>Get Users flow</strong> against <strong>Received</strong> records for {formatDate(filterDate)}. Sending a warning or marking leave here creates a status record if one doesn't exist yet.</span>
</div>
)}

{/* Filters */}
<div style={{background:DB.surface,border:`1px solid ${DB.border}`,borderRadius:DB.radius,padding:'16px 20px',boxShadow:DB.shadow}}>
<div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
<div style={{display:'flex',alignItems:'center',gap:8,background:DB.surfaceAlt,border:`1px solid ${DB.border}`,borderRadius:DB.radiusSm,padding:'0 12px',height:38,flex:1,minWidth:220}}>
<I.Search/><input className="db-search-input" value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder={showPendingView?'Search pending users…':'Search employee, status, email…'} style={{border:'none',outline:'none',background:'transparent',color:DB.text,fontSize:13,fontFamily:'Inter,sans-serif',flex:1}}/>
</div>
{!showPendingView&&<>
<select className="db-filter-select" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={selectSt}><option value="">All Statuses</option><option value="Received">Received</option><option value="Pending">Pending</option><option value="Warning 1">Warning 1</option><option value="Warning 2">Warning 2</option><option value="Warning 3">Warning 3</option><option value="On Leave">On Leave</option></select>
<input type="month" value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)} className="db-filter-select" style={{...selectSt,padding:'0 8px',width:150}} title="Select month for warnings" />
<input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)} className="db-filter-select" style={{...selectSt,padding:'0 8px',width:160}} title="Select date (mandatory)" />
</>}
{(searchQ||filterStatus||filterDate||kpiFilter!=='all')&&<button onClick={clearFilters} style={{height:38,padding:'0 14px',borderRadius:DB.radiusSm,background:DB.dangerBg,color:DB.dangerText,border:'none',cursor:'pointer',fontSize:13,fontFamily:'Inter,sans-serif',fontWeight:600}}>✕ Clear</button>}
</div>
{!loading&&<div style={{fontSize:12,color:DB.textMuted,marginTop:10,display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
<span>{showPendingView?`Showing ${filteredPending.length} pending of ${pendingCount} total`:`Showing ${filtered.length} of ${total} records`}</span>
{kpiFilter!=='all'&&<span style={{background:DB.primaryMuted,color:DB.primary,padding:'2px 10px',borderRadius:99,fontSize:11,fontWeight:700}}>{kpiFilter.toUpperCase()} filter active</span>}
</div>}
</div>

{/* Table */}
<div style={{background:DB.surface,border:`1px solid ${DB.border}`,borderRadius:DB.radius,boxShadow:DB.shadow,overflow:'hidden',padding:showPendingView||filtered.length?'0 0 4px':'0'}}>
{showPendingView ? (
<div style={{overflowX:'auto'}}>
<table style={{width:'100%',borderCollapse:'collapse',fontFamily:'Inter,sans-serif'}}>
<thead><tr style={{background:DB.surfaceAlt,borderBottom:`2px solid ${DB.border}`}}>
<th style={{...thSt,textAlign:'left'}}>Employee</th>
<th style={{...thSt,textAlign:'left'}}>Email</th>
<th style={{...thSt,textAlign:'left'}}>Department</th>
<th style={{...thSt,textAlign:'left'}}>Last Status<span style={{display:'block',fontSize:9,fontWeight:600,color:DB.textSub,textTransform:'none',letterSpacing:'normal',marginTop:1}}>from DSR list</span></th>
<th style={{...thSt,textAlign:'center'}}>Actions</th>
</tr></thead>
<tbody>
{showingPendingShimmer?Array.from({length:5}).map((_,i)=>(<tr key={i}>{Array.from({length:5}).map((__,j)=>(<td key={j} style={{padding:'16px',borderBottom:`1px solid ${DB.borderLight}`}}><div className="db-shimmer" style={{height:13,borderRadius:4,width:'80%'}}/></td>))}</tr>))
:paginatedPending.map((u,i)=>{
const latest=findLatestRecordForUser(u,records);
const suggested=nextWarningLevel(latest?.status||'', latest?.reportDate, selectedMonth);
return (
<tr key={u.key} className="db-row" style={{borderBottom:`1px solid ${DB.borderLight}`,background:i%2===0?DB.surface:DB.surfaceAlt}}>
<td style={{padding:'12px 16px'}}><div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:32,height:32,borderRadius:'50%',background:avatarColor(u.key),display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'#fff',flexShrink:0}}>{getInitials(u.text)}</div><span style={{fontSize:13,fontWeight:600,color:DB.text}}>{u.text}</span></div></td>
<td style={{padding:'12px 16px',fontSize:13,color:DB.textMuted}}>{u.key}</td>
<td style={{padding:'12px 16px',fontSize:13,color:DB.textMuted}}>{u.department||'—'}</td>
<td style={{padding:'12px 16px'}}>{latest?<StatusBadge status={latest.status} size="sm"/>:<span style={{fontSize:12,color:DB.textMuted}}>No record</span>}</td>
<td style={{padding:'10px 16px',textAlign:'center'}}>
<div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,flexWrap:'wrap'}}>
<button className="warn-btn" onClick={()=>handleActionFromUser(u,'warning')} title={`Escalate to ${suggested}`} style={{display:'inline-flex',alignItems:'center',gap:5,padding:'6px 11px',borderRadius:7,border:'1px solid #FECACA',background:'#FEE2E2',color:'#991B1B',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}><I.Alert/>{suggested}</button>
<button className="warn-btn" onClick={()=>handleActionFromUser(u,'leave')} style={{display:'inline-flex',alignItems:'center',gap:5,padding:'6px 11px',borderRadius:7,border:`1px solid ${DB.border}`,background:DB.leaveBg,color:DB.leaveText,cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}>🏖 Leave</button>
<button className="warn-btn" onClick={()=>handleActionFromUser(u,'received')} style={{display:'inline-flex',alignItems:'center',gap:5,padding:'6px 11px',borderRadius:7,border:'1px solid #A7F3D0',background:DB.successBg,color:DB.successText,cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'Inter,sans-serif'}}><I.Check/> Received</button>
</div>
</td>
</tr>
);
})}
{!showingPendingShimmer&&filteredPending.length===0&&<tr><td colSpan={5} style={{padding:'52px 24px',textAlign:'center'}}><div style={{fontSize:28,marginBottom:12}}>🎉</div><div style={{fontSize:15,fontWeight:600,color:DB.text}}>{pendingUsers.length===0?'Everyone has submitted this month!':'No pending users match your search'}</div></td></tr>}
</tbody>
</table>
{!showingPendingShimmer&&<div style={{padding:'0 16px'}}><Pager page={pendingPage} totalPages={pendingTotalPages} onPage={setPendingPage}/></div>}
</div>
) : (
<div style={{overflowX:'auto'}}>
<table style={{width:'100%',borderCollapse:'collapse',fontFamily:'Inter,sans-serif'}}>
<thead><tr style={{background:DB.surfaceAlt,borderBottom:`2px solid ${DB.border}`}}>
{[{label:'Employee',col:'employeeName' as keyof IDSRRecord},{label:'Report Date',col:'reportDate' as keyof IDSRRecord},{label:'Status',col:'status' as keyof IDSRRecord},{label:'Submitted',col:'submittedTime' as keyof IDSRRecord}].map(({label,col})=>(
<th key={col} style={thSt} onClick={()=>toggleSort(col)}><span style={{display:'inline-flex',alignItems:'center',gap:4}}>{label}<span style={{opacity:sortCol===col?1:0.28,fontSize:10}}>{sortCol===col?(sortAsc?'↑':'↓'):'↕'}</span></span></th>
))}
<th style={{...thSt,textAlign:'center'}}>Actions</th>
</tr></thead>
<tbody>
{loading?Array.from({length:7}).map((_,i)=>(<tr key={i}>{Array.from({length:5}).map((__,j)=>(<td key={j} style={{padding:'16px',borderBottom:`1px solid ${DB.borderLight}`}}><div className="db-shimmer" style={{height:13,borderRadius:4,width:j===2?80:'82%'}}/></td>))}</tr>))
:filtered.length===0?(<tr><td colSpan={5} style={{padding:'52px 24px',textAlign:'center'}}><div style={{fontSize:32,marginBottom:12}}>📋</div><div style={{fontSize:15,fontWeight:600,color:DB.text,marginBottom:6}}>No records found</div><div style={{fontSize:13,color:DB.textMuted}}>Try adjusting your filters</div></td></tr>)
:paginatedRecords.map((r,i)=>(
<tr key={r.id} className="db-row" style={{borderBottom:`1px solid ${DB.borderLight}`,background:i%2===0?DB.surface:DB.surfaceAlt}} onClick={()=>setSelectedRecord(r)}>
<td style={{padding:'13px 16px'}}><div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:34,height:34,borderRadius:'50%',background:avatarColor(r.employeeName),display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#fff',flexShrink:0}}>{getInitials(r.employeeName)}</div><div><div style={{fontSize:13,fontWeight:600,color:DB.text}}>{r.employeeName}</div><div style={{fontSize:11,color:DB.textMuted}}>{r.employeeEmail}</div></div></div></td>
<td style={{padding:'13px 16px',fontSize:13,color:DB.text}}>{formatDate(r.reportDate)}</td>
<td style={{padding:'13px 16px'}}><StatusBadge status={r.status}/></td>
<td style={{padding:'13px 16px'}}><div style={{fontSize:13,color:DB.text}}>{formatDate(r.submittedTime)}</div><div style={{fontSize:11,color:DB.textMuted,marginTop:2}}>{formatTime(r.submittedTime)}</div></td>
<td style={{padding:'13px 16px',textAlign:'center'}} onClick={e=>e.stopPropagation()}>
<button className="db-action-btn" onClick={()=>setSelectedRecord(r)} title="View" style={{display:'inline-flex',alignItems:'center',gap:4,padding:'5px 11px',background:'transparent',border:`1px solid ${DB.border}`,borderRadius:6,color:DB.primary,cursor:'pointer',fontSize:12,fontWeight:600,fontFamily:'Inter,sans-serif',transition:'all 0.12s'}}><I.Eye/> View</button>
</td>
</tr>
))}
</tbody>
</table>
{!loading&&<div style={{padding:'0 16px'}}><Pager page={recordsPage} totalPages={recordsTotalPages} onPage={setRecordsPage}/></div>}
</div>
)}
</div>

{/* Footer */}
<div style={{textAlign:'center',fontSize:12,color:DB.textMuted,padding:'4px 0'}}>DSR Dashboard · HR Admin View · {new Date().getFullYear()} Trident SQA M365</div>
</div>

{selectedRecord&&<DetailPanel record={selectedRecord} onClose={()=>setSelectedRecord(null)} onAction={handleActionFromRecord}/>}
{warningAction&&(
<WarningModal
record={warningAction.record||{
id:'',listItemId:'',employeeName:warningAction.targetUser?.text||'Employee',employeeEmail:warningAction.targetUser?.key||'',
reportDate:'',status:'',manager:'',submittedTime:'',
}}
action={warningAction.action}
resolvedStatus={warningAction.resolvedStatus}
isCreate={warningAction.isCreate}
onClose={()=>setWarningAction(null)}
onConfirm={runAction}
/>
)}
<ToastContainer toasts={toasts} onRemove={removeToast}/>
</div>
);
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const HelloWorld: React.FC<ISpfxFullScreenProps> = (props) => {
injectGlobalStyles();

const [themeMode,setThemeMode]=React.useState<ThemeMode>(()=>{try{return(localStorage.getItem('dsr_theme') as ThemeMode)||'dark';}catch{return 'dark';}});
const [isFullscreen,setIsFullscreen]=React.useState(false);
const [appView,setAppView]=React.useState<AppView>('dsr');
const T=getTheme(themeMode);
const dsrVars={'--dsr-focus':T.borderFocus,'--dsr-ring':themeMode==='dark'?'rgba(99,102,241,0.18)':'rgba(79,70,229,0.14)'} as React.CSSProperties;

const currentUserEmail=(props.context?.pageContext?.user?.email||HR_EMAIL).toLowerCase();
const isHR=currentUserEmail===HR_EMAIL.toLowerCase();

React.useEffect(()=>{try{localStorage.setItem('dsr_theme',themeMode);}catch{/**/}},[themeMode]);
const rootRef=React.useRef<HTMLDivElement>(null);
const toggleFullscreen=():void=>{if(!document.fullscreenElement){rootRef.current?.requestFullscreen().then(()=>setIsFullscreen(true)).catch(()=>{/**/});}else{document.exitFullscreen().then(()=>setIsFullscreen(false)).catch(()=>{/**/});}};
React.useEffect(()=>{const h=():void=>setIsFullscreen(!!document.fullscreenElement);document.addEventListener('fullscreenchange',h);return()=>document.removeEventListener('fullscreenchange',h);},[]);

// Data state
const [allUsers,setAllUsers]=React.useState<IUser[]>([]);
const [allAzureUsers,setAllAzureUsers]=React.useState<IAzureUser[]>([]);
const [loadingUsers,setLoadingUsers]=React.useState(true);
const [toUsers,setToUsers]=React.useState<IUser[]>([]);
const [ccUsers,setCcUsers]=React.useState<IUser[]>([]);
const [body,setBody]=React.useState('');
const [dateField,setDateField]=React.useState(todayStr());
const [tasks,setTasks]=React.useState<ITask[]>([]);
const [showPanel,setShowPanel]=React.useState(false);
const [attachments,setAttachments]=React.useState<File[]>([]);
const [sending,setSending]=React.useState(false);
const [sendState,setSendState]=React.useState<SendState>('idle');
const [errors,setErrors]=React.useState<Record<string,string>>({});
const [globalError,setGlobalError]=React.useState('');
const [draftNotice,setDraftNotice]=React.useState('');
const [signature,setSignature]=React.useState('');
const [showSigEditor,setShowSigEditor]=React.useState(false);
const fileInputRef=React.useRef<HTMLInputElement>(null);

// Restore persisted
React.useEffect(()=>{
try{
const savedSig=localStorage.getItem('dsr_signature');if(savedSig)setSignature(savedSig);
const savedBody=localStorage.getItem('dsr_draft_body');if(savedBody)setBody(savedBody);
const savedDate=localStorage.getItem('dsr_draft_date');if(savedDate)setDateField(savedDate);
const savedTasks=localStorage.getItem('dsr_draft_tasks');if(savedTasks){const pt=JSON.parse(savedTasks);if(Array.isArray(pt))setTasks(pt);}
const parse=(s:string|null):string[]=>{try{const a=JSON.parse(s||'[]');return Array.isArray(a)?a.map(String):[];}catch{return[];}};
const savedTo=parse(localStorage.getItem('dsr_to'));const savedCc=parse(localStorage.getItem('dsr_cc'));
if(savedTo.length)setToUsers(savedTo.map(k=>({key:k,text:k,initials:getInitials(k)})));
if(savedCc.length)setCcUsers(savedCc.map(k=>({key:k,text:k,initials:getInitials(k)})));
}catch{/**/}
},[]);

React.useEffect(()=>{if(!allUsers.length)return;const enrich=(u:IUser):IUser=>allUsers.find(a=>a.key.toLowerCase()===u.key.toLowerCase())||u;setToUsers(prev=>prev.map(enrich));setCcUsers(prev=>prev.map(enrich));},[allUsers]);
React.useEffect(()=>{try{localStorage.setItem('dsr_to',JSON.stringify(toUsers.map(u=>u.key)));}catch{/**/}try{localStorage.setItem('dsr_cc',JSON.stringify(ccUsers.map(u=>u.key)));}catch{/**/}},[toUsers,ccUsers]);

const saveSignature=(html:string):void=>{setSignature(html);try{if(html&&stripHtml(html))localStorage.setItem('dsr_signature',html);else{localStorage.removeItem('dsr_signature');setSignature('');}}catch{/**/}};
const saveDraft=():void=>{try{localStorage.setItem('dsr_draft_body',body);localStorage.setItem('dsr_draft_date',dateField);localStorage.setItem('dsr_draft_tasks',JSON.stringify(tasks));setDraftNotice('Draft saved.');window.setTimeout(()=>setDraftNotice(''),2800);}catch{setDraftNotice('Could not save draft.');}};

// Load users
React.useEffect(()=>{if(props.context)loadUsersFromFlow().catch(()=>{/**/});},[props.context]);

async function loadUsersFromFlow():Promise<void>{
setLoadingUsers(true);
try{
const response=await fetch(GET_USERS_FLOW_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tenantId:props.context?.pageContext?.aadInfo?.tenantId?.toString()||'',siteUrl:props.context?.pageContext?.web?.absoluteUrl||''})});
if(!response.ok)throw new Error(`Flow ${response.status}`);
const data=await response.json();
const raw:any[]=Array.isArray(data)?data:(data.users||data.value||[]);
const list:IUser[]=raw.filter((u:any)=>u.email||u.mail||u.userPrincipalName).map((u:any)=>({key:(u.email||u.mail||u.userPrincipalName) as string,text:(u.displayName||u.name||u.email) as string,initials:getInitials(u.displayName||u.name||u.email||''),jobTitle:u.jobTitle||u.title||'',department:u.department||'',photoUrl:u.photoUrl||u.photo||''}));
const defaults:IUser[]=[{key:'management@tridentsqa.com',text:'Management',initials:'MG'},{key:'admin@tridentsqa.com',text:'Admin',initials:'AD'}];
const combined=[...list];for(const d of defaults)if(!combined.some(u=>u.key.toLowerCase()===d.key.toLowerCase()))combined.push(d);
setAllUsers(combined);setAllAzureUsers(combined.map(u=>({key:u.key,text:u.text,initials:u.initials,jobTitle:u.jobTitle,department:u.department})));
}catch{await loadUsersFromGraph();}
finally{setLoadingUsers(false);}
}

async function loadUsersFromGraph():Promise<void>{
try{
const client=await props.context.msGraphClientFactory.getClient('3');
const res=await client.api('/users').select('displayName,mail,userPrincipalName,jobTitle,department').top(999).get();
const list:IUser[]=(res.value as any[]).filter((u:any)=>u.mail||u.userPrincipalName).map((u:any)=>({key:(u.mail||u.userPrincipalName) as string,text:u.displayName as string,initials:getInitials(u.displayName||''),jobTitle:u.jobTitle||'',department:u.department||''}));
const defaults:IUser[]=[{key:'management@tridentsqa.com',text:'Management',initials:'MG'},{key:'admin@tridentsqa.com',text:'Admin',initials:'AD'}];
const combined=[...list];for(const d of defaults)if(!combined.some(u=>u.key.toLowerCase()===d.key.toLowerCase()))combined.push(d);
setAllUsers(combined);setAllAzureUsers(combined.map(u=>({key:u.key,text:u.text,initials:u.initials,jobTitle:u.jobTitle,department:u.department})));
}catch(err){console.error('Failed to load users:',err);}
}

const clrErr=(k:string):void=>setErrors(e=>{const n={...e};delete n[k];return n;});
const validate=():boolean=>{const errs:Record<string,string>={};if(!toUsers.length)errs.to='At least one "To" recipient is required.';if(!ccUsers.length)errs.cc='At least one "CC" recipient is required.';if(!stripHtml(body))errs.body='Email body cannot be empty.';if(dateField>todayStr())errs.date='Future dates are not allowed.';setErrors(errs);return Object.keys(errs).length===0;};

const buildTable=():string=>{if(!tasks.length)return '';const rows=tasks.map(t=>`<tr><td style="padding:9px 14px;border:1px solid #dee2e6;">${escapeHtml(t.task)}</td><td style="padding:9px 14px;border:1px solid #dee2e6;">${escapeHtml(t.description||'—')}</td><td style="padding:9px 14px;border:1px solid #dee2e6;text-align:center;font-weight:600;">${escapeHtml(t.hours)}h</td></tr>`).join('');return `<br/><table style="border-collapse:collapse;width:100%;max-width:720px;font-family:Segoe UI,sans-serif;font-size:14px;"><thead><tr><th style="background:#312E81;color:#fff;padding:10px 14px;border:1px solid #312E81;text-align:left;">Task</th><th style="background:#312E81;color:#fff;padding:10px 14px;border:1px solid #312E81;text-align:left;">Description</th><th style="background:#312E81;color:#fff;padding:10px 14px;border:1px solid #312E81;text-align:center;">Hours</th></tr></thead><tbody>${rows}</tbody></table>`;};
const buildAttachments=async():Promise<object[]>=>{const results:object[]=[];for(const file of attachments){const b64=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve((r.result as string).split(',')[1]);r.onerror=()=>reject(new Error('Read failed'));r.readAsDataURL(file);});results.push({'@odata.type':'#microsoft.graph.fileAttachment',name:file.name,contentType:file.type||'application/octet-stream',contentBytes:b64});}return results;};
const getMyName=async():Promise<string>=>{const fb=props.context.pageContext?.user?.displayName||'Unknown';try{const c=await props.context.msGraphClientFactory.getClient('3');const me=await c.api('/me').select('displayName').get();return me.displayName||fb;}catch{return fb;}};

const sendMail=async():Promise<void>=>{
if(!validate())return;
setSending(true);setSendState('sending');setGlobalError('');
try{
const [client,employeeName]=await Promise.all([props.context.msGraphClientFactory.getClient('3'),getMyName()]);
const emailBody=`<div style="font-family:Segoe UI,sans-serif;font-size:14px;line-height:1.65;color:#212529;">${body}${buildTable()}${signature&&stripHtml(signature)?`<div style="margin-top:28px;font-family:Segoe UI,sans-serif;font-size:13px;color:#444;line-height:1.6;">${signature}</div>`:''}</div>`;
const attachs=await buildAttachments();
await client.api('/me/sendMail').post({message:{subject:`Daily Status Report – ${dateField}`,body:{contentType:'HTML',content:emailBody},toRecipients:toUsers.map(u=>({emailAddress:{address:u.key,name:u.text}})),ccRecipients:ccUsers.map(u=>({emailAddress:{address:u.key,name:u.text}})),attachments:attachs},saveToSentItems:true});
const response=await fetch(DAILY_STATUS_FLOW_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:`Daily Status Report – ${dateField}`,employeeName,reportDate:dateField,varRecord:JSON.stringify({status:'Received',body:stripHtml(body),tasks:tasks.map(t=>({task:t.task,description:t.description,hours:t.hours})),toRecipients:toUsers.map(u=>u.text).join('; '),ccRecipients:ccUsers.map(u=>u.text).join('; ')})})});
if(!response.ok)throw new Error(`Power Automate failed (${response.status}): ${await response.text()}`);
setSendState('sent');
try{localStorage.removeItem('dsr_draft_body');localStorage.removeItem('dsr_draft_date');localStorage.removeItem('dsr_draft_tasks');}catch{/**/}
}catch(err){setSendState('error');setGlobalError(err instanceof Error?err.message:'Failed to send. Please check your connection.');}
finally{setSending(false);}
};

const resetForm=():void=>{setBody('');setTasks([]);setAttachments([]);setDateField(todayStr());setSendState('idle');setErrors({});setGlobalError('');try{localStorage.removeItem('dsr_draft_body');localStorage.removeItem('dsr_draft_date');localStorage.removeItem('dsr_draft_tasks');}catch{/**/}};

const iconBtnStyle=(active?:boolean):React.CSSProperties=>({position:'relative',width:36,height:36,display:'flex',alignItems:'center',justifyContent:'center',background:active?T.accentMuted:T.inputBg,border:`1.5px solid ${active?T.accentBorder:T.borderInput}`,borderRadius:9,color:active?T.accentText:T.textSub,cursor:'pointer',transition:'all 0.13s',flexShrink:0});
const inputStyle:React.CSSProperties={background:T.inputBg,border:`1.5px solid ${T.borderInput}`,borderRadius:8,padding:'8px 12px',color:T.text,fontSize:14,outline:'none',fontFamily:'Inter,sans-serif',transition:'border-color 0.15s'};

const attachToolbar=(<div style={{display:'flex',alignItems:'center',gap:7,flexWrap:'wrap'}}>
<button className="dsr-icon-btn" title="Attach files" style={iconBtnStyle(attachments.length>0)} onClick={()=>fileInputRef.current?.click()}><I.Attach/>{attachments.length>0&&<span style={{position:'absolute',top:-6,right:-6,background:T.danger,color:'#fff',fontSize:9,fontWeight:800,borderRadius:8,padding:'2px 5px',lineHeight:1.2,minWidth:16,textAlign:'center'}}>{attachments.length}</span>}</button>
{attachments.slice(0,3).map((f,i)=>(<span key={i} style={{display:'inline-flex',alignItems:'center',gap:6,background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:20,padding:'4px 10px',fontSize:12,color:T.textSub,maxWidth:160,whiteSpace:'nowrap',overflow:'hidden'}}><span style={{overflow:'hidden',textOverflow:'ellipsis',maxWidth:90}}>{f.name}</span><span style={{color:T.textMuted,fontSize:11,flexShrink:0}}>{formatBytes(f.size)}</span><button onClick={()=>setAttachments(a=>a.filter((_,j)=>j!==i))} style={{background:'none',border:'none',cursor:'pointer',color:T.textMuted,padding:0,lineHeight:1,display:'flex',alignItems:'center',flexShrink:0}}><I.X/></button></span>))}
{attachments.length>3&&<span style={{fontSize:12,color:T.textMuted}}>+{attachments.length-3} more</span>}
</div>);

// Dashboard view
if(isHR&&appView==='dashboard'){
return (
<div ref={rootRef} className="dsr-root" style={{width:'100%',height:'100vh',...dsrVars}}>
<AdminDashboard context={props.context} onBack={()=>setAppView('dsr')} allAzureUsers={allAzureUsers}/>
</div>
);
}

// Success view
if(sendState==='sent'){
return (
<div ref={rootRef} className="dsr-root" style={{display:'flex',flexDirection:'column',width:'100%',height:'100vh',background:T.bg,fontFamily:'Inter,Segoe UI,sans-serif',...dsrVars}}>
<nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',height:60,background:T.nav,borderBottom:`1px solid ${T.border}`,flexShrink:0}}>
<div style={{display:'flex',alignItems:'center',gap:12}}>
<div style={{width:36,height:36,borderRadius:9,background:themeMode==='dark'?'#0D1225':'#fff',border:`1px solid ${T.border}`,display:'flex',alignItems:'center',justifyContent:'center'}}>{repoHeaderLogo?<img src={repoHeaderLogo} alt="Logo" style={{height:22,width:'auto',objectFit:'contain'}}/>:<I.Report/>}</div>
<div style={{fontSize:15,fontWeight:800,color:T.text}}>Daily Status Report</div>
</div>
</nav>
<SuccessScreen T={T} date={dateField} onNewReport={resetForm}/>
</div>
);
}

// DSR Form
return (
<div ref={rootRef} className="dsr-root"
style={{display:'flex',flexDirection:'column',width:'100%',height:'100vh',background:T.bg,fontFamily:'Inter,Segoe UI,sans-serif',overflow:'hidden',position:'relative',...dsrVars}}>

{/* NAV */}
<nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 22px',height:64,background:T.nav,borderBottom:`1.5px solid ${T.border}`,flexShrink:0,zIndex:10,backdropFilter:'blur(14px)',gap:16}}>
{/* Brand */}
<div style={{display:'flex',alignItems:'center',gap:12}}>
<div style={{width:40,height:40,borderRadius:10,background:themeMode==='dark'?'#0D1225':'#fff',border:`1.5px solid ${T.border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:themeMode==='dark'?'0 4px 14px rgba(0,0,0,0.4)':'0 4px 14px rgba(15,23,42,0.07)'}}>{repoHeaderLogo?<img src={repoHeaderLogo} alt="Logo" style={{height:24,width:'auto',objectFit:'contain'}}/>:<I.Report/>}</div>
<div><div style={{fontSize:15,fontWeight:800,color:T.text,letterSpacing:'-0.02em',lineHeight:1.1}}>Daily Status Report</div><div style={{fontSize:11,color:T.textMuted,fontWeight:500}}>Trident SQA M365</div></div>
</div>
{/* Centre */}
<div style={{display:'flex',alignItems:'center',gap:10,flex:1,justifyContent:'center'}}>
{!loadingUsers&&allUsers.length===0&&<div style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(251,146,60,0.12)',border:'1.5px solid rgba(251,146,60,0.3)',borderRadius:22,padding:'4px 13px',fontSize:12,fontWeight:600,color:'#ea580c'}}>⚠ No users loaded</div>}
</div>
{/* Right */}
<div style={{display:'flex',alignItems:'center',gap:8}}>
{/* Tasks toggle */}
<button onClick={()=>setShowPanel(p=>!p)} style={{display:'inline-flex',alignItems:'center',gap:7,background:showPanel?T.accentMuted:T.inputBg,color:showPanel?T.accentText:T.textSub,border:`1.5px solid ${showPanel||tasks.length>0?T.accentBorder:T.borderInput}`,borderRadius:9,padding:'8px 14px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Inter,sans-serif',transition:'all 0.13s'}}>
<I.Task/> Tasks{tasks.length>0&&<span style={{background:T.accent,color:'#fff',fontSize:11,fontWeight:800,minWidth:20,height:20,padding:'2px 6px',borderRadius:99,display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{tasks.length}</span>}
</button>
{isHR&&<button onClick={()=>setAppView('dashboard')} style={{display:'inline-flex',alignItems:'center',gap:7,background:'linear-gradient(135deg,#312E81,#7C3AED)',color:'#fff',border:'none',borderRadius:9,padding:'8px 16px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Inter,sans-serif',boxShadow:'0 4px 16px rgba(79,70,229,0.4)',transition:'all 0.15s'}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.opacity='0.9';}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.opacity='1';}}><I.Dashboard/> Dashboard</button>}
{/* Date */}
<div style={{display:'flex',alignItems:'center',gap:7,background:T.accentMuted,border:`1.5px solid ${T.accentBorder}`,borderRadius:9,padding:'6px 12px',fontSize:13,color:T.accentText,fontWeight:600}}>
<I.Calendar/><input type="date" value={dateField} max={todayStr()} onChange={e=>{setDateField(e.target.value);if(e.target.value>todayStr())setErrors(ev=>({...ev,date:'Future dates not allowed.'}));else clrErr('date');}} style={{...inputStyle,background:'transparent',border:'none',color:T.accentText,padding:0,fontSize:13,fontWeight:600,cursor:'pointer',colorScheme:themeMode==='dark'?'dark':'light' as any}}/>
</div>
<button className="dsr-icon-btn" title={themeMode==='dark'?'Light mode':'Dark mode'} style={iconBtnStyle()} onClick={()=>setThemeMode(m=>m==='dark'?'light':'dark')}>{themeMode==='dark'?<I.Sun/>:<I.Moon/>}</button>
<button className="dsr-icon-btn" title={isFullscreen?'Exit fullscreen':'Fullscreen'} style={iconBtnStyle(isFullscreen)} onClick={toggleFullscreen}>{isFullscreen?<I.ExitFull/>:<I.Fullscreen/>}</button>
</div>
</nav>

{/* MAIN */}
<div style={{display:'flex',flex:1,minHeight:0,overflow:'hidden'}}>
{/* FORM */}
<div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0,overflowY:'auto',padding:'clamp(20px,3vw,40px)',gap:24}}>
{/* Alerts */}
{sendState==='sending'&&<div style={{display:'flex',alignItems:'center',gap:12,background:T.accentMuted,border:`1.5px solid ${T.accentBorder}`,borderRadius:10,padding:'14px 18px',animation:'dsr-fadeIn 0.2s ease'}}><I.Spinner color={T.accentText}/><span style={{fontSize:15,color:T.accentText,fontWeight:700}}>Sending your report…</span></div>}
{globalError&&<div style={{display:'flex',alignItems:'flex-start',gap:12,background:T.dangerMuted,border:`1.5px solid ${T.dangerBorder}`,borderRadius:10,padding:'14px 18px'}}><span style={{fontSize:16}}>⚠</span><span style={{fontSize:14,color:T.dangerText,fontWeight:600}}>{globalError}</span></div>}
{draftNotice&&<div style={{display:'flex',alignItems:'center',gap:10,background:T.accentMuted,border:`1.5px solid ${T.accentBorder}`,borderRadius:10,padding:'12px 18px',color:T.accentText,fontSize:14,fontWeight:700,animation:'dsr-fadeIn 0.2s ease'}}>{draftNotice}</div>}
{errors.date&&<div style={{display:'flex',alignItems:'center',gap:8,background:T.dangerMuted,border:`1.5px solid ${T.dangerBorder}`,borderRadius:8,padding:'10px 16px',color:T.dangerText,fontSize:13,fontWeight:600}}>⚠ {errors.date}</div>}

{/* Recipients card */}
<div style={{background:T.surfaceCard,border:`1.5px solid ${T.border}`,borderRadius:14,padding:'22px 24px',boxShadow:themeMode==='dark'?'0 8px 32px rgba(0,0,0,0.22)':'0 4px 24px rgba(15,23,42,0.06)'}}>
<div style={{fontSize:12,fontWeight:700,color:T.textMuted,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:18,display:'flex',alignItems:'center',gap:8}}><I.Mail/> Recipients</div>
<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:20}}>
<PeoplePicker T={T} label="To" required allUsers={allUsers} selected={toUsers} onChange={u=>{setToUsers(u);if(u.length)clrErr('to');}} placeholder="Search people…" hasError={!!errors.to} errorMsg={errors.to} loadingUsers={loadingUsers}/>
<PeoplePicker T={T} label="CC" required allUsers={allUsers} selected={ccUsers} onChange={u=>{setCcUsers(u);if(u.length)clrErr('cc');}} placeholder="Search people…" hasError={!!errors.cc} errorMsg={errors.cc} loadingUsers={loadingUsers}/>
</div>
</div>

{/* Editor card */}
<div style={{background:T.surfaceCard,border:`1.5px solid ${T.border}`,borderRadius:14,padding:'22px 24px',boxShadow:themeMode==='dark'?'0 8px 32px rgba(0,0,0,0.22)':'0 4px 24px rgba(15,23,42,0.06)'}}>
<div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:14,display:'flex',alignItems:'center',gap:6}}>Daily Status Update <span style={{color:T.danger}}>*</span></div>
<RichEditor T={T} value={body} onChange={v=>{setBody(v);if(stripHtml(v))clrErr('body');}} hasError={!!errors.body} placeholder="Write your daily status update here…" minHeight={360} toolbarEnd={attachToolbar}/>
<input ref={fileInputRef} type="file" multiple style={{display:'none'}} onChange={e=>{if(!e.target.files)return;const next:File[]=[];for(let i=0;i<e.target.files.length;i++)next.push(e.target.files.item(i) as File);setAttachments(prev=>prev.concat(next.filter(f=>!prev.some(p=>p.name===f.name))));}}/>
{errors.body&&<div style={{fontSize:12,color:T.dangerText,marginTop:8,fontWeight:600}}>⚠ {errors.body}</div>}
</div>

{/* Signature + Actions card */}
<div style={{background:T.surfaceCard,border:`1.5px solid ${T.border}`,borderRadius:14,padding:'22px 24px',boxShadow:themeMode==='dark'?'0 8px 32px rgba(0,0,0,0.22)':'0 4px 24px rgba(15,23,42,0.06)',display:'flex',flexDirection:'column',gap:18}}>
{/* Signature row */}
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}>
<div style={{fontSize:13,fontWeight:700,color:T.text,display:'flex',alignItems:'center',gap:8}}><I.Sig/> Email Signature</div>
<button className="dsr-icon-btn" title={signature&&stripHtml(signature)?'Edit signature':'Add signature'} style={iconBtnStyle(!!(signature&&stripHtml(signature)))} onClick={()=>setShowSigEditor(true)}><I.Pencil/></button>
</div>
<button onClick={()=>setShowSigEditor(true)} style={{minHeight:80,width:'100%',textAlign:'left',background:T.inputBg,color:T.textSub,border:`1.5px dashed ${T.borderInput}`,borderRadius:9,padding:'14px 18px',fontSize:14,lineHeight:1.7,fontFamily:'Inter,sans-serif',cursor:'pointer',overflow:'hidden',transition:'border-color 0.15s'}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor=T.accentBorder;}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor=T.borderInput;}}>
{signature&&stripHtml(signature)?<span style={{display:'block',color:T.text,maxHeight:100,overflow:'hidden'}} dangerouslySetInnerHTML={{__html:signature}}/>:<span style={{color:T.textMuted,fontSize:13}}>Click to add your email signature…</span>}
</button>
{/* Actions row */}
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',paddingTop:4,borderTop:`1px solid ${T.border}`}}>
<button onClick={saveDraft} style={{display:'inline-flex',alignItems:'center',gap:7,height:44,padding:'0 22px',background:T.inputBg,color:T.accentText,border:`1.5px solid ${T.accentBorder}`,borderRadius:9,fontSize:14,fontWeight:700,fontFamily:'Inter,sans-serif',cursor:'pointer',transition:'all 0.13s'}} onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background=T.accentMuted;}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background=T.inputBg;}}>Save Draft</button>
<button disabled={sending} onClick={sendMail} style={{display:'inline-flex',alignItems:'center',gap:10,height:46,padding:'0 32px',cursor:sending?'not-allowed':'pointer',background:sending?T.accentMuted:T.accent,color:sending?T.accentText:'#fff',border:'none',borderRadius:9,fontSize:15,fontWeight:800,fontFamily:'Inter,sans-serif',letterSpacing:'-0.01em',transition:'all 0.15s',opacity:sending?0.7:1,boxShadow:sending?'none':`0 6px 24px ${T.accentBorder}`}} onMouseEnter={e=>{if(!sending)(e.currentTarget as HTMLElement).style.background=T.accentHov;}} onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background=sending?T.accentMuted:T.accent;}}>
{sending?<><I.Spinner color={T.accentText}/> Sending…</>:<><I.Send/> Send Report</>}
</button>
</div>
</div>
</div>

{/* TASK PANEL */}
{showPanel&&(<aside style={{width:340,flexShrink:0,background:T.taskPanel,borderLeft:`1.5px solid ${T.border}`,display:'flex',flexDirection:'column',overflow:'hidden',animation:'dsr-slideR 0.22s ease'}}>
<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 18px',borderBottom:`1.5px solid ${T.border}`,flexShrink:0}}>
<div style={{fontSize:14,fontWeight:700,color:T.text,display:'flex',alignItems:'center',gap:10}}><I.Task/> Tasks{tasks.length>0&&<span style={{background:T.accent,color:'#fff',fontSize:11,fontWeight:700,padding:'2px 10px',borderRadius:12}}>{tasks.length}</span>}</div>
<button onClick={()=>setShowPanel(false)} style={{background:'none',border:'none',cursor:'pointer',color:T.textMuted,fontSize:20,padding:'2px 6px',lineHeight:1,borderRadius:6}}>×</button>
</div>
<div style={{flex:1,overflowY:'auto',padding:16,display:'flex',flexDirection:'column',gap:12}}>
<TaskPanelContent T={T} tasks={tasks} onAdd={t=>setTasks(prev=>[...prev,t])} onDelete={id=>setTasks(prev=>prev.filter(t=>t.id!==id))}/>
</div>
</aside>)}
</div>

{showSigEditor&&<SignatureModal T={T} initial={signature} onSave={saveSignature} onClose={()=>setShowSigEditor(false)}/>}
</div>
);
};

export default HelloWorld;