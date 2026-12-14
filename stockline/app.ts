import {forecast, safety, type Scenario} from './model.js';

const byId = (id: string) => document.getElementById(id)!;
const input = (id: string) => byId(id) as HTMLInputElement;
const chart = byId('chart');
const products: Record<string, [number, number]> = {
  lamp: [160, 8], vase: [96, 12], tray: [225, 6]
};
const tabs = document.querySelectorAll<HTMLButtonElement>('[data-days]');
let days = 30;
const pad = 33;
const width = () => Math.max(100, chart.clientWidth - pad - 10);

function render() {
  const [opening] = products[input('sku').value];
  const scenario: Scenario = {
    opening, days, demand: +input('rate').value,
    arrival: +input('arrival').value, quantity: +input('quantity').value,
    enabled: input('order').checked
  };
  const {demand, arrival, quantity, enabled} = scenario;
  const plan = forecast(scenario);
  const baseline = forecast({...scenario, enabled: false});
  input('cursor').max = String(days);
  const day = Math.min(days, +input('cursor').value);
  const point = plan.points[day];
  byId('shipment').hidden = !enabled;
  byId('meta').textContent = opening + ' units on hand · Safety level ' + safety;
  byId('units').textContent = demand + ' units';
  byId('eta').textContent = arrival + (arrival > days ? ' · after forecast' : '');
  byId('amount').textContent = quantity + ' units';
  byId('inspect').textContent = 'Day ' + day + ' · ' + point.stock + ' units · ' + point.lost + ' lost';
  input('cursor').setAttribute('aria-valuetext', byId('inspect').textContent!);
  tabs.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.days! === days)));
  const metric = (label: string, value: string | number, risk: boolean) =>
    `<div>${label}<strong class="${risk ? 'risk' : ''}">${value}</strong></div>`;
  byId('summary').innerHTML = '<div class="stats">' +
    metric('Closing stock', plan.closing, plan.closing < safety) +
    metric('First below 30', plan.firstRisk === undefined ? 'Never' : 'Day ' + plan.firstRisk, plan.firstRisk !== undefined) +
    metric('Lost units', plan.lost, plan.lost > 0) + '</div>';

  const w = width(), h = chart.clientHeight - 49;
  const max = Math.ceil(Math.max(...plan.points.map(p => p.stock)) / 40) * 40;
  const x = (d: number) => pad + w * d / days;
  const y = (v: number) => 20 + h * (1 - v / max);
  const path = (series: typeof plan.points) => series.map(p => x(p.day) + ',' + y(p.stock)).join(' ');
  const grid = [0,1,2,3,4].map(i => {
    const v = i * max / 4;
    return `<path d="M${pad} ${y(v)}h${w}" stroke="#e6ebf3"/><text x="0" y="${y(v)+4}">${v}</text>`;
  }).join('');
  const marks = Array.from({length: days === 14 ? 8 : 7}, (_,i) => i*(days === 14 ? 2 : 5))
    .map(d => `<text text-anchor="middle" x="${x(d)}" y="${h+42}">${d}</text>`).join('');
  const flag = enabled && arrival <= days && quantity > 0 ?
    `<path d="M${x(arrival)} 17V${y(0)}" stroke="#6389ff" stroke-dasharray="3 3"/>
     <text fill="#204bcd" text-anchor="${arrival > days/2 ? 'end' : 'start'}" x="${x(arrival)}" y="11">+${quantity} · Day ${arrival}</text>` : '';
  chart.innerHTML = `<svg role="img" aria-label="Daily stock over ${days} days. Use Inspect day below for values." fill="#5f718b" font-size="11">
    <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#3768ff" stop-opacity=".22"/><stop offset="1" stop-color="#3768ff" stop-opacity=".02"/></linearGradient></defs>
    ${grid}${marks}
    <polygon fill="url(#fade)" points="${x(0)},${y(0)} ${path(plan.points)} ${x(days)},${y(0)}"/>
    <path d="M${pad} ${y(safety)}h${w}" stroke="#c66317" stroke-width="2" stroke-dasharray="2 4"/>
    <polyline points="${path(baseline.points)}" fill="none" stroke="#8392aa" stroke-width="2" stroke-dasharray="5 4"/>
    ${flag}
    <polyline points="${path(plan.points)}" fill="none" stroke="#2354ec" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${x(day)} ${y(point.stock)}V${y(0)}" stroke="#162338"/>
    <circle cx="${x(day)}" cy="${y(point.stock)}" r="5" fill="#2354ec" stroke="white" stroke-width="2"/>
  </svg>`;
}

function inspect(e: PointerEvent) {
  const fraction = (e.clientX - chart.getBoundingClientRect().left - pad) / width();
  input('cursor').value = String(Math.round(days * fraction));
  render();
}
chart.onpointerdown = inspect;
chart.onpointermove = e => { if (e.pointerType === 'mouse') inspect(e); };
tabs.forEach(b => b.onclick = () => { days = Number(b.dataset.days); render(); });
document.querySelectorAll('input').forEach(el => el.oninput = render);
input('sku').onchange = () => {
  input('rate').value = String(products[input('sku').value][1]);
  render();
};
byId('reset').onclick = () => {
  days = 30;
  input('sku').value = 'lamp';
  input('order').checked = true;
  for (const id of ['cursor','rate','arrival','quantity']) input(id).value = input(id).defaultValue;
  render();
};
new ResizeObserver(render).observe(chart);
render();
