/* =========================================
   KONFIGURASI API
========================================= */

const API_URL = '/api';
const DEFAULT_INPUT_NAME = 'Bendahara OSIS';
const THEME_STORAGE_KEY = 'osis-finance-theme';
const INPUT_NAME_STORAGE_KEY = 'osis-finance-input-name';




async function bacaResponseJSON(response) {

  const text =
    await response.text();

  let result;


  try {
    result = JSON.parse(text);
  }

  catch (error) {
    throw new Error(
      'Server mengembalikan halaman HTML, bukan JSON. Pastikan URL Google Apps Script dan deployment-nya benar.'
    );
  }


  if (!response.ok) {
    throw new Error(
      result.message ||
      'Server gagal memproses permintaan.'
    );
  }


  return result;

}


/* =========================================
   ELEMENT
========================================= */

const form =
  document.getElementById(
    'formTransaksi'
  );

const bulanSelect =
  document.getElementById(
    'bulan'
  );

const riwayatBody =
  document.getElementById(
    'riwayatBody'
  );

const loadingRiwayat =
  document.getElementById(
    'loadingRiwayat'
  );

const btnSimpan =
  document.getElementById(
    'btnSimpan'
  );

const filterBulan =
  document.getElementById(
    'filterBulan'
  );

const filterJenis =
  document.getElementById(
    'filterJenis'
  );

const filterPanel =
  document.getElementById(
    'filterPanel'
  );

const btnFilter =
  document.getElementById(
    'btnFilter'
  );

const sectionLaporan =
  document.getElementById('reportSection');

const sectionKelolaData =
  document.getElementById('managementSection');

const reportFilterBulan =
  document.getElementById('reportFilterBulan');

const reportFilterJenis =
  document.getElementById('reportFilterJenis');

const reportRiwayatBody =
  document.getElementById('reportRiwayatBody');

const reportLoadingRiwayat =
  document.getElementById('reportLoadingRiwayat');


let rowYangAkanDihapus = null;
let transaksiRingkasan = [];
let daftarBulan = [];
let passwordKelola = '';
let ringkasanDimuat = false;
let namaPenginputDefault = DEFAULT_INPUT_NAME;
let periodActionRequested = '';


/* =========================================
   SAAT WEBSITE DIBUKA
========================================= */

document.addEventListener(
  'DOMContentLoaded',
  function() {

    loadLocalSettings();
    updatePeriodLabel();
    loadMonths();

    loadRingkasan();

    setTanggalHariIni();
    applyDefaultInputName();

  }
);


/* =========================================
   SET TANGGAL HARI INI
========================================= */

function setTanggalHariIni() {

  const now = new Date();
  const tanggal = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  document
    .getElementById('tanggal')
    .value = tanggal;

}

function loadLocalSettings() {
  const status = document.getElementById('settingsStatus');

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    namaPenginputDefault =
      localStorage.getItem(INPUT_NAME_STORAGE_KEY) || DEFAULT_INPUT_NAME;
    document.body.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';
    document.getElementById('defaultInputName').value = namaPenginputDefault;
    updateThemeButton();
  } catch (error) {
    console.error(error);
    status.textContent = 'Pengaturan lokal tidak dapat dibaca di browser ini.';
  }
}

function applyDefaultInputName() {
  document.getElementById('diinputOleh').value = namaPenginputDefault;
}

function pilihBulanSekarang() {
  const bulanSekarang = getCurrentMonthLabel();
  if (daftarBulan.indexOf(bulanSekarang) !== -1) {
    bulanSelect.value = bulanSekarang;
  }
}

function updateThemeButton() {
  const isDark = document.body.dataset.theme === 'dark';
  document.getElementById('btnThemeToggle').textContent =
    isDark ? 'Gunakan mode terang' : 'Aktifkan mode gelap';
}

function updatePeriodLabel() {
  const year = new Date().getFullYear();
  const period = year + '/' + (year + 1);
  document.getElementById('periodLabel').textContent = period;
  document.title = 'Budget Tracker OSIS ' + period;
}

function getCurrentMonthLabel() {
  const now = new Date();
  const month = new Intl.DateTimeFormat('id-ID', { month: 'long' })
    .format(now)
    .toUpperCase();
  return month + ' ' + now.getFullYear();
}

function setSettingsStatus(message) {
  document.getElementById('settingsStatus').textContent = message;
}

