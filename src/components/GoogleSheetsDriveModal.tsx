import React, { useState, useEffect, useRef } from 'react';
import { X, Database, FileSpreadsheet, HardDrive, Check, Copy, RefreshCw, Upload, ExternalLink, ShieldCheck, AlertCircle, FileCode, CheckCircle2, Cloud, Sparkles } from 'lucide-react';
import { FarmerData, RTData, WebsiteSettings, NewsArticle, PerangkatDesa } from '../types';
import { APP_SCRIPT_CODE } from '../data/appScriptTemplate';
import { uploadFileToDrive } from '../data/syncService';

interface GoogleSheetsDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmerList: FarmerData[];
  setFarmerList: React.Dispatch<React.SetStateAction<FarmerData[]>>;
  rtDataList: RTData[];
  setRtDataList: React.Dispatch<React.SetStateAction<RTData[]>>;
  websiteSettings: WebsiteSettings;
  setWebsiteSettings: React.Dispatch<React.SetStateAction<WebsiteSettings>>;
  newsList: NewsArticle[];
  setNewsList: React.Dispatch<React.SetStateAction<NewsArticle[]>>;
  officialsList?: PerangkatDesa[];
  setOfficialsList?: React.Dispatch<React.SetStateAction<PerangkatDesa[]>>;
}

