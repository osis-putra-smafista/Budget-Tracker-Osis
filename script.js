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

const sectionSettings =
  document.getElementById('settingsSection');

const reportMenuToggle =
  document.getElementById('btnReportMenu');
const dashboardNav =
  document.getElementById('dashboardNav');
const dashboardSidebar =
  reportMenuToggle.closest('.dashboard-sidebar');
const dashboardNavBackdrop =
  document.getElementById('dashboardNavBackdrop');
const dashboardNavLinks =
  Array.from(dashboardNav.querySelectorAll('a[href^="#"]'));

function setDashboardNavOpen(isOpen) {
  dashboardNav.classList.toggle('is-open', isOpen);
  dashboardSidebar.classList.toggle('is-menu-open', isOpen);
  reportMenuToggle.setAttribute('aria-expanded', String(isOpen));
  reportMenuToggle.setAttribute(
    'aria-label',
    isOpen ? 'Tutup navigasi laporan' : 'Buka navigasi laporan'
  );
}

function setActiveDashboardNav(targetId) {
  dashboardNavLinks.forEach(function(link) {
    const linkTargetId = decodeURIComponent(
      link.getAttribute('href').slice(1)
    );
    if (linkTargetId === targetId) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

const dashboardNavTargets = dashboardNavLinks
  .map(function(link) {
    return document.getElementById(
      decodeURIComponent(link.getAttribute('href').slice(1))
    );
  })
  .filter(function(target) {
    return target !== null;
  });

if ('IntersectionObserver' in window) {
  const dashboardNavObserver = new IntersectionObserver(function(entries) {
    const visibleSections = entries
      .filter(function(entry) {
        return entry.isIntersecting;
      })
      .sort(function(first, second) {
        return first.boundingClientRect.top - second.boundingClientRect.top;
      });
    if (visibleSections.length) {
      setActiveDashboardNav(visibleSections[0].target.id);
    }
  }, {
    rootMargin: '-18% 0px -70% 0px',
    threshold: 0
  });
  dashboardNavTargets.forEach(function(target) {
    dashboardNavObserver.observe(target);
  });
}

const reportFilterBulan =
  document.getElementById('reportFilterBulan');

const reportFilterJenis =
  document.getElementById('reportFilterJenis');

const reportRiwayatBody =
  document.getElementById('reportRiwayatBody');

const reportLoadingRiwayat =
  document.getElementById('reportLoadingRiwayat');

const periodSelect =
  document.getElementById('periodSelect');
const periodRecoverySelect =
  document.getElementById('periodRecoverySelect');
const deleteBackupButton =
  document.getElementById('btnDeleteBackup');
const periodDeleteSelect =
  document.getElementById('periodDeleteSelect');
const deletePeriodButton =
  document.getElementById('btnDeletePeriod');
const periodActionOverlay =
  document.getElementById('periodActionOverlay');
const periodActionTitle =
  document.getElementById('periodActionTitle');
const periodActionMessage =
  document.getElementById('periodActionMessage');
const periodActionSpinner =
  document.getElementById('periodActionSpinner');
const periodActionSymbol =
  document.getElementById('periodActionSymbol');
const periodActionCancel =
  document.getElementById('periodActionCancel');
const periodActionConfirm =
  document.getElementById('periodActionConfirm');
const periodTreasurerField =
  document.getElementById('periodTreasurerField');
const periodTreasurerName =
  document.getElementById('periodTreasurerName');
const periodTreasurerError =
  document.getElementById('periodTreasurerError');
const downloadReportOverlay =
  document.getElementById('downloadReportOverlay');
const downloadReportDialog =
  document.getElementById('downloadReportDialog');
const downloadReportPeriod =
  document.getElementById('downloadReportPeriod');
const downloadReportMessage =
  document.getElementById('downloadReportMessage');
const downloadReportSpinner =
  document.getElementById('downloadReportSpinner');
const downloadReportConfirm =
  document.getElementById('downloadReportConfirm');
const downloadReportCancel =
  document.getElementById('downloadReportCancel');

let rowYangAkanDihapus = null;
let periodYangAkanDihapus = '';
let transaksiRingkasan = [];
let daftarBulan = [];
let daftarPeriode = [];
let selectedPeriod = '';
let undoablePeriod = '';
let periodViewRequestId = 0;
let passwordKelola = '';
let ringkasanDimuat = false;
let namaPenginputDefault = DEFAULT_INPUT_NAME;
let periodActionRequested = '';
let periodActionTreasurerName = '';
let periodActionInProgress = false;
let periodDialogPreviousFocus = null;
let downloadDialogPreviousFocus = null;


/* =========================================
   SAAT WEBSITE DIBUKA
========================================= */

document.addEventListener(
  'DOMContentLoaded',
  function() {

    loadLocalSettings();
    loadPeriods();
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
  document.getElementById('btnThemeToggle').setAttribute(
    'aria-checked',
    String(isDark)
  );
  document.getElementById('themeModeLabel').textContent =
    isDark ? 'Mode gelap aktif' : 'Mode terang aktif';
  document.getElementById('themeModeHint').textContent =
    isDark ? 'Tekan untuk beralih ke mode terang' : 'Tekan untuk beralih ke mode gelap';
}

function updatePeriodLabel(period) {
  const label = period || selectedPeriod || 'Periode OSIS';
  document.getElementById('periodLabel').textContent = label;
  document.title = 'Budget Tracker OSIS ' + label;
}

periodSelect.addEventListener('change', async function() {
  if (
    riwayatBody.querySelector('[data-edit-field]') &&
    !await showPeriodDecision(
      'Perubahan belum disimpan',
      'Jika periode diganti, perubahan edit ini akan dibuang. Tetap ganti periode?',
      'Ganti periode',
      'Tetap di sini'
    )
  ) {
    periodSelect.value = selectedPeriod;
    return;
  }

  selectedPeriod = periodSelect.value;
  updatePeriodLabel(selectedPeriod);
  loadCurrentPeriodData();
});

reportMenuToggle.addEventListener('click', function() {
  setDashboardNavOpen(!dashboardNav.classList.contains('is-open'));
});

dashboardNavBackdrop.addEventListener('click', function() {
  setDashboardNavOpen(false);
});

document.addEventListener('click', function(event) {
  if (
    dashboardNav.classList.contains('is-open') &&
    !dashboardNav.contains(event.target) &&
    !reportMenuToggle.contains(event.target)
  ) {
    setDashboardNavOpen(false);
  }
});

dashboardNav.addEventListener('click', function(event) {
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    event.preventDefault();
    setDashboardNavOpen(false);
    const target = document.getElementById(
      decodeURIComponent(link.getAttribute('href').slice(1))
    );
    if (target) {
      setActiveDashboardNav(target.id);
      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }
});

document.getElementById('btnDownloadReport').addEventListener('click', function() {
  downloadReportPeriod.replaceChildren();
  daftarPeriode.forEach(function(period) {
    downloadReportPeriod.add(new Option(period, period));
  });
  if (daftarPeriode.indexOf(selectedPeriod) !== -1) {
    downloadReportPeriod.value = selectedPeriod;
  }
  downloadReportMessage.textContent =
    daftarPeriode.length
      ? 'Pilih periode untuk mengunduh file Excel yang hanya berisi tab tersebut.'
      : 'Daftar periode belum tersedia. Periksa koneksi lalu muat ulang halaman.';
  downloadReportPeriod.disabled = daftarPeriode.length === 0;
  downloadReportConfirm.disabled = daftarPeriode.length === 0;
  downloadReportConfirm.textContent = 'Unduh Excel';
  downloadDialogPreviousFocus = document.activeElement;
  downloadReportOverlay.hidden = false;
  downloadReportDialog.focus();
  downloadReportPeriod.focus();
});

downloadReportCancel.addEventListener('click', closeDownloadReportDialog);
downloadReportOverlay.addEventListener('click', function(event) {
  if (
    event.target === downloadReportOverlay &&
    downloadReportDialog.getAttribute('aria-busy') !== 'true'
  ) {
    closeDownloadReportDialog();
  }
});
downloadReportDialog.addEventListener('keydown', function(event) {
  if (event.key === 'Escape' && downloadReportDialog.getAttribute('aria-busy') !== 'true') {
    event.preventDefault();
    closeDownloadReportDialog();
    return;
  }
  if (event.key !== 'Tab') {
    return;
  }
  if (downloadReportDialog.getAttribute('aria-busy') === 'true') {
    event.preventDefault();
    downloadReportDialog.focus();
    return;
  }

  const focusable = [
    downloadReportPeriod,
    downloadReportCancel,
    downloadReportConfirm
  ].filter(function(element) {
    return !element.disabled && !element.hidden;
  });
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
downloadReportConfirm.addEventListener('click', downloadSelectedPeriod);

function closeDownloadReportDialog() {
  if (downloadReportDialog.getAttribute('aria-busy') === 'true') {
    return;
  }
  downloadReportOverlay.hidden = true;
  if (downloadDialogPreviousFocus && document.contains(downloadDialogPreviousFocus)) {
    downloadDialogPreviousFocus.focus();
  }
  downloadDialogPreviousFocus = null;
}

async function downloadSelectedPeriod() {
  const period = downloadReportPeriod.value;
  if (!period || daftarPeriode.indexOf(period) === -1) {
    downloadReportMessage.textContent = 'Pilih periode yang tersedia sebelum mengunduh.';
    return;
  }

  downloadReportDialog.setAttribute('aria-busy', 'true');
  downloadReportDialog.focus();
  downloadReportSpinner.hidden = false;
  downloadReportMessage.textContent = 'Sedang menyiapkan laporan periode ' + period + '.';
  downloadReportConfirm.disabled = true;
  downloadReportCancel.disabled = true;
  downloadReportPeriod.disabled = true;

  try {
    const response = await fetch(
      API_URL + '?action=export&period=' + encodeURIComponent(period)
    );
    const result = await bacaResponseJSON(response);
    if (
      !result.success ||
      result.period !== period ||
      typeof result.fileBase64 !== 'string' ||
      !result.fileBase64
    ) {
      throw new Error(result.message || 'File Excel periode tidak valid.');
    }

    const binary = atob(result.fileBase64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'Laporan-Keuangan-' + period.replace('/', '-') + '.xlsx';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function() {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
    downloadReportMessage.textContent =
      'File Excel laporan periode ' + period + ' berhasil diunduh.';
    downloadReportConfirm.textContent = 'Unduh lagi';
  } catch (error) {
    console.error(error);
    downloadReportMessage.textContent =
      'Gagal mengunduh laporan: ' + (error.message || 'Terjadi kesalahan.');
  } finally {
    downloadReportDialog.setAttribute('aria-busy', 'false');
    downloadReportSpinner.hidden = true;
    downloadReportConfirm.disabled = false;
    downloadReportCancel.disabled = false;
    downloadReportPeriod.disabled = false;
  }
}

dashboardNav.addEventListener('keydown', function(event) {
  if (event.key === 'Escape' && dashboardNav.classList.contains('is-open')) {
    setDashboardNavOpen(false);
    reportMenuToggle.focus();
  }
});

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
  if (periodActionRequested) {
    periodActionRequested = '';
    periodActionTreasurerName = '';
    setSettingsStatus('Tindakan periode dibatalkan.');
  }
  showSection(sectionSettings);
});

document.getElementById('btnThemeToggle').addEventListener('click', function() {
  const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = theme;
  updateThemeButton();

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    setSettingsStatus('');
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

periodDeleteSelect.addEventListener('change', updateDeletePeriodButton);
periodRecoverySelect.addEventListener('change', updateRecoveryActionButtons);

deletePeriodButton.addEventListener('click', function() {
  requestPeriodAction('delete');
});

document.getElementById('btnRestorePeriod').addEventListener('click', function() {
  requestPeriodAction('restore');
});

deleteBackupButton.addEventListener('click', function() {
  requestPeriodAction('deleteBackup');
});

periodActionOverlay.addEventListener('keydown', function(event) {
  if (event.key === 'Tab') {
    const dialog = periodActionOverlay.querySelector('[role="dialog"]');
    const focusable = Array.prototype.slice.call(
      dialog.querySelectorAll(
        'button:not([hidden]):not(:disabled), [href], input:not([hidden]), select:not([hidden]), textarea:not([hidden])'
      )
    ).filter(function(element) {
      return element.offsetParent !== null;
    });
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
    return;
  }

  if (
    event.key === 'Enter' &&
    event.target === periodTreasurerName
  ) {
    event.preventDefault();
    periodActionConfirm.click();
    return;
  }
  if (
    event.key === 'Escape' &&
    !periodActionSpinner.hidden &&
    periodActionCancel.hidden
  ) {
    event.preventDefault();
    return;
  }
  if (event.key === 'Escape' && !periodActionCancel.hidden) {
    event.preventDefault();
    periodActionCancel.click();
  }
});

function openPeriodDialog(title, message, options) {
  const isOpening = periodActionOverlay.hidden;
  if (isOpening) {
    periodDialogPreviousFocus = document.activeElement;
  }
  periodActionTitle.textContent = title;
  periodActionMessage.textContent = message;
  periodTreasurerField.hidden = !options.collectTreasurerName;
  periodTreasurerError.hidden = true;
  if (options.collectTreasurerName) {
    periodTreasurerName.value = '';
  }
  periodActionOverlay.hidden = false;
  periodActionOverlay.querySelector('[role="dialog"]')
    .setAttribute('aria-busy', String(Boolean(options.busy)));
  periodActionSpinner.hidden = !options.busy;
  periodActionSymbol.hidden = Boolean(options.busy);
  periodActionSymbol.textContent = options.symbol || '!';
  periodActionSymbol.classList.toggle('is-danger', Boolean(options.danger));
  periodActionSymbol.classList.toggle('is-success', Boolean(options.success));
  periodActionCancel.hidden = !options.cancelLabel || Boolean(options.busy);
  periodActionCancel.textContent = options.cancelLabel || 'Batal';
  periodActionConfirm.hidden = Boolean(options.busy);
  periodActionConfirm.textContent = options.confirmLabel || 'Lanjutkan';
  periodActionConfirm.classList.toggle('is-danger', Boolean(options.danger));
  if (isOpening) {
    if (options.collectTreasurerName) {
      periodTreasurerName.focus();
    } else {
      periodActionOverlay.querySelector('[role="dialog"]').focus();
    }
  }
}

function closePeriodDialog() {
  periodActionOverlay.hidden = true;
  const previousFocus = periodDialogPreviousFocus;
  periodDialogPreviousFocus = null;
  if (previousFocus && document.contains(previousFocus)) {
    previousFocus.focus();
  }
}

function showPeriodDecision(
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  options
) {
  openPeriodDialog(title, message, {
    confirmLabel: confirmLabel,
    cancelLabel: cancelLabel,
    danger: danger,
    collectTreasurerName: Boolean(options && options.collectTreasurerName)
  });
  return new Promise(function(resolve) {
    periodActionCancel.onclick = function() {
      closePeriodDialog();
      resolve(false);
    };
    periodActionConfirm.onclick = function() {
      if (options && options.collectTreasurerName) {
        const name = periodTreasurerName.value.trim();
        if (!name) {
          periodTreasurerError.hidden = false;
          periodTreasurerName.focus();
          return;
        }
        resolve(name);
      } else {
        resolve(true);
      }
      closePeriodDialog();
    };
    if (!(options && options.collectTreasurerName)) {
      (danger ? periodActionCancel : periodActionConfirm).focus();
    }
  });
}

function showPeriodProgress(title, message) {
  openPeriodDialog(title, message, { busy: true });
}

function showPeriodResult(title, message, isError) {
  openPeriodDialog(title, message, {
    confirmLabel: 'Tutup',
    success: !isError,
    danger: Boolean(isError),
    symbol: isError ? '!' : '✓'
  });
  periodActionCancel.hidden = true;
  periodActionConfirm.onclick = closePeriodDialog;
  periodActionConfirm.focus();
}

async function requestPeriodAction(action) {
  if (action === 'undo' && !undoablePeriod) {
    const message = 'Tidak ada periode terbaru yang aman untuk di-undo.';
    setSettingsStatus(message);
    showPeriodResult('Undo tidak tersedia', message, true);
    return;
  }
  if (action === 'restore' && !periodRecoverySelect.value) {
    const message = 'Pilih cadangan periode yang akan dipulihkan.';
    setSettingsStatus(message);
    showPeriodResult('Pilih cadangan', message, true);
    return;
  }
  if (action === 'deleteBackup' && !periodRecoverySelect.value) {
    const message = 'Pilih cadangan periode yang akan dihapus permanen.';
    setSettingsStatus(message);
    showPeriodResult('Pilih cadangan', message, true);
    return;
  }
  if (action === 'delete' && !periodDeleteSelect.value) {
    const message = 'Pilih periode yang akan dikeluarkan dari daftar aktif.';
    setSettingsStatus(message);
    showPeriodResult('Pilih periode', message, true);
    return;
  }

  const nextPeriod = getNextPeriodLabel();
  const selectedBackup = periodRecoverySelect.selectedOptions[0];
  const selectedDeletePeriod = periodDeleteSelect.value;
  const message = action === 'create'
    ? 'Buat tab periode OSIS ' + nextPeriod + ' sekarang? Tab periode lama dan catatannya tetap disimpan. Bulan ' + getCurrentMonthLabel() + ' dibuat lebih dulu; bulan berikutnya muncul otomatis saat waktunya tiba.'
    : action === 'undo'
      ? 'Undo akan memindahkan periode OSIS ' + undoablePeriod +
        ' ke cadangan tersembunyi, bukan menghapusnya permanen. Undo hanya tersedia jika isi tab masih sama seperti saat dibuat. Lanjutkan?'
      : action === 'delete'
        ? 'Keluarkan periode OSIS ' + selectedDeletePeriod +
          ' dari daftar aktif? Tab dan seluruh catatannya akan dipindahkan ke cadangan tersembunyi, bukan dihapus permanen. Periode dapat dipulihkan dari Pengaturan. Lanjutkan?'
        : action === 'deleteBackup'
          ? 'Hapus cadangan ' + selectedBackup.textContent +
            ' secara permanen? Data tidak dapat dipulihkan setelah dihapus.'
          : 'Pulihkan ' + selectedBackup.textContent +
            ' sebagai tab periode yang dapat dibuka kembali? Isi catatan tidak akan diubah.';
  const confirmLabel = action === 'delete'
    ? 'Pindahkan ke cadangan'
    : action === 'deleteBackup'
      ? 'Hapus permanen'
    : action === 'restore'
      ? 'Pulihkan periode'
      : action === 'undo'
        ? 'Undo periode'
        : 'Buat periode';
  const confirmed = await showPeriodDecision(
    action === 'delete'
      ? 'Konfirmasi hapus periode'
      : action === 'deleteBackup'
        ? 'Konfirmasi hapus permanen'
      : action === 'restore'
        ? 'Konfirmasi pemulihan'
        : action === 'undo'
          ? 'Konfirmasi undo periode'
          : 'Konfirmasi periode baru',
    message,
    confirmLabel,
    'Batal',
    action === 'delete' || action === 'deleteBackup',
    { collectTreasurerName: action === 'create' }
  );
  if (!confirmed) {
    return;
  }
  const treasurerName = action === 'create' ? confirmed : '';

  const requiresFreshPassword =
    action === 'delete' || action === 'deleteBackup';
  if (!passwordKelola || requiresFreshPassword) {
    periodActionRequested = action;
    periodActionTreasurerName = treasurerName;
    const continueToPassword = await showPeriodDecision(
      'Password diperlukan',
      'Untuk ' + (
        action === 'delete'
          ? 'menghapus periode'
          : action === 'deleteBackup'
            ? 'menghapus cadangan secara permanen'
            : 'melanjutkan tindakan ini'
      ) +
        ', masukkan password Kelola Data. Setelah diverifikasi, proses akan berjalan dan ditampilkan di layar.',
      'Buka Kelola Data',
      'Batal'
    );
    if (!continueToPassword) {
      periodActionRequested = '';
      periodActionTreasurerName = '';
      setSettingsStatus('Tindakan periode dibatalkan.');
      return;
    }
    if (requiresFreshPassword) {
      passwordKelola = '';
      document.getElementById('managementContent').hidden = true;
      document.getElementById('editGate').hidden = false;
    }
    showSection(sectionKelolaData);
    return;
  }

  executePeriodAction(action, treasurerName);
}

function updateUndoPeriodButton(periodLabel) {
  const button = document.getElementById('btnUndoPeriod');
  undoablePeriod = typeof periodLabel === 'string' ? periodLabel : '';
  button.hidden = !undoablePeriod;
  button.textContent = undoablePeriod
    ? 'Undo periode ' + undoablePeriod
    : 'Undo periode terbaru';
}

function updatePeriodRecoveryOptions(recoveryPeriods) {
  const controls = document.getElementById('periodRecoveryControls');
  const backups = Array.isArray(recoveryPeriods) ? recoveryPeriods : [];
  periodRecoverySelect.replaceChildren(
    new Option('Pilih cadangan...', '')
  );
  backups.forEach(function(backup) {
    periodRecoverySelect.add(
      new Option(backup.label, backup.backupSheetName)
    );
  });
  controls.hidden = backups.length === 0;
  updateRecoveryActionButtons();
}

function updateRecoveryActionButtons() {
  const noSelection = !periodRecoverySelect.value;
  document.getElementById('btnRestorePeriod').disabled = noSelection;
  deleteBackupButton.disabled = noSelection;
}

function updatePeriodDeletionOptions(periods) {
  const options = Array.isArray(periods) ? periods : [];
  periodDeleteSelect.replaceChildren(
    new Option('Pilih periode...', '')
  );
  options.forEach(function(period) {
    periodDeleteSelect.add(new Option(period, period));
  });
  document.getElementById('periodDeleteNote').textContent = options.length <= 1
    ? 'Periode aktif terakhir tidak dapat dikeluarkan.'
    : 'Tab dan catatan dipindahkan ke cadangan tersembunyi; periode dapat dipulihkan.';
  updateDeletePeriodButton();
}

function updateDeletePeriodButton() {
  deletePeriodButton.disabled =
    periodActionInProgress ||
    daftarPeriode.length <= 1 ||
    !periodDeleteSelect.value;
}

function getNextPeriodLabel() {
  const latest = daftarPeriode[daftarPeriode.length - 1] || '';
  if (typeof latest !== 'string') {
    return 'berikutnya';
  }
  const match = latest.match(/^(\d{4})\/(\d{4})$/);
  return match
    ? (Number(match[1]) + 1) + '/' + (Number(match[2]) + 1)
    : 'berikutnya';
}

async function loadPeriods(preferredPeriod, silent) {
  const requestId = ++periodViewRequestId;
  setPeriodDataLoading(true);
  try {
    const bootstrapUrl = preferredPeriod
      ? API_URL + '?action=bootstrap&period=' + encodeURIComponent(preferredPeriod)
      : API_URL + '?action=bootstrap';
    const response = await fetch(bootstrapUrl);
    const result = await bacaResponseJSON(response);
    if (requestId !== periodViewRequestId) {
      return true;
    }
    if (
      !result.success ||
      !Array.isArray(result.data) ||
      !result.data.length ||
      !result.dashboard ||
      !Array.isArray(result.dashboard.months) ||
      !result.dashboard.summary
    ) {
      throw new Error(result.message || 'Data awal aplikasi tidak valid.');
    }

    daftarPeriode = result.data;
    updatePeriodRecoveryOptions(result.recoveryPeriods);
    updatePeriodDeletionOptions(daftarPeriode);
    document.getElementById('btnCreatePeriod').textContent =
      'Buat periode ' + getNextPeriodLabel();
    periodSelect.replaceChildren();
    daftarPeriode.forEach(function(period) {
      periodSelect.add(new Option(period, period));
    });

    const period = preferredPeriod && daftarPeriode.indexOf(preferredPeriod) !== -1
      ? preferredPeriod
      : result.defaultPeriod || daftarPeriode[daftarPeriode.length - 1];
    selectedPeriod = period;
    if (daftarPeriode.indexOf(selectedPeriod) === -1) {
      throw new Error('Periode aktif dari server tidak tersedia.');
    }
    periodSelect.value = selectedPeriod;
    updatePeriodLabel(selectedPeriod);

    const results = await Promise.all([
      loadMonths(silent, period, requestId, result.dashboard),
      loadRingkasan(period, requestId, result.dashboard.summary)
    ]);
    if (requestId !== periodViewRequestId) {
      return true;
    }
    const synchronized = results.every(Boolean);
    if (synchronized) {
      setPeriodDataLoading(false);
    } else {
      setPeriodDataLoadError();
    }
    if (!synchronized && !silent) {
      const message =
        'Sebagian data periode gagal dimuat. Periksa koneksi, lalu muat ulang halaman.';
      document.getElementById('summaryStatus').textContent =
        'Gagal menyinkronkan data periode';
      showPeriodResult('Sinkronisasi gagal', message, true);
    }
    return synchronized;
  } catch (error) {
    if (requestId !== periodViewRequestId) {
      return true;
    }
    console.error(error);
    setPeriodDataLoadError();
    if (!silent) {
      const message = 'Gagal mengambil data awal aplikasi: ' + error.message;
      document.getElementById('summaryStatus').textContent =
        'Gagal memuat periode OSIS';
      showPeriodResult('Periode gagal dimuat', message, true);
    }
    return false;
  }
}

async function refreshPeriodViews(preferredPeriod) {
  return loadPeriods(preferredPeriod, true);
}

async function loadCurrentPeriodData(silent) {
  const requestId = ++periodViewRequestId;
  const period = selectedPeriod;
  setPeriodDataLoading(true);
  try {
    const response = await fetch(
      API_URL + '?action=dashboard&period=' + encodeURIComponent(period)
    );
    const result = await bacaResponseJSON(response);
    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }
    if (
      !result.success ||
      !result.data ||
      !Array.isArray(result.data.months) ||
      !result.data.summary
    ) {
      throw new Error(result.message || 'Data dashboard tidak valid.');
    }

    const results = await Promise.all([
      loadMonths(silent, period, requestId, result.data),
      loadRingkasan(period, requestId, result.data.summary)
    ]);
    if (requestId === periodViewRequestId) {
      if (results.every(Boolean)) {
        setPeriodDataLoading(false);
      } else {
        setPeriodDataLoadError();
      }
    }
    return requestId !== periodViewRequestId || results.every(Boolean);
  } catch (error) {
    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }
    console.error(error);
    setPeriodDataLoadError();
    if (!silent) {
      showPeriodResult(
        'Data periode gagal dimuat',
        'Gagal mengambil data Google Sheets: ' + error.message,
        true
      );
    }
    return false;
  }
}

async function executePeriodAction(action, treasurerName) {
  const newPeriodTreasurerName = action === 'create'
    ? String(treasurerName || periodActionTreasurerName || '').trim()
    : '';
  if (action === 'create') {
    periodActionTreasurerName = '';
  }
  const createButton = document.getElementById('btnCreatePeriod');
  const undoButton = document.getElementById('btnUndoPeriod');
  const restoreButton = document.getElementById('btnRestorePeriod');
  deleteBackupButton.disabled = true;
  periodActionInProgress = true;
  createButton.disabled = true;
  undoButton.disabled = true;
  deletePeriodButton.disabled = true;
  restoreButton.disabled = true;
  let serverConfirmed = false;
  const progressTitle = action === 'create'
    ? 'Menambahkan periode'
    : action === 'delete'
      ? 'Menghapus periode'
      : action === 'deleteBackup'
        ? 'Menghapus cadangan'
      : action === 'undo'
        ? 'Menjalankan undo'
        : 'Memulihkan periode';
  const progressMessage = action === 'create'
    ? 'Sedang membuat tab periode dan menyiapkan bulan berjalan. Mohon tunggu.'
    : action === 'delete'
      ? 'Sedang memindahkan tab periode ke cadangan dan memperbarui daftar periode. Mohon tunggu.'
      : action === 'deleteBackup'
        ? 'Sedang menghapus cadangan secara permanen. Mohon tunggu.'
      : action === 'undo'
        ? 'Sedang memeriksa keamanan lalu memindahkan periode ke cadangan. Mohon tunggu.'
        : 'Sedang mengembalikan tab periode dari cadangan. Mohon tunggu.';
  setSettingsStatus(progressMessage);
  showPeriodProgress(progressTitle, progressMessage);

  try {
    const actionName = action === 'create'
      ? 'buatPeriodeTerbaru'
      : action === 'undo'
        ? 'undoPeriodeTerbaru'
        : action === 'delete'
          ? 'hapusPeriode'
          : action === 'deleteBackup'
            ? 'hapusCadanganPeriode'
            : 'pulihkanPeriodeUndo';
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: actionName,
        password: passwordKelola,
        namaBendahara: action === 'create'
          ? newPeriodTreasurerName
          : undefined,
        period: action === 'delete'
          ? periodDeleteSelect.value
          : undefined,
        backupSheetName: action === 'restore' || action === 'deleteBackup'
          ? periodRecoverySelect.value
          : undefined
      })
    });
    const result = await bacaResponseJSON(response);
    if (!result.success) {
      throw new Error(
        result.message ||
        (action === 'create'
          ? 'Gagal membuat periode terbaru.'
          : action === 'undo'
            ? 'Gagal melakukan undo periode.'
            : action === 'delete'
              ? 'Gagal menghapus periode.'
              : action === 'deleteBackup'
                ? 'Gagal menghapus cadangan.'
              : 'Gagal memulihkan periode dari cadangan.')
      );
    }

    serverConfirmed = true;
    const synchronized = await refreshPeriodViews(result.period);
    if (!synchronized) {
      const message =
        'Server mengonfirmasi tindakan, tetapi tampilan gagal disinkronkan. Muat ulang halaman sebelum tindakan berikutnya.';
      setSettingsStatus(message);
      showPeriodResult('Tindakan berhasil, sinkronisasi gagal', message, true);
      return;
    }
    const successMessage = result.message || 'Tindakan periode berhasil.';
    setSettingsStatus(successMessage);
    showPeriodResult('Tindakan selesai', successMessage, false);
  } catch (error) {
    console.error(error);
    const synchronized = await refreshPeriodViews();
    let message;
    if (serverConfirmed) {
      message =
        'Tindakan berhasil di server, tetapi tampilan gagal disinkronkan. Muat ulang halaman sebelum tindakan berikutnya.';
      setSettingsStatus(message);
      showPeriodResult('Tindakan berhasil, sinkronisasi gagal', message, true);
    } else if (synchronized) {
      message =
        (error.message || 'Tindakan periode gagal.') +
        ' Data telah dimuat ulang dari server; pastikan hasilnya sebelum mencoba lagi.';
      setSettingsStatus(message);
      showPeriodResult('Tindakan tidak berhasil', message, true);
    } else {
      message =
        'Hasil tindakan belum dapat dipastikan dan sinkronisasi gagal. Jangan ulangi tindakan; muat ulang halaman dan periksa Google Sheets.';
      setSettingsStatus(message);
      showPeriodResult('Hasil belum dapat dipastikan', message, true);
    }
  } finally {
    periodActionInProgress = false;
    createButton.disabled = false;
    undoButton.disabled = false;
    updateDeletePeriodButton();
    updateRecoveryActionButtons();
  }
}


/* =========================================
   AMBIL DAFTAR BULAN
========================================= */

async function loadMonths(silent, period, requestId, dashboardData) {

  try {

    let result;
    if (dashboardData) {
      result = {
        success: true,
        data: dashboardData.months,
        undoPeriod: dashboardData.summary.undoPeriod
      };
    } else {
      const response = await fetch(
        API_URL +
        '?action=months&period=' +
        encodeURIComponent(period)
      );
      result = await bacaResponseJSON(response);
    }

    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }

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
    updateUndoPeriodButton(result.undoPeriod);
    pilihBulanSekarang();
    return true;

  }

  catch (error) {

    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }
    console.error(error);

    if (!silent) {
      showPeriodResult(
        'Daftar bulan gagal dimuat',
        'Gagal mengambil daftar bulan: ' + error.message,
        true
      );
    }
    return false;

  }

}