document.getElementById('btnSettings').addEventListener('click', function() {
  const panel = document.getElementById('settingsPanel');
  panel.hidden = !panel.hidden;
  this.setAttribute('aria-expanded', String(!panel.hidden));
});

document.getElementById('btnThemeToggle').addEventListener('click', function() {
  const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = theme;
  updateThemeButton();

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    setSettingsStatus('Mode tampilan disimpan di perangkat ini.');
  } catch (error) {
    console.error(error);
    setSettingsStatus('Mode berubah, tetapi tidak dapat disimpan di perangkat ini.');
  }
});

document.getElementById('btnSaveInputName').addEventListener('click', function() {
  const value = document.getElementById('defaultInputName').value.trim();
  if (!value) {
    setSettingsStatus('Nama penginput otomatis tidak boleh kosong.');
    return;
  }

  namaPenginputDefault = value;
  applyDefaultInputName();
  try {
    localStorage.setItem(INPUT_NAME_STORAGE_KEY, value);
    setSettingsStatus('Nama penginput otomatis berhasil disimpan.');
  } catch (error) {
    console.error(error);
    setSettingsStatus('Nama berubah, tetapi tidak dapat disimpan di perangkat ini.');
  }
});

document.getElementById('btnCreatePeriod').addEventListener('click', function() {
  requestPeriodAction('create');
});

document.getElementById('btnUndoPeriod').addEventListener('click', function() {
  requestPeriodAction('undo');
});

function requestPeriodAction(action) {
  const message = action === 'create'
    ? 'Buat template untuk bulan terbaru sekarang? Bulan yang sudah ada tidak akan diduplikasi. Undo hanya tersedia jika isi blok belum berubah.'
    : 'Undo hanya akan menghapus blok periode terbaru jika nilai, rumus, dan strukturnya masih sama seperti saat dibuat. Periksa kembali bahwa periode tersebut belum dipakai. Lanjutkan?';
  if (!window.confirm(message)) {
    return;
  }

  if (!passwordKelola) {
    periodActionRequested = action;
    window.alert('Masuk ke Kelola Data untuk mengotorisasi tindakan periode ini.');
    showSection(sectionKelolaData);
    return;
  }

  executePeriodAction(action);
}

function updateUndoPeriodButton(months) {
  const button = document.getElementById('btnUndoPeriod');
  const undoMonths = Array.isArray(months) ? months : [];
  button.hidden = undoMonths.length === 0;
  button.textContent = undoMonths.length
    ? 'Undo ' + undoMonths.join(', ')
    : 'Undo periode terbaru';
}

async function refreshPeriodViews() {
  const monthsLoaded = await loadMonths(true);
  const summaryLoaded = await loadRingkasan();
  updatePeriodLabel();
  return monthsLoaded && summaryLoaded;
}

async function executePeriodAction(action) {
  const createButton = document.getElementById('btnCreatePeriod');
  const undoButton = document.getElementById('btnUndoPeriod');
  createButton.disabled = true;
  undoButton.disabled = true;
  let serverConfirmed = false;
  setSettingsStatus(
    action === 'create'
      ? 'Memastikan periode terbaru di Google Sheets...'
      : 'Memeriksa periode yang dapat di-undo...'
  );

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: action === 'create'
          ? 'buatPeriodeTerbaru'
          : 'undoPeriodeTerbaru',
        password: passwordKelola
      })
    });
    const result = await bacaResponseJSON(response);
    if (!result.success) {
      throw new Error(
        result.message ||
        (action === 'create'
          ? 'Gagal membuat periode terbaru.'
          : 'Gagal melakukan undo periode.')
      );
    }

    serverConfirmed = true;
    updateUndoPeriodButton(result.undoMonths);
    const synchronized = await refreshPeriodViews();
    if (!synchronized) {
      setSettingsStatus(
        'Server mengonfirmasi tindakan, tetapi tampilan gagal disinkronkan. Muat ulang halaman sebelum tindakan berikutnya.'
      );
      return;
    }
    setSettingsStatus(result.message || 'Tindakan periode berhasil.');
  } catch (error) {
    console.error(error);
    const synchronized = await refreshPeriodViews();
    if (serverConfirmed) {
      setSettingsStatus(
        'Tindakan berhasil di server, tetapi tampilan gagal disinkronkan. Muat ulang halaman sebelum tindakan berikutnya.'
      );
    } else if (synchronized) {
      setSettingsStatus(
        (error.message || 'Tindakan periode gagal.') +
        ' Data telah dimuat ulang dari server; pastikan hasilnya sebelum mencoba lagi.'
      );
    } else {
      setSettingsStatus(
        'Hasil tindakan belum dapat dipastikan dan sinkronisasi gagal. Jangan ulangi tindakan; muat ulang halaman dan periksa Google Sheets.'
      );
    }
  } finally {
    createButton.disabled = false;
    undoButton.disabled = false;
  }
}


