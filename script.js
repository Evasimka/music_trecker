const beforeSlider = document.getElementById('before');
const afterSlider = document.getElementById('after');
const beforeVal = document.getElementById('beforeVal');
const afterVal = document.getElementById('afterVal');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const statsDiv = document.getElementById('stats');
let chartInstance = null;

beforeSlider.addEventListener('input', () => beforeVal.textContent = beforeSlider.value);
afterSlider.addEventListener('input', () => afterVal.textContent = afterSlider.value);

saveBtn.addEventListener('click', () => {
  const entry = {
    before: +beforeSlider.value,
    after: +afterSlider.value,
    genre: document.getElementById('genre').value,
    task: document.getElementById('task').value,
    date: new Date().toLocaleString('ru-RU')
  };

  const data = getData();
  data.push(entry);
  localStorage.setItem('musicTracker', JSON.stringify(data));

  beforeSlider.value = 5; afterSlider.value = 5;
  beforeVal.textContent = 5; afterVal.textContent = 5;

  render();
});

clearBtn.addEventListener('click', () => {
  if (confirm('Удалить все записи?')) {
    localStorage.removeItem('musicTracker');
    render();
  }
});

function getData() {
  return JSON.parse(localStorage.getItem('musicTracker') || '[]');
}

function render() {
  const data = getData();

  if (data.length === 0) {
    statsDiv.textContent = 'Пока нет записей. Добавьте первую!';
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    return;
  }

  const avgDelta = data.reduce((s, e) => s + (e.after - e.before), 0) / data.length;
  const best = data.reduce((a, b) => (b.after - b.before) > (a.after - a.before) ? b : a);
  const worst = data.reduce((a, b) => (b.after - b.before) < (a.after - a.before) ? b : a);

  statsDiv.innerHTML = `
    <b>Всего записей:</b> ${data.length}<br>
    <b>Средний прирост настроения:</b> ${avgDelta > 0 ? '+' : ''}${avgDelta.toFixed(2)}<br>
    <b>Лучший эффект:</b> ${best.genre} (${best.task}, ${best.after - best.before > 0 ? '+' : ''}${best.after - best.before})<br>
    <b>Худший эффект:</b> ${worst.genre} (${worst.task}, ${worst.after - worst.before})<br>
    <b>Самая частая задача:</b> ${mostFrequent(data.map(e => e.task))}
  `;

  const genres = {};
  data.forEach(e => {
    if (!genres[e.genre]) genres[e.genre] = { sum: 0, count: 0 };
    genres[e.genre].sum += (e.after - e.before);
    genres[e.genre].count++;
  });
  const labels = Object.keys(genres);
  const values = labels.map(g => +(genres[g].sum / genres[g].count).toFixed(2));

  const ctx = document.getElementById('chart').getContext('2d');
  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Средний прирост настроения',
        data: values,
        backgroundColor: values.map(v => v >= 0 ? '#667eea' : '#e74c3c')
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'Прирост настроения по жанрам' }
      },
      scales: { y: { beginAtZero: true } }
    }
  });
}

function mostFrequent(arr) {
  const counts = {};
  arr.forEach(x => counts[x] = (counts[x] || 0) + 1);
  return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
}

render();