/* =========================================
   LOAD RINGKASAN SELURUH PERIODE
========================================= */

async function loadRingkasan(period, requestId, summaryData) {

  const summaryStatus =
    document.getElementById('summaryStatus');

  setRecentActivityMessage('Memuat catatan terbaru...');
  setSummaryLoading(true);
  setTransactionsLoading(true);

  try {

    summaryStatus.textContent = 'Memuat...';

    let result;
    if (summaryData) {
      result = {
        success: true,
        data: summaryData
      };
    } else {
      const response = await fetch(
        API_URL + '?action=ringkasan&period=' +
        encodeURIComponent(period)
      );
      result = await bacaResponseJSON(response);
    }

    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }

    if (!result.success) {
      throw new Error(result.message);
    }

    const summary = result.data;
    transaksiRingkasan = summary.transaksi;
    ringkasanDimuat = true;
    updateUndoPeriodButton(summary.undoPeriod);

    document.getElementById('totalSaldo').textContent =
      formatRupiah(summary.totalSaldo);
    const saldoAwalPeriode = Number(summary.saldoAwalPeriode) || 0;
    document.getElementById('balanceContext').textContent =
      saldoAwalPeriode
        ? 'Termasuk saldo awal ' + formatRupiah(saldoAwalPeriode) +
          ' dari periode sebelumnya'
        : 'Saldo awal periode ini Rp0';

    document.getElementById('totalPemasukan').textContent =
      formatRupiah(summary.totalPemasukan);

    document.getElementById('totalPengeluaran').textContent =
      formatRupiah(summary.totalPengeluaran);

    setSummaryLoading(false);

    if (Array.isArray(summary.aktivitasTerbaru)) {
      renderRecentActivity(summary.aktivitasTerbaru);
    } else {
      setRecentActivityMessage(
        'Log waktu input belum tersedia. Perbarui deployment Apps Script.'
      );
    }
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

    if (requestId !== periodViewRequestId || period !== selectedPeriod) {
      return true;
    }
    console.error(error);
    setSummaryLoading(false);
    setTransactionsLoading(false);
    setRecentActivityMessage('Gagal memuat catatan terbaru.');
    summaryStatus.textContent =
      'Gagal memuat ringkasan';
    document.getElementById('monthlyReportBody').innerHTML =
      '<tr><td colspan="4" class="report-empty">Gagal memuat laporan bulanan.</td></tr>';
    return false;

  }

}

