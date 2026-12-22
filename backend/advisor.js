// Illustrative rates in USD per month, NOT provider quotes. Check official pricing calculators.
const RATES = [
  { provider: 'AWS', per1000: 9, perGB: 0.025 },
  { provider: 'Azure', per1000: 9.5, perGB: 0.022 },
  { provider: 'Google Cloud', per1000: 8.5, perGB: 0.023 }
];
const BASE = { SaaS: 15, Serverless: 0, PaaS: 10, IaaS: 20 };

export function advise({ users, storage, budget, control }) {
  let model, reason;
  if (control === 'full') [model, reason] = ['IaaS', 'You want to manage the operating system and servers yourself.'];
  else if (control === 'none') [model, reason] = ['SaaS', 'You want ready-made software with nothing to maintain.'];
  else if (users < 1000) [model, reason] = ['Serverless', 'Low traffic suits paying only for what you use.'];
  else [model, reason] = ['PaaS', 'You can deploy your code while the platform runs the servers.'];
  const costs = RATES.map(r => {
    const monthly = +(BASE[model] + users / 1000 * r.per1000 + storage * r.perGB).toFixed(2);
    return { provider: r.provider, monthly, withinBudget: monthly <= budget };
  }).sort((a, b) => a.monthly - b.monthly);
  return { model, reason, costs };
}