/* =========================================
   AMBIL DAFTAR BULAN
========================================= */

async function loadMonths(silent) {

  try {

    const response =
      await fetch(
        API_URL +
        '?action=months'
      );

    const result =
      await bacaResponseJSON(response);


    if (!result.success) {
      throw new Error(
        result.message
      );
    }

    bulanSelect.length = 1;
    filterBulan.length = 1;
    reportFilterBulan.length = 1;

    result.data.forEach(
      function(bulan) {

        bulanSelect.add(
          new Option(
            bulan,
            bulan
          )
        );

        filterBulan.add(
          new Option(
            bulan,
            bulan
          )
        );

        reportFilterBulan.add(
          new Option(
            bulan,
            bulan
          )
        );

      }
    );

    daftarBulan = result.data;
    updateUndoPeriodButton(result.undoMonths);
    pilihBulanSekarang();
    if (ringkasanDimuat) {
      renderFinancialReport();
    }
    return true;

  }

  catch (error) {

    console.error(error);

    if (!silent) {
      alert(
        'Gagal mengambil daftar bulan: ' +
        error.message
      );
    }
    return false;

  }

}


/* =========================================
   LOAD RINGKASAN SELURUH PERIODE
========================================= */

async function loadRingkasan() {

  const summaryStatus =
    document.getElementById('summaryStatus');

  setSummaryLoading(true);
  setTransactionsLoading(true);

  try {

    summaryStatus.textContent = 'Memuat...';

    const response =
      await fetch(
        API_URL + '?action=ringkasan'
      );

    const result =
      await bacaResponseJSON(response);

    if (!result.success) {
      throw new Error(result.message);
    }

    const summary = result.data;
    transaksiRingkasan = summary.transaksi;
    ringkasanDimuat = true;
    updateUndoPeriodButton(summary.undoMonths);

    document.getElementById('totalSaldo').textContent =
      formatRupiah(summary.totalSaldo);

    document.getElementById('totalPemasukan').textContent =
      formatRupiah(summary.totalPemasukan);

    document.getElementById('totalPengeluaran').textContent =
      formatRupiah(summary.totalPengeluaran);

    setSummaryLoading(false);

    renderTransactions(summary.transaksi);
    renderReportTransactions(summary.transaksi);
    renderFinancialReport();

    summaryStatus.textContent =
      'Diperbarui ' +
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      });
    return true;

  } catch (error) {

    console.error(error);
    setSummaryLoading(false);
    setTransactionsLoading(false);
    summaryStatus.textContent =
      'Gagal memuat ringkasan';
    document.getElementById('monthlyReportBody').innerHTML =
      '<tr><td colspan="4" class="report-empty">Gagal memuat laporan bulanan.</td></tr>';
    return false;

  }

}

function renderReportTransactions(transaksi) {

  const bulan = reportFilterBulan.value;
  const jenis = reportFilterJenis.value;
  const filteredTransactions = transaksi.filter(function(item) {
    return (!bulan || item.bulan === bulan) &&
      (!jenis || item.jenis === jenis);
  });

  reportRiwayatBody.innerHTML = '';

  if (filteredTransactions.length === 0) {
    reportLoadingRiwayat.style.display = 'block';
    reportLoadingRiwayat.textContent =
      transaksi.length === 0
        ? 'Belum ada transaksi yang tercatat.'
        : 'Tidak ada transaksi yang sesuai filter.';
    return;
  }

  reportLoadingRiwayat.style.display = 'none';

  filteredTransactions.forEach(function(item) {
    const tr = document.createElement('tr');
    tr.dataset.row = item.row;
    const badgeClass =
      item.jenis === 'Pemasukan'
        ? 'badge-pemasukan'
        : 'badge-pengeluaran';

    tr.innerHTML = `
      <td><strong>${escapeHTML(item.bulan)}</strong></td>
      <td>${escapeHTML(item.namaBarang)}</td>
      <td>${escapeHTML(item.tanggal)}</td>
      <td>
        <span class="badge ${badgeClass}">
          ${escapeHTML(item.jenis)}
        </span>
      </td>
      <td>${formatNominal(item.nominal)}</td>
      <td>${escapeHTML(item.diinputOleh)}</td>
      <td>${escapeHTML(item.keterangan)}</td>
    `;

    reportRiwayatBody.appendChild(tr);
  });

}


