import { calculate, DEFAULTS, LIMITS } from './calculator.js';

const form = document.querySelector('#calculator');
const keys = Object.keys(DEFAULTS);
const number = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 0 });
const text = (id, value) => { document.getElementById(id).textContent = value; };
const abs = value => Math.abs(value) > 0 && Math.abs(value) < 0.05 ? '0.1未満' : number.format(Math.abs(value));
const positive = value => value > 0 && value < 0.05 ? '0.1未満' : number.format(value);
let statusTimer;

function update() {
  const values = {};
  let valid = true;
  for (const key of keys) {
    const input = form.elements[key];
    const value = input.valueAsNumber;
    const isTime = key.endsWith('Minutes');
    let error = '';
    if (input.validity.badInput) error = '数値で入力してください。';
    else if (input.value === '') error = '数値を入力してください。';
    else if (!Number.isFinite(value) || (isTime ? value < 0 : value <= 0) || value > LIMITS[key]) error = isTime ? '0〜100,000分で入力してください。' : '1〜100,000,000円で入力してください。';
    else if (input.validity.stepMismatch) error = isTime ? '小数第1位までで入力してください。' : '金額は整数で入力してください。';
    text(`${key}-error`, error);
    input.setAttribute('aria-invalid', String(Boolean(error)));
    valid = valid && !error;
    values[key] = value;
  }
  document.querySelectorAll('[data-target]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.target) === values.target)));
  document.getElementById('invalid-notice').hidden = valid;
  document.getElementById('result-content').hidden = !valid;
  clearTimeout(statusTimer);
  if (!valid) {
    statusTimer = setTimeout(() => text('live-status', '入力内容を確認してください。結果を一時的に非表示にしました。'), 400);
    return;
  }
  const result = calculate(values);
  const countDirection = result.countSaved > 0 ? '削減' : result.countSaved < 0 ? '増加' : '変化なし';
  const targetAmount = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 4 }).format(values.target / 10000);
  text('target-caption', `同じ${targetAmount}万円を稼ぐなら…`);
  text('count-label', result.countSaved === 0 ? '毎月売る個数は今と同じ' : '今より毎月');
  text('count-delta', integer.format(Math.abs(result.countSaved)));
  text('count-direction', result.countSaved > 0 ? 'も少なく売ればOK！' : result.countSaved < 0 ? '多く売る必要があります' : 'の差です');
  text('rate-badge', result.countSaved > 0 ? `売る個数が${abs(result.countRate)}％も減る！` : result.countSaved < 0 ? `売る個数が${abs(result.countRate)}％増える` : '売る個数は変わりません');
  text('count-path', `${integer.format(result.before.count)}個 → ${integer.format(result.after.count)}個 / 月`);
  const timeDirection = result.hoursSaved > 0 ? '削減' : result.hoursSaved < 0 ? '増加' : '変化なし';
  text('month-label', result.hoursSaved > 0 ? '毎月これだけ時間が浮く！' : result.hoursSaved < 0 ? '毎月これだけ時間が増える' : '毎月の働く時間は同じ');
  text('annual-label', result.hoursSaved > 0 ? '1年間ならこんなに！' : result.hoursSaved < 0 ? '1年間で増える時間' : '1年間の働く時間も同じ');
  text('month-hours', abs(result.hoursSaved));
  text('annual-hours', abs(result.annualHoursSaved));
  text('month-days', `24時間換算で${abs(result.hoursSaved / 24)}日分`);
  text('annual-days', `24時間換算で${abs(result.annualHoursSaved / 24)}日分`);
  text('hourly-ratio', result.hourlyRatio === null ? 'せどり時給の改善倍率は計算できません' : result.hourlyRatio === 1 ? 'せどり時給は今と同じ（1倍）' : result.hourlyRatio > 1 ? `せどり時給は今の${positive(result.hourlyRatio)}倍に！` : `せどり時給は今の${positive(result.hourlyRatio)}倍に下がります`);
  document.getElementById('hourly-note').hidden = result.hourlyRatio !== null;
  text('month-direction', `作業時間 ${timeDirection}`);
  for (const side of ['before', 'after']) {
    const data = result[side];
    text(`${side}-count`, integer.format(data.count));
    text(`${side}-daily`, positive(data.daily));
    text(`${side}-hours`, positive(data.hours));
    text(`${side}-hourly`, data.hourly === null ? '計算できません' : positive(data.hourly));
    document.getElementById(`${side}-hourly-unit`).hidden = data.hourly === null;
    text(`${side}-bar-value`, integer.format(data.count));
    document.getElementById(`${side}-bar`).style.width = `${data.count / Math.max(result.before.count, result.after.count) * 100}%`;
  }
  statusTimer = setTimeout(() => text('live-status', `計算結果。売る個数は月${integer.format(Math.abs(result.countSaved))}個${countDirection}。作業時間は月${abs(result.hoursSaved)}時間${timeDirection}。`), 400);
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', update);
form.addEventListener('reset', () => { setTimeout(update, 0); });
document.querySelectorAll('[data-target]').forEach(button => button.addEventListener('click', () => { form.elements.target.value = button.dataset.target; update(); }));
update();
