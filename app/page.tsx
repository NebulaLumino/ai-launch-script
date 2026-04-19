'use client';
import { useState } from 'react';

const ACCENT = 'border-orange-500';
const ACCENT_TEXT = 'text-orange-400';
const ACCENT_BG = 'bg-orange-500';
const ACCENT_HOVER = 'hover:bg-orange-600';

export default function Page() {
  const [form, setForm] = useState({
    launchVehicle: '', payloadMass: '', targetOrbit: '', launchSite: '',
    launchDateTime: '', weatherConstraint: '', abortMode: ''
  });
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.launchVehicle || !form.targetOrbit || !form.launchSite) {
      setError('Please fill in Launch Vehicle, Target Orbit, and Launch Site.');
      return;
    }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form })
      });
      const data = await res.json();
      setOutput(data.output || data.error || 'No output received.');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-orange-400 mb-2">🚀 AI Rocket Launch Countdown Script & Contingency Plan Generator</h1>
          <p className="text-gray-400">Generate detailed launch countdown scripts and contingency plans for rocket missions.</p>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'launchVehicle', label: 'Launch Vehicle', placeholder: 'Falcon 9 Block 5, SLS Block 2' },
              { key: 'payloadMass', label: 'Payload Mass (kg)', placeholder: '5600' },
              { key: 'targetOrbit', label: 'Target Orbit', placeholder: 'LEO 400km, GTO, SSO 500km' },
              { key: 'launchSite', label: 'Launch Site', placeholder: 'KSC LC-39A, Vandenberg SLC-4E' },
              { key: 'launchDateTime', label: 'Launch Date & Time (UTC)', placeholder: '2026-07-15 18:30 UTC' },
              { key: 'weatherConstraint', label: 'Weather Constraints', placeholder: 'Wind < 10m/s, no lightning, ceiling > 3km' },
              { key: 'abortMode', label: 'Abort Mode Preference', placeholder: 'RTLS (Return to Launch Site), AOS (Abort to Orbit)' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
                <input
                  type="text" value={form[key as keyof typeof form]}
                  onChange={e => update(key, e.target.value)}
                  placeholder={placeholder}
                  className={`w-full bg-gray-800 border ${ACCENT} rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500`}
                />
              </div>
            ))}
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={handleSubmit} disabled={loading}
            className={`px-6 py-3 ${ACCENT_BG} ${ACCENT_HOVER} text-black font-semibold rounded-lg transition-colors disabled:opacity-50`}>
            {loading ? 'Generating Script...' : 'Generate Launch Countdown Script'}
          </button>
          {output && (
            <div className="bg-gray-900 border border-orange-700 rounded-xl p-6">
              <h2 className={`text-lg font-semibold ${ACCENT_TEXT} mb-4`}>Launch Countdown Script & Contingency Plan</h2>
              <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">{output}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}