function renderFinancialReport() {

  const laporan = getMonthlyReportData();

  document.getElementById('monthlyReportBody').innerHTML =
    laporan.length
      ? laporan.map(function(item) {
        return `
          <tr>
            <td><strong>${escapeHTML(item.bulan)}</strong></td>
            <td class="amount-positive">${formatRupiah(item.pemasukan)}</td>
            <td class="amount-negative">${formatRupiah(item.pengeluaran)}</td>
            <td class="${item.saldo < 0 ? 'amount-negative' : 'amount-positive'}">${formatRupiah(item.saldo)}</td>
          </tr>
        `;
      }).join('')
      : '<tr><td colspan="4" class="report-empty">Belum ada data laporan.</td></tr>';

  drawMonthlyChart(laporan);

}


function drawMonthlyChart(laporan) {

  const canvas = document.getElementById('monthlyChart');
  const width = canvas.clientWidth;

  if (!width) {
    return;
  }

  const height = canvas.clientHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Browser tidak mendukung grafik laporan.');
  }

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  if (!laporan.length) {
    context.fillStyle = '#667085';
    context.font = '14px "Trebuchet MS", sans-serif';
    context.textAlign = 'center';
    context.fillText('Belum ada data transaksi.', width / 2, height / 2);
    return;
  }

  const padding = { top: 14, right: 12, bottom: 36, left: 72 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(
    1,
    ...laporan.map(function(item) {
      return Math.max(item.pemasukan, item.pengeluaran);
    })
  );
  const barWidth = Math.min(18, chartWidth / laporan.length * 0.28);
  const gridLines = 4;

  context.font = '11px "Trebuchet MS", sans-serif';
  context.textAlign = 'right';
  context.textBaseline = 'middle';

  for (let index = 0; index <= gridLines; index += 1) {
    const y = padding.top + chartHeight * index / gridLines;
    const value = maxValue * (gridLines - index) / gridLines;

    context.strokeStyle = '#e9eef3';
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();

    context.fillStyle = '#667085';
    context.fillText(
      formatCompactRupiah(value),
      padding.left - 8,
      y
    );
  }

  laporan.forEach(function(item, index) {
    const groupWidth = chartWidth / laporan.length;
    const center = padding.left + groupWidth * (index + 0.5);
    const incomeHeight = item.pemasukan / maxValue * chartHeight;
    const expenseHeight = item.pengeluaran / maxValue * chartHeight;
    const baseline = padding.top + chartHeight;

    context.fillStyle = '#1769aa';
    context.fillRect(
      center - barWidth - 2,
      baseline - incomeHeight,
      barWidth,
      incomeHeight
    );

    context.fillStyle = '#e16a73';
    context.fillRect(
      center + 2,
      baseline - expenseHeight,
      barWidth,
      expenseHeight
    );

    context.fillStyle = '#667085';
    context.font = '11px "Trebuchet MS", sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillText(
      String(item.bulan).slice(0, 3),
      center,
      height - 11
    );
  });

}


function formatCompactRupiah(value) {

  if (value >= 1000000000) {
    return 'Rp ' + (value / 1000000000).toFixed(1) + ' M';
  }

  if (value >= 1000000) {
    return 'Rp ' + (value / 1000000).toFixed(1) + ' jt';
  }

  if (value >= 1000) {
    return 'Rp ' + (value / 1000).toFixed(0) + ' rb';
  }

  return 'Rp ' + Math.round(value);

}


function setSummaryLoading(isLoading) {

  [
    'totalSaldo',
    'totalPemasukan',
    'totalPengeluaran'
  ].forEach(function(id) {
    document
      .getElementById(id)
      .classList.toggle(
        'summary-value-loading',
        isLoading
      );
  });

}


function setTransactionsLoading(isLoading) {

  if (!isLoading) {
    riwayatBody.classList.remove(
      'transaction-body-loading'
    );
    return;
  }

  riwayatBody.classList.add(
    'transaction-body-loading'
  );
  riwayatBody.innerHTML = Array.from(
    { length: 3 },
    function() {
      return `
        <tr class="skeleton-row" aria-hidden="true">
          <td><span></span></td>
          <td><span></span></td>
          <td><span></span></td>
          <td><span class="skeleton-badge"></span></td>
          <td><span></span></td>
          <td><span></span></td>
          <td><span></span></td>
          <td><span class="skeleton-action"></span></td>
        </tr>
      `;
    }
  ).join('');
  loadingRiwayat.style.display = 'none';

}