function renderRecentActivity(activities) {
  const recentActivityList =
    document.getElementById('recentActivityList');
  const actionLabels = {
    ditambahkan: 'Ditambahkan',
    diedit: 'Diedit',
    dihapus: 'Dihapus'
  };
  const actionClasses = {
    ditambahkan: 'recent-activity-action-added',
    diedit: 'recent-activity-action-edited',
    dihapus: 'recent-activity-action-deleted'
  };

  if (activities.some(function(item) {
    const action = item && (item.aksi || 'ditambahkan');
    return !item ||
      !Number.isFinite(Date.parse(item.createdAt)) ||
      !Object.prototype.hasOwnProperty.call(actionLabels, action);
  })) {
    setRecentActivityMessage('Data perubahan terbaru tidak valid.');
    return;
  }

  const recentChanges = activities
    .slice()
    .sort(function(first, second) {
      return Date.parse(second.createdAt) - Date.parse(first.createdAt);
    })
    .slice(0, 2);

  if (recentChanges.length === 0) {
    setRecentActivityMessage(
      'Belum ada perubahan catatan yang tercatat.'
    );
    return;
  }

  recentActivityList.innerHTML = recentChanges.map(function(item) {
    const action = item.aksi || 'ditambahkan';
    const isIncome = item.jenis === 'Pemasukan';
    const badgeClass = isIncome
      ? 'badge-pemasukan'
      : 'badge-pengeluaran';
    const amountClass = isIncome
      ? 'amount-positive'
      : 'amount-negative';
    const keterangan = String(item.keterangan || '').trim();
    const waktuInput = new Date(item.createdAt).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <li class="recent-activity-item">
        <div class="recent-activity-main">
          <div class="recent-activity-title">
            <strong>${escapeHTML(item.namaBarang || 'Tanpa nama')}</strong>
            <span class="recent-activity-action ${actionClasses[action]}">${actionLabels[action]}</span>
            <span class="badge ${badgeClass}">${escapeHTML(item.jenis)}</span>
          </div>
          ${keterangan
            ? `<p class="recent-activity-note">${escapeHTML(keterangan)}</p>`
            : ''}
          <div class="recent-activity-meta">
            <span>Dicatat ${escapeHTML(waktuInput)}</span>
            <span>Tanggal transaksi ${escapeHTML(item.tanggal || 'tidak tersedia')}</span>
            <span>Penginput <strong>${escapeHTML(item.diinputOleh || 'Tidak diketahui')}</strong></span>
          </div>
        </div>
        <strong class="recent-activity-amount ${amountClass}">${formatRupiah(item.nominal)}</strong>
      </li>
    `;
  }).join('');
}

function setRecentActivityMessage(message) {
  document.getElementById('recentActivityList').innerHTML =
    `<li class="recent-activity-empty">${escapeHTML(message)}</li>`;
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
    tr.dataset.period = selectedPeriod;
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
    reportRiwayatBody.classList.remove(
      'transaction-body-loading'
    );
    return;
  }

  riwayatBody.classList.add(
    'transaction-body-loading'
  );
  reportRiwayatBody.classList.add(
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
  reportRiwayatBody.innerHTML = Array.from(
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
        </tr>
      `;
    }
  ).join('');
  loadingRiwayat.style.display = 'none';

}

