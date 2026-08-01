import { useEffect, useState } from 'react';

type HealthStatus = 'checking' | 'online' | 'offline';

function App() {
  const [status, setStatus] = useState<HealthStatus>('checking');

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

    fetch(`${apiUrl}/api/health`)
      .then((res) => (res.ok ? setStatus('online') : setStatus('offline')))
      .catch(() => setStatus('offline'));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Rubik's AI</h1>
      <p className="text-slate-400 max-w-md">
        Stage 1 — Project Foundation. Frontend is running. Next up: the cube
        engine (Stage 2).
      </p>
      <div className="flex items-center gap-2 text-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            status === 'online'
              ? 'bg-emerald-500'
              : status === 'offline'
                ? 'bg-red-500'
                : 'bg-amber-500'
          }`}
        />
        <span className="text-slate-400">
          Backend: {status === 'checking' ? 'checking…' : status}
        </span>
      </div>
    </div>
  );
}

export default App;