function renderTransactions(transaksi) {

  const bulan = filterBulan.value;
  const jenis = filterJenis.value;
  const filteredTransactions = transaksi.filter(function(item) {
    return (!bulan || item.bulan === bulan) &&
      (!jenis || item.jenis === jenis);
  });

  riwayatBody.innerHTML = '';
  setTransactionsLoading(false);

  if (filteredTransactions.length === 0) {
    loadingRiwayat.style.display = 'block';
    loadingRiwayat.textContent =
      'Tidak ada transaksi yang sesuai filter.';
    return;
  }

  loadingRiwayat.style.display = 'none';

  filteredTransactions.forEach(function(item) {
    const tr = document.createElement('tr');
    tr.dataset.row = item.row;
    const badgeClass =
      item.jenis === 'Pemasukan'
        ? 'badge-pemasukan'
        : 'badge-pengeluaran';

    tr.innerHTML = `
      <td><strong>${escapeHTML(item.bulan)}</strong></td>
      <td>${escapeHTML(item.namaBarang)}</td>
      <td>${escapeHTML(item.tanggal)}</td>
      <td>
        <span class="badge ${badgeClass}">
          ${escapeHTML(item.jenis)}
        </span>
      </td>
      <td>${formatNominal(item.nominal)}</td>
      <td>${escapeHTML(item.diinputOleh)}</td>
      <td>${escapeHTML(item.keterangan)}</td>
      <td>
        <button
          class="btn-edit"
          type="button"
          title="Edit transaksi"
          aria-label="Edit transaksi ${escapeHTML(item.namaBarang)}"
          data-action="edit"
        >
          ✎
        </button>
        <button
          class="btn-hapus"
          type="button"
          title="Hapus transaksi"
          aria-label="Hapus transaksi ${escapeHTML(item.namaBarang)}"
          data-action="delete"
        >
          🗑️
        </button>
      </td>
    `;

    riwayatBody.appendChild(tr);
  });

}

riwayatBody.addEventListener('click', function(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const row = button.closest('tr');
  if (button.dataset.action === 'delete') {
    konfirmasiHapus(Number(row.dataset.row));
  } else if (button.dataset.action === 'edit') {
    beginRowEdit(row);
  } else if (button.dataset.action === 'cancel-edit') {
    renderTransactions(transaksiRingkasan);
  } else if (button.dataset.action === 'save-edit') {
    saveRowEdit(row, button);
  }
});

function beginRowEdit(row) {
  const transaction = transaksiRingkasan.find(function(item) {
    return Number(item.row) === Number(row.dataset.row);
  });
  if (!transaction) {
    return;
  }

  row.innerHTML = `
    <td>
      <select data-edit-field="bulan" aria-label="Bulan transaksi">
        ${daftarBulan.map(function(bulan) {
          return `<option value="${escapeHTML(bulan)}"${bulan === transaction.bulan ? ' selected' : ''}>${escapeHTML(bulan)}</option>`;
        }).join('')}
      </select>
    </td>
    <td><input data-edit-field="namaBarang" aria-label="Nama transaksi" value="${escapeHTML(transaction.namaBarang)}" required></td>
    <td><input data-edit-field="tanggal" aria-label="Tanggal transaksi" type="date" value="${escapeHTML(formatDateForInput(transaction.tanggalISO || transaction.tanggal))}" required></td>
    <td>
      <select data-edit-field="jenis" aria-label="Jenis transaksi">
        <option value="Pemasukan"${transaction.jenis === 'Pemasukan' ? ' selected' : ''}>Pemasukan</option>
        <option value="Pengeluaran"${transaction.jenis === 'Pengeluaran' ? ' selected' : ''}>Pengeluaran</option>
      </select>
    </td>
    <td><input data-edit-field="nominal" aria-label="Nominal" type="number" min="1" step="1" value="${escapeHTML(String(transaction.nominal).replace(/[^\d]/g, ''))}" required></td>
    <td><input data-edit-field="diinputOleh" aria-label="Diinput oleh" value="${escapeHTML(transaction.diinputOleh)}" required></td>
    <td><input data-edit-field="keterangan" aria-label="Keterangan" value="${escapeHTML(transaction.keterangan)}"></td>
    <td class="row-edit-actions">
      <button class="btn-edit-save" type="button" data-action="save-edit">Simpan</button>
      <button class="btn-edit-cancel" type="button" data-action="cancel-edit">Batal</button>
    </td>
  `;
}