function setRecentActivityLoading(isLoading) {
  if (!isLoading) {
    return;
  }

  document.getElementById('recentActivityList').innerHTML = Array.from(
    { length: 2 },
    function() {
      return `
        <li class="recent-activity-skeleton" aria-hidden="true">
          <div>
            <span></span>
            <span></span>
          </div>
          <span></span>
        </li>
      `;
    }
  ).join('');
}

function setMonthlyReportLoading(isLoading) {
  const monthlySummary = document.getElementById('reportChart');
  monthlySummary.classList.toggle('is-period-loading', isLoading);
  if (!isLoading) {
    return;
  }

  document.getElementById('monthlyReportBody').innerHTML = Array.from(
    { length: 3 },
    function() {
      return `
        <tr class="skeleton-row" aria-hidden="true">
          <td><span></span></td>
          <td><span></span></td>
          <td><span></span></td>
          <td><span></span></td>
        </tr>
      `;
    }
  ).join('');
}

function setPeriodDataLoading(isLoading) {
  setSummaryLoading(isLoading);
  setTransactionsLoading(isLoading);
  if (!isLoading) {
    setMonthlyReportLoading(false);
    return;
  }

  document.getElementById('summaryStatus').textContent = 'Memuat...';
  setRecentActivityLoading(true);
  setMonthlyReportLoading(true);
}

