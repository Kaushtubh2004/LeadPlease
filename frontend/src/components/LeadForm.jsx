import { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitLead } from '../lib/api.js';

const EMPTY = { fullName: '', email: '', phone: '', company: '', requirement: '' };

const inputCls =
  'w-full rounded-xl border border-line bg-surface/60 px-3.5 py-2.5 text-text-hi ' +
  'placeholder:text-text-lo/50 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30';

function priorityChip(p) {
  if (p === 'High') return 'bg-accent/15 text-accent';
  if (p === 'Low') return 'bg-surface-2 text-text-lo';
  return 'bg-positive/15 text-positive';
}

function Field({ label, optional, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-text-lo">
        {label}
        {optional && <span className="ml-1 text-text-lo/60">(optional)</span>}
      </span>
      {children}
    </label>
  );
}

function Step({ n, children }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full border border-line bg-surface-2 text-xs font-semibold text-accent">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}

export default function LeadForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit() {
    if (status === 'submitting') return;
    setStatus('submitting');
    setError('');
    try {
      const data = await submitLead(form);
      setResult(data.lead);
      setStatus('success');
      setForm(EMPTY);
    } catch (err) {
      const msg =
        err?.response?.data?.errors?.join(' ') ||
        'Couldn’t send that just now. Check your details and try again.';
      setError(msg);
      setStatus('error');
    }
  }

  if (status === 'success' && result) {
    return (
      <div className="mx-auto max-w-xl pt-10">
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-positive/15 text-positive">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold">You’re in.</h2>
          <p className="mt-2 text-text-lo">
            We’ve emailed <span className="text-text-hi">{result.email}</span> with the details. Check your inbox.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-text-lo">
              Category · <span className="text-text-hi">{result.category}</span>
            </span>
            <span className={`rounded-full px-3 py-1 ${priorityChip(result.priority)}`}>
              {result.priority} priority
            </span>
          </div>
          {!result.emailSent && (
            <p className="mx-auto mt-4 max-w-sm rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-accent">
              Saved your details, but the confirmation email didn’t go out — check the SMTP settings in the backend.
            </p>
          )}
          <button
            onClick={() => {
              setStatus('idle');
              setResult(null);
            }}
            className="mt-7 text-sm font-medium text-accent hover:text-accent-deep"
          >
            Submit another →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 pt-6 lg:grid-cols-2 lg:gap-16">
      <div className="lg:pt-10">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium uppercase tracking-wider text-accent">
          Lead capture
        </p>
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Tell us what you
          <br />
          need building.
        </h1>
        <p className="mt-4 max-w-md text-text-lo">
          Drop your details and we’ll get straight back to you. Every request is logged,
          auto-acknowledged by email, and tracked end to end.
        </p>
        <ol className="mt-8 space-y-3 text-sm text-text-lo">
          <Step n="1">You submit the form</Step>
          <Step n="2">We send you a personalized email instantly</Step>
          <Step n="3">Our team picks it up from the dashboard</Step>
        </ol>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="space-y-4">
          <Field label="Full name">
            <input className={inputCls} value={form.fullName} onChange={update('fullName')} placeholder="Rahul Sharma" autoComplete="name" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email address">
              <input type="email" className={inputCls} value={form.email} onChange={update('email')} placeholder="rahul@gmail.com" autoComplete="email" />
            </Field>
            <Field label="Phone number">
              <input className={inputCls} value={form.phone} onChange={update('phone')} placeholder="9876543210" autoComplete="tel" />
            </Field>
          </div>

          <Field label="Company name" optional>
            <input className={inputCls} value={form.company} onChange={update('company')} placeholder="ABC Pvt Ltd" autoComplete="organization" />
          </Field>

          <Field label="Requirement">
            <textarea rows={4} className={`${inputCls} resize-none`} value={form.requirement} onChange={update('requirement')} placeholder="e.g. I need a chatbot for my website" />
          </Field>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={status === 'submitting'}
            className="w-full rounded-xl bg-accent px-4 py-3 font-semibold text-ink transition hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60"
          >
            {status === 'submitting' ? 'Sending…' : 'Send my details'}
          </button>

          <p className="text-center text-xs text-text-lo/70">
            Team member?{' '}
            <Link to="/dashboard" className="text-text-lo underline-offset-2 hover:text-text-hi hover:underline">
              Open the dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