function formatDateForInput(value) {
  const text = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  const localDate = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);
  if (localDate) {
    return [
      localDate[3],
      localDate[2].padStart(2, '0'),
      localDate[1].padStart(2, '0')
    ].join('-');
  }

  return '';
}

async function saveRowEdit(row, button) {
  if (!passwordKelola) {
    tampilkanErrorPopup('Silakan masuk ke area Kelola Data terlebih dahulu.');
    return;
  }

  const inputs = Array.from(row.querySelectorAll('[data-edit-field]'));
  if (inputs.some(function(input) {
    return !input.checkValidity();
  })) {
    inputs.find(function(input) {
      return !input.checkValidity();
    }).reportValidity();
    return;
  }

  const data = {
    action: 'edit',
    password: passwordKelola,
    row: Number(row.dataset.row)
  };
  inputs.forEach(function(input) {
    data[input.dataset.editField] = input.value.trim();
  });

  button.disabled = true;
  try {
    bukaLoading('Menyimpan Perubahan...', 'Mohon tunggu sebentar.');
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    });
    const result = await bacaResponseJSON(response);
    if (!result.success) {
      throw new Error(result.message || 'Gagal memperbarui transaksi.');
    }

    await loadMonths();
    await loadRingkasan();
    tampilkanSuccessPopup(result.message || 'Transaksi berhasil diperbarui.');
  } catch (error) {
    console.error(error);
    tampilkanErrorPopup(error.message || 'Gagal memperbarui transaksi.');
    renderTransactions(transaksiRingkasan);
  }
}


/* =========================================
   FORMAT RUPIAH INPUT
========================================= */

document
  .getElementById('nominal')
  .addEventListener(
    'input',
    function() {

      let value =
        this.value.replace(
          /[^\d]/g,
          ''
        );


      if (!value) {

        this.value = '';

        return;

      }


      this.value =
        'Rp ' +
        Number(value)
          .toLocaleString(
            'id-ID'
          );

    }
  );


/* =========================================
   SUBMIT FORM
========================================= */

form.addEventListener(
  'submit',
  async function(event) {

    event.preventDefault();

    if (!passwordKelola) {
      tampilkanErrorPopup('Silakan masuk ke area Kelola Data terlebih dahulu.');
      return;
    }

    const data = {

      action: 'tambah',
      password: passwordKelola,

      bulan:
        document
          .getElementById('bulan')
          .value,

      namaBarang:
        document
          .getElementById('namaBarang')
          .value,

      tanggal:
        document
          .getElementById('tanggal')
          .value,

      jenis:
        document
          .getElementById('jenis')
          .value,

      nominal:
        document
          .getElementById('nominal')
          .value,

      diinputOleh:
        document
          .getElementById('diinputOleh')
          .value,

      keterangan:
        document
          .getElementById('keterangan')
          .value

    };


    try {

      bukaLoading(
        'Menyimpan Data...',
        'Mohon tunggu sebentar.'
      );


      btnSimpan.disabled = true;


      const response =
        await fetch(
          API_URL,
          {

            method: 'POST',

            headers: {
              'Content-Type':
                'text/plain;charset=utf-8'
            },

            body:
              JSON.stringify(data)

          }
        );


      const result =
        await bacaResponseJSON(response);


      if (!result.success) {

        throw new Error(
          result.message ||
          'Gagal menyimpan data.'
        );

      }


      form.reset();

      setTanggalHariIni();
      applyDefaultInputName();
      pilihBulanSekarang();


      await loadRingkasan();


      tampilkanSuccessPopup(
        result.message ||
        'Data Anda sudah berhasil tercatat.'
      );

    }

    catch (error) {

      console.error(error);

      tampilkanErrorPopup(
        error.message ||
        'Terjadi kesalahan saat menyimpan data.'
      );

    }

    finally {

      btnSimpan.disabled = false;

    }

  }
);


filterBulan.addEventListener(
  'change',
  function() {
    renderTransactions(transaksiRingkasan);
  }
);

filterJenis.addEventListener(
  'change',
  function() {
    renderTransactions(transaksiRingkasan);
  }
);

btnFilter.addEventListener(
  'click',
  function() {
    const isOpen = !filterPanel.hidden;
    filterPanel.hidden = isOpen;
    btnFilter.setAttribute('aria-expanded', String(!isOpen));
  }
);