function setPeriodDataLoadError() {
  setPeriodDataLoading(false);
  transaksiRingkasan = [];
  document.getElementById('totalSaldo').textContent = '—';
  document.getElementById('totalPemasukan').textContent = '—';
  document.getElementById('totalPengeluaran').textContent = '—';
  document.getElementById('balanceContext').textContent =
    'Data periode gagal dimuat';
  document.getElementById('summaryStatus').textContent =
    'Gagal memuat data';
  document.getElementById('recentActivityList').innerHTML =
    '<li class="recent-activity-empty">Catatan terbaru gagal dimuat.</li>';
  riwayatBody.innerHTML =
    '<tr><td class="report-empty" colspan="8">Data periode gagal dimuat.</td></tr>';
  reportRiwayatBody.innerHTML =
    '<tr><td class="report-empty" colspan="7">Data periode gagal dimuat.</td></tr>';
  document.getElementById('monthlyReportBody').innerHTML =
    '<tr><td class="report-empty" colspan="4">Data periode gagal dimuat.</td></tr>';
  loadingRiwayat.style.display = 'none';

  const chart = document.getElementById('monthlyChart');
  const context = chart.getContext('2d');
  if (context) {
    context.clearRect(0, 0, chart.width, chart.height);
  }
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
    period: row.dataset.period || selectedPeriod,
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

    await loadCurrentPeriodData();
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
      period: selectedPeriod,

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


      await loadCurrentPeriodData();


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
      periodActionTreasurerName = '';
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
        executePeriodAction(action, periodActionTreasurerName);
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
  const wasHidden = section.hidden;
  const activeTabIndex = section === sectionLaporan
    ? 0
    : section === sectionKelolaData
      ? 1
      : 2;
  sectionLaporan.hidden = section !== sectionLaporan;
  sectionKelolaData.hidden = section !== sectionKelolaData;
  sectionSettings.hidden = section !== sectionSettings;
  document.querySelector('.section-tabs').dataset.activeTab =
    String(activeTabIndex);

  if (wasHidden) {
    section.classList.remove('is-entering');
    void section.offsetWidth;
    section.classList.add('is-entering');
  }

  [
    ['btnLaporan', sectionLaporan],
    ['btnKelolaData', sectionKelolaData],
    ['btnSettings', sectionSettings]
  ].forEach(function(item) {
    const button = document.getElementById(item[0]);
    const isActive = section === item[1];
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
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
  periodYangAkanDihapus = selectedPeriod;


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
      periodYangAkanDihapus = '';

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
                  period: periodYangAkanDihapus,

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


        await loadCurrentPeriodData();


        tampilkanSuccessPopup(
          result.message ||
          'Transaksi berhasil dihapus.'
        );


        rowYangAkanDihapus =
          null;
        periodYangAkanDihapus = '';

      }

      catch (error) {

        tampilkanErrorPopup(
          error.message ||
          'Gagal menghapus transaksi.'
        );

      }

    }
  );