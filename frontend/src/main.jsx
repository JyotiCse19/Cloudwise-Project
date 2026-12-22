import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [token, setToken] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(path, e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const r = await fetch(API + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      data.token ? setToken(data.token) : setResult(data);
    } catch (x) { setError(x.message); }
    setBusy(false);
  }
  const field = (label, name, type = 'number', value) =>
    <label key={name}>{label}<input name={name} type={type} min="0" defaultValue={value} required /></label>;

  return <main>
    <h1>CloudWise</h1>
    <p>Find the cloud service model for your app and compare estimated monthly costs.</p>
    {!token ? <form key="login" onSubmit={e => send('/api/login', e)}>
      {field('Email', 'email', 'email')}{field('Password', 'password', 'password')}
      <button disabled={busy}>Log in</button>
    </form> : <form key="advise" onSubmit={e => send('/api/advise', e)}>
      {field('Monthly users', 'users', 'number', 500)}
      {field('Storage (GB)', 'storage', 'number', 10)}
      {field('Monthly budget (USD)', 'budget', 'number', 50)}
      <label>How much server control do you need?
        <select name="control" defaultValue="some"><option value="none">None</option><option value="some">Some</option><option value="full">Full</option></select>
      </label>
      <button disabled={busy}>Get advice</button>
    </form>}
    {error && <p role="alert">{error}</p>}
    {result && <section>
      <h2>Use {result.model}</h2><p>{result.reason}</p>
      <table><tbody>{result.costs.map(c => <tr key={c.provider}>
        <th>{c.provider}</th><td>${c.monthly}/month</td><td>{c.withinBudget ? 'Within budget' : 'Over budget'}</td>
      </tr>)}</tbody></table>
      <p>Estimates use sample rates. Check each provider’s pricing calculator.</p>
      <a download="cloudwise-report.txt" href={'data:text/plain,' + encodeURIComponent(result.report)}>Download report</a>
    </section>}
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