document
  .getElementById('btnLaporan')
  .addEventListener('click', function() {
    if (periodActionRequested) {
      periodActionRequested = '';
      setSettingsStatus('Tindakan periode dibatalkan.');
    }
    showSection(sectionLaporan);
    renderFinancialReport();
  });

document
  .getElementById('btnKelolaData')
  .addEventListener('click', function() {
    showSection(sectionKelolaData);
    if (passwordKelola) {
      showManagementContent();
    }
  });

document
  .getElementById('formUnlock')
  .addEventListener('submit', async function(event) {
    event.preventDefault();

    const passwordInput = document.getElementById('editPassword');
    const accessError = document.getElementById('accessError');
    const btnUnlock = document.getElementById('btnUnlock');
    btnUnlock.disabled = true;
    accessError.hidden = true;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'verifikasiPassword',
          password: passwordInput.value
        })
      });
      const result = await bacaResponseJSON(response);

      if (!result.success) {
        throw new Error(result.message || 'Password tidak benar.');
      }

      passwordKelola = passwordInput.value;
      passwordInput.value = '';
      showManagementContent();
      if (periodActionRequested) {
        const action = periodActionRequested;
        periodActionRequested = '';
        showSection(sectionLaporan);
        executePeriodAction(action);
      }
    } catch (error) {
      accessError.textContent = error.message || 'Gagal memverifikasi password.';
      accessError.hidden = false;
    } finally {
      btnUnlock.disabled = false;
    }
  });

document
  .getElementById('btnKunci')
  .addEventListener('click', function() {
    passwordKelola = '';
    document.getElementById('managementContent').hidden = true;
    document.getElementById('editGate').hidden = false;
    showSection(sectionLaporan);
  });

reportFilterBulan.addEventListener('change', function() {
  renderReportTransactions(transaksiRingkasan);
});

reportFilterJenis.addEventListener('change', function() {
  renderReportTransactions(transaksiRingkasan);
});

window.addEventListener('resize', function() {
  if (ringkasanDimuat) {
    drawMonthlyChart(getMonthlyReportData());
  }
});

function showSection(section) {
  sectionLaporan.hidden = section !== sectionLaporan;
  sectionKelolaData.hidden = section !== sectionKelolaData;

  document.getElementById('btnLaporan').classList.toggle(
    'is-active',
    section === sectionLaporan
  );
  document.getElementById('btnKelolaData').classList.toggle(
    'is-active',
    section === sectionKelolaData
  );
  document.getElementById('btnLaporan').setAttribute(
    'aria-pressed',
    String(section === sectionLaporan)
  );
  document.getElementById('btnKelolaData').setAttribute(
    'aria-pressed',
    String(section === sectionKelolaData)
  );
}

function showManagementContent() {
  document.getElementById('editGate').hidden = true;
  document.getElementById('managementContent').hidden = false;
}

function getMonthlyReportData() {
  const rekap = new Map();

  transaksiRingkasan.forEach(function(item) {
    if (!rekap.has(item.bulan)) {
      rekap.set(item.bulan, {
        pemasukan: 0,
        pengeluaran: 0
      });
    }
    const nominal = Number(
      String(item.nominal ?? '').replace(/[^\d]/g, '')
    ) || 0;
    const total = rekap.get(item.bulan);
    if (item.jenis === 'Pemasukan') {
      total.pemasukan += nominal;
    } else if (item.jenis === 'Pengeluaran') {
      total.pengeluaran += nominal;
    }
  });

  return (daftarBulan.length ? daftarBulan : Array.from(rekap.keys()))
    .map(function(bulan) {
      const total = rekap.get(bulan) || {
        pemasukan: 0,
        pengeluaran: 0
      };
      return {
        bulan: bulan,
        pemasukan: total.pemasukan,
        pengeluaran: total.pengeluaran,
        saldo: total.pemasukan - total.pengeluaran
      };
    });
}


/* =========================================
   FORMAT RUPIAH
========================================= */

function formatRupiah(value) {

  const text =
    String(value ?? '')
      .trim();

  const angka =
    Number(
      text
        .replace(/[^\d]/g, '')
    );
  const nominal =
    text.startsWith('-')
      ? -angka
      : angka;


  return nominal.toLocaleString(
    'id-ID',
    {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }
  );

}


/* =========================================
   FORMAT NOMINAL
========================================= */