export const GoogleSheetsDriveModal: React.FC<GoogleSheetsDriveModalProps> = ({
  isOpen,
  onClose,
  farmerList,
  setFarmerList,
  rtDataList,
  setRtDataList,
  websiteSettings,
  setWebsiteSettings,
  newsList,
  setNewsList,
  officialsList = [],
  setOfficialsList,
}) => {
  const [webAppUrl, setWebAppUrl] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [testingConnection, setTestingConnection] = useState<boolean>(false);
  const [syncingData, setSyncingData] = useState<boolean>(false);
  const [pullingData, setPullingData] = useState<boolean>(false);
  const [uploadingDrive, setUploadingDrive] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedUrl = localStorage.getItem('TLOGOWATU_APPSCRIPT_URL') || '';
    setWebAppUrl(savedUrl);
    const savedLastSync = localStorage.getItem('TLOGOWATU_LAST_SYNC');
    if (savedLastSync) setLastSyncTime(savedLastSync);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(APP_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleSaveUrl = (url: string) => {
    setWebAppUrl(url);
    const clean = url.trim();
    localStorage.setItem('TLOGOWATU_APPSCRIPT_URL', clean);
    fetch('/api/data/save-appscript-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appScriptUrl: clean })
    }).catch(() => {});
  };

  const handleTestConnection = async () => {
    if (!webAppUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Silakan masukkan URL Apps Script Web App terlebih dahulu.' });
      return;
    }

    const cleanUrl = webAppUrl.trim();

    if (cleanUrl.includes('/edit') || cleanUrl.includes('/home') || cleanUrl.includes('/projects/')) {
      setStatusMessage({
        type: 'error',
        text: 'URL yang dimasukkan adalah URL Editor Apps Script. Harap gunakan URL Web App yang berakhiran "/exec" (dari menu Deploy -> New deployment -> Web app).'
      });
      return;
    }

    setTestingConnection(true);
    setStatusMessage({ type: 'info', text: 'Menghubungkan ke Google Apps Script & Sheets...' });

    try {
      const res = await fetch('/api/google/appscript-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webAppUrl: cleanUrl,
          payload: { action: 'test' }
        })
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: 'success',
          text: `Koneksi Berhasil! Google Apps Script & Google Sheets terhubung sempurna.${data.spreadsheetName ? ' (Spreadsheet: ' + data.spreadsheetName + ')' : ''}`
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: `Gagal terhubung: ${data.error || 'Respons tidak valid. Pastikan Web App di-Deploy dengan Akses: Siapa saja (Anyone).'}`
        });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Error koneksi: ${err.message || 'Gagal menghubungi server'}` });
    } finally {
      setTestingConnection(false);
    }
  };

  const handlePushAllToSheets = async () => {
    if (!webAppUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Silakan masukkan URL Apps Script Web App terlebih dahulu.' });
      return;
    }

    setSyncingData(true);
    setStatusMessage({ type: 'info', text: 'Mengirimkan seluruh data (Petani, RT, Website, Berita) ke Google Sheets...' });

    try {
      const payload = {
        action: 'saveAllData',
        data: {
          petani: farmerList,
          rtData: rtDataList,
          perangkat: officialsList,
          settings: websiteSettings,
          berita: newsList
        }
      };

      const res = await fetch('/api/google/appscript-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webAppUrl: webAppUrl.trim(),
          payload
        })
      });

      const result = await res.json();
      if (result.success) {
        const now = new Date().toLocaleString('id-ID');
        setLastSyncTime(now);
        localStorage.setItem('TLOGOWATU_LAST_SYNC', now);
        setStatusMessage({ type: 'success', text: 'Berhasil! Seluruh data website (Daftar Petani/Peternak per RT, Perangkat Desa, Berita, & Pengaturan) telah tersimpan di Google Sheets.' });
      } else {
        setStatusMessage({ type: 'error', text: `Gagal Sync: ${result.error || 'Terjadi kesalahan'}` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Error Sync: ${err.message || 'Gagal tersambung'}` });
    } finally {
      setSyncingData(false);
    }
  };

  const handlePullAllFromSheets = async () => {
    if (!webAppUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Silakan masukkan URL Apps Script Web App terlebih dahulu.' });
      return;
    }

    setPullingData(true);
    setStatusMessage({ type: 'info', text: 'Mengambil data terbaru dari Google Sheets...' });

    try {
      const url = `${webAppUrl.trim()}${webAppUrl.includes('?') ? '&' : '?'}action=getAllData`;
      const res = await fetch(url);
      const result = await res.json();

      if (result.success && result.data) {
        if (Array.isArray(result.data.petani) && result.data.petani.length > 0) {
          setFarmerList(result.data.petani);
        }
        if (Array.isArray(result.data.rtData) && result.data.rtData.length > 0) {
          setRtDataList(result.data.rtData);
        }
        if (Array.isArray(result.data.perangkat) && result.data.perangkat.length > 0 && setOfficialsList) {
          setOfficialsList(result.data.perangkat);
        }
        if (result.data.settings && Object.keys(result.data.settings).length > 0) {
          setWebsiteSettings(prev => ({ ...prev, ...result.data.settings }));
        }
        if (Array.isArray(result.data.berita) && result.data.berita.length > 0) {
          setNewsList(result.data.berita);
        }

        const now = new Date().toLocaleString('id-ID');
        setLastSyncTime(now);
        localStorage.setItem('TLOGOWATU_LAST_SYNC', now);
        setStatusMessage({ type: 'success', text: 'Berhasil menarik data terbaru dari Google Sheets!' });
      } else {
        setStatusMessage({ type: 'error', text: `Gagal Narik Data: ${result.error || 'Data kosong/tidak sesuai'}` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Error Pull Data: ${err.message || 'Gagal koneksi'}` });
    } finally {
      setPullingData(false);
    }
  };

  const handleUploadFileToDrive = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!webAppUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Harap masukkan dan simpan URL Apps Script terlebih dahulu.' });
      return;
    }

    setUploadingDrive(true);
    setStatusMessage({ type: 'info', text: `Mengupload "${file.name}" ke Google Drive Vault...` });

    try {
      const result = await uploadFileToDrive(file);
      if (result.success && result.fileUrl) {
        setStatusMessage({
          type: 'success',
          text: `File "${file.name}" berhasil disimpan di Google Drive! URL Gambar: ${result.fileUrl}`
        });
      } else {
        setStatusMessage({ type: 'error', text: `Gagal upload ke Drive: ${result.error || 'Tidak diketahui'}` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Error Upload Drive: ${err.message || 'Gagal'}` });
    } finally {
      setUploadingDrive(false);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#c1ecd4] my-8 flex flex-col">
        
        {/* Header Modal */}
        <div className="p-6 bg-gradient-to-r from-[#012d1d] via-[#1b4332] to-[#2d6a4f] text-white flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-2xl border border-white/20">
              <FileSpreadsheet className="w-6 h-6 text-[#fdc796]" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                Database Google Sheets & Google Drive
              </h2>
              <p className="text-xs text-[#c1ecd4]">
                Integrasi Otomatis Apps Script, Google Sheets & Storage Folder Drive Desa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 flex-1 text-[#012d1d]">
          
          {/* Status Alert Banner */}
          {statusMessage && (
            <div className={`p-4 rounded-2xl flex items-start gap-3 border text-xs font-semibold animate-in fade-in ${
              statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
              statusMessage.type === 'error' ? 'bg-rose-50 text-rose-900 border-rose-200' :
              'bg-amber-50 text-amber-900 border-amber-200'
            }`}>
              {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /> :
               statusMessage.type === 'error' ? <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" /> :
               <RefreshCw className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 animate-spin" />}
              <div className="break-all">{statusMessage.text}</div>
            </div>
          )}

          {/* STEP 1: Apps Script Generator */}
          <div className="p-5 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2]/50 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#1b4332] text-white flex items-center justify-center text-xs font-bold">1</span>
                <h3 className="font-extrabold text-sm text-[#012d1d] flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-[#1b4332]" />
                  Kode Google Apps Script (`Code.gs`)
                </h3>
              </div>
              <button
                onClick={handleCopyCode}
                className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#c1ecd4]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Tersalin!' : 'Salin Kode Script'}</span>
              </button>
            </div>

            <p className="text-xs text-[#717973] leading-relaxed">
              Salin kode Google Apps Script berikut, lalu buka Google Spreadsheet Anda &gt; menu <b>Ekstensi</b> &gt; <b>Apps Script</b> &gt; tempel kode &gt; lalu Deploy sebagai <b>Aplikasi Web (Web App)</b>.
            </p>

            <div className="relative">
              <textarea
                readOnly
                rows={4}
                value={APP_SCRIPT_CODE}
                className="w-full p-3 bg-[#001810] text-[#c1ecd4] font-mono text-[11px] rounded-xl focus:outline-none border border-[#1b4332] resize-none"
              />
            </div>
          </div>

          {/* STEP 2: Input URL Web App */}
          <div className="p-5 bg-white rounded-2xl border-2 border-[#1b4332]/30 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#1b4332] text-white flex items-center justify-center text-xs font-bold">2</span>
              <h3 className="font-extrabold text-sm text-[#012d1d] flex items-center gap-1.5">
                <Cloud className="w-4 h-4 text-[#1b4332]" />
                URL Google Apps Script Web App
              </h3>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={webAppUrl}
                onChange={(e) => handleSaveUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-mono text-[#012d1d]"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testingConnection}
                className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-sm disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
                <span>Tes Koneksi</span>
              </button>
            </div>

            {/* Checklist Petunjuk deployment jika tes koneksi gagal */}
            <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs text-[#012d1d] space-y-2">
              <div className="font-extrabold text-[#1b4332] flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#7e562e]" />
                <span>Panduan 4 Langkah Pemasangan Web App yang Benar:</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#414844]">
                <li>Di Google Apps Script, klik tombol biru <b>Deploy (Terapkan)</b> &gt; <b>New deployment (Terapkan Baru)</b>.</li>
                <li>Pilih jenis: <b>Web app (Aplikasi Web)</b>.</li>
                <li>Atur <b>Execute as (Jalankan sebagai)</b> = <i>Me / Saya</i>, dan <b>Who has access (Siapa yang memiliki akses)</b> = <b className="text-emerald-800">Anyone / Siapa saja</b>.</li>
                <li>Klik <b>Deploy</b>, lalu salin URL Web App yang berakhiran <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono text-[#1b4332]">/exec</code> (bukan URL editor).</li>
              </ol>
            </div>

            {lastSyncTime && (
              <p className="text-[11px] text-[#717973] font-medium flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Terakhir Sinkronisasi: <b>{lastSyncTime}</b></span>
              </p>
            )}
          </div>

          {/* STEP 3: Sync Operations & Google Drive Storage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Google Sheets Data Sync */}
            <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="font-extrabold text-xs text-[#012d1d] flex items-center gap-1.5 mb-1">
                  <Database className="w-4 h-4 text-[#1b4332]" />
                  Sinkronisasi Data Google Sheets
                </h4>
                <p className="text-[11px] text-[#717973]">
                  Kirim seluruh data Petani, Data RT, Pengaturan Website, dan Berita ke tab-tab Google Spreadsheet.
                </p>
                <div className="mt-2.5 p-2.5 bg-[#e8f5e9] border border-[#a5d6a7] rounded-xl text-[10.5px] text-[#1b5e20] leading-snug space-y-1">
                  <div><b>⚡ Baris TOTAL di Setiap RT & Total Keseluruhan:</b> Tab <code>Data_Petani</code> & <code>Data_Peternak</code> otomatis dikelompokkan per RT dengan baris subtotal di setiap RT (<code>TOTAL RT 01</code>, dst.) serta baris <code>TOTAL KESELURUHAN DESA</code> di bagian bawah menggunakan formula <code>=SUM(...)</code> untuk jumlah pohon, rata-rata produksi, jumlah panen, dan volume.</div>
                  <div><b>📊 Agregasi Dashboard RT:</b> Panen Alpukat pada Dashboard RT dihitung langsung dari total <code>jumlahPanen</code> pada masing-masing RT di tab <code>Data_Petani</code>.</div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={handlePushAllToSheets}
                  disabled={syncingData}
                  className="w-full bg-[#1b4332] hover:bg-[#012d1d] text-white p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Upload className={`w-4 h-4 ${syncingData ? 'animate-bounce' : ''}`} />
                  <span>{syncingData ? 'Proses Sync...' : 'Kirim Data ke Google Sheets'}</span>
                </button>

                <button
                  onClick={handlePullAllFromSheets}
                  disabled={pullingData}
                  className="w-full bg-white hover:bg-[#c1ecd4]/30 text-[#012d1d] border border-[#1b4332] p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${pullingData ? 'animate-spin' : ''}`} />
                  <span>{pullingData ? 'Menarik Data...' : 'Tarik Data dari Google Sheets'}</span>
                </button>
              </div>
            </div>

            {/* Google Drive Vault Storage */}
            <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="font-extrabold text-xs text-[#012d1d] flex items-center gap-1.5 mb-1">
                  <HardDrive className="w-4 h-4 text-[#1b4332]" />
                  Penyimpanan File Google Drive
                </h4>
                <p className="text-[11px] text-[#717973]">
                  File gambar yang diupload disimpan langsung di folder Google Drive bernama <b>`Desa_Tlogowatu_Media_Vault`</b>.
                </p>
              </div>

              <div className="pt-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleUploadFileToDrive}
                  accept="image/*"
                  className="hidden"
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingDrive}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-[#fdc796]" />
                  <span>{uploadingDrive ? 'Mengupload ke Drive...' : 'Upload Gambar ke Google Drive'}</span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#f4fafd] border-t border-[#c1c8c2] flex items-center justify-between rounded-b-3xl">
          <span className="text-[11px] text-[#717973]">
            Sistem Database Desa Tlogowatu &copy; Integrated Google Sheets & Drive
          </span>
          <button
            onClick={onClose}
            className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all"
          >
            Selesai
          </button>
        </div>

      </div>
    </div>
  );
};
