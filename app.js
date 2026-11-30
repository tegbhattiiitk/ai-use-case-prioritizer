import { recommend } from './lib/prioritize.js';
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cls = { pilot: 'good', defer: 'warn', investigate: 'bad' };
const KEYS = ['value', 'feasibility', 'cost', 'risk'];
let d;

function render(res) {
  $('app').innerHTML = `<section><h2>Weights and budget (editable)</h2>
  ${KEYS.map((k) => `<label>${k} <input type="number" step="0.1" min="0" id="w-${k}" value="${d.weights[k]}" style="width:70px"></label> `).join('')}
  <label>budget $ <input type="number" id="budget" value="${d.budget}" style="width:100px"></label> <button id="run">Recalculate</button>
  <p class="note">A higher cost weight penalizes expensive proposals. Scores are relative, not dollars.</p></section>
  <section><h2>Recommendations</h2><table><thead><tr><th>Proposal</th><th>Value</th><th>Feasibility</th><th>Cost</th><th>Risk</th><th>Approved data</th><th>Score</th><th>Recommendation</th></tr></thead><tbody>
  ${res.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.value}</td><td>${r.feasibility}</td><td>$${r.costUsd.toLocaleString()}</td><td>${r.risk}</td><td>${r.dataApproved ? 'yes' : 'no'}</td><td>${r.score}</td>
  <td><span class="pill ${cls[r.recommendation]}">${r.recommendation}</span><br><span class="note">${esc(r.reason)}</span></td></tr>`).join('')}</tbody></table></section>`;
  $('run').onclick = () => {
    d = { ...d, weights: Object.fromEntries(KEYS.map((k) => [k, Number($('w-' + k).value)])), budget: Number($('budget').value) };
    render(recommend(d.proposals, d.weights, d.budget));
  };
}

fetch('sample-data/proposals.json').then((r) => r.json()).then((x) => {
  d = x;
  $('sub').textContent = 'Four fictional AI proposals. Change the weights or budget and see whether the top eligible pilot changes.';
  render(recommend(d.proposals, d.weights, d.budget));
}).catch((e) => { $('sub').textContent = 'Failed to load: ' + e.message; });