function formatNominal(value) {

  const text =
    String(value ?? '')
      .trim();


  /*
    Tampilkan error Google Sheet apa adanya
  */

  if (
    text.includes('#REF!') ||
    text.includes('#VALUE!') ||
    text.includes('#ERROR!')
  ) {
    return `
      <span class="nominal-error">
        ⚠️ ${escapeHTML(text)}
      </span>
    `;
  }


  /*
    Nominal normal → format Rupiah
  */

  return formatRupiah(text);

}

/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(text) {

  if (
    text === null ||
    text === undefined
  ) {
    return '';
  }


  const div =
    document.createElement('div');


  div.textContent =
    text;


  return div.innerHTML;

}


/* =========================================
   POPUP LOADING
========================================= */

function bukaLoading(
  title,
  text
) {

  const overlay =
    document.getElementById(
      'popupOverlay'
    );


  overlay.style.display =
    'flex';


  document
    .getElementById(
      'loadingContent'
    )
    .style.display =
    'block';


  document
    .getElementById(
      'successContent'
    )
    .style.display =
    'none';


  document
    .getElementById(
      'errorContent'
    )
    .style.display =
    'none';


  document
    .getElementById(
      'loadingTitle'
    )
    .textContent =
    title;


  document
    .getElementById(
      'loadingText'
    )
    .textContent =
    text;

}


/* =========================================
   SUCCESS POPUP
========================================= */

function tampilkanSuccessPopup(message) {

  document
    .getElementById(
      'loadingContent'
    )
    .style.display =
    'none';


  document
    .getElementById(
      'successContent'
    )
    .style.display =
    'block';


  document
    .getElementById(
      'successMessage'
    )
    .textContent =
    message;

}


/* =========================================
   ERROR POPUP
========================================= */

function tampilkanErrorPopup(message) {

  const overlay =
    document.getElementById(
      'popupOverlay'
    );


  overlay.style.display =
    'flex';


  document
    .getElementById(
      'loadingContent'
    )
    .style.display =
    'none';


  document
    .getElementById(
      'successContent'
    )
    .style.display =
    'none';


  document
    .getElementById(
      'errorContent'
    )
    .style.display =
    'block';


  document
    .getElementById(
      'popupErrorMessage'
    )
    .textContent =
    message;

}


/* =========================================
   TUTUP POPUP
========================================= */

function tutupPopup() {

  document
    .getElementById(
      'popupOverlay'
    )
    .style.display =
    'none';

}


document
  .getElementById('btnSuccess')
  .addEventListener(
    'click',
    tutupPopup
  );


document
  .getElementById('btnError')
  .addEventListener(
    'click',
    tutupPopup
  );


/* =========================================
   KONFIRMASI HAPUS
========================================= */

function konfirmasiHapus(row) {

  rowYangAkanDihapus =
    row;


  document
    .getElementById(
      'deleteOverlay'
    )
    .style.display =
    'flex';

}


document
  .getElementById('btnCancelDelete')
  .addEventListener(
    'click',
    function() {

      document
        .getElementById(
          'deleteOverlay'
        )
        .style.display =
        'none';


      rowYangAkanDihapus =
        null;

    }
  );


/* =========================================
   HAPUS TRANSAKSI
========================================= */

document
  .getElementById('btnConfirmDelete')
  .addEventListener(
    'click',
    async function() {

    if (!passwordKelola) {
      tampilkanErrorPopup('Silakan masuk ke area Kelola Data terlebih dahulu.');
      return;
    }

    if (!rowYangAkanDihapus) {
      return;
    }


      document
        .getElementById(
          'deleteOverlay'
        )
        .style.display =
        'none';


      try {

        bukaLoading(
          'Menghapus Data...',
          'Mohon tunggu sebentar.'
        );


        const response =
          await fetch(
            API_URL,
            {

              method: 'POST',

              headers: {
                'Content-Type':
                  'text/plain;charset=utf-8'
              },

              body:
                JSON.stringify({

                  action: 'hapus',
                  password: passwordKelola,

                  row:
                    Number(rowYangAkanDihapus)

                })

            }
          );


        const result =
          await bacaResponseJSON(response);


        if (!result.success) {

          throw new Error(
            result.message
          );

        }


        await loadRingkasan();


        tampilkanSuccessPopup(
          result.message ||
          'Transaksi berhasil dihapus.'
        );


        rowYangAkanDihapus =
          null;

      }

      catch (error) {

        tampilkanErrorPopup(
          error.message ||
          'Gagal menghapus transaksi.'
        );

      }

    }
  );