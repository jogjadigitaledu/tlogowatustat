import React, { useState } from 'react';
import { VillageContactInfo } from '../types';
import {
  MapPin, Phone, Mail, Clock, MessageSquare, Send, Globe,
  Building2, ShieldCheck, CheckCircle2, Edit3, MessageCircle, ExternalLink,
  Facebook, Instagram, Youtube, User
} from 'lucide-react';

interface HubungiViewProps {
  contactInfo: VillageContactInfo;
  onOpenEditContact: () => void;
}

export const HubungiView: React.FC<HubungiViewProps> = ({
  contactInfo,
  onOpenEditContact
}) => {
  const [namaWarga, setNamaWarga] = useState('');
  const [teleponWarga, setTeleponWarga] = useState('');
  const [kategoriPesan, setKategoriPesan] = useState('Pelayanan Surat Desa');
  const [pesan, setPesan] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const cleanWhatsappNumber = String(contactInfo?.whatsapp || contactInfo?.telepon || '').replace(/[^0-9]/g, '');

  const handleSendWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pesan.trim()) return;

    const formattedText = `Halo Admin Pemdes Tlogowatu,\n\nSaya: ${namaWarga || 'Warga Tlogowatu'}\nNo HP: ${teleponWarga || '-'}\nKategori: ${kategoriPesan}\n\nPesan / Aspirasi:\n${pesan}\n\nTerima kasih.`;
    const waUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(formattedText)}`;

    window.open(waUrl, '_blank');
    setSentSuccess(true);
  };

  const handleSendEmail = () => {
    if (!pesan.trim()) return;
    const subject = `[Layanan Warga - ${kategoriPesan}] Dari ${namaWarga || 'Warga'}`;
    const body = `Nama: ${namaWarga}\nNo HP: ${teleponWarga}\nKategori: ${kategoriPesan}\n\nPesan:\n${pesan}`;
    window.location.href = `mailto:${contactInfo.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSentSuccess(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#1b4332] via-[#012d1d] to-[#1b4332] text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="text-xs font-bold text-[#fdc796] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#c1ecd4]" /> Layanan Aspirasi & Komunikasi Warga
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Hubungi Pemerintah Desa Tlogowatu</h1>
          <p className="text-sm text-[#c1ecd4] leading-relaxed">
            Kami siap melayani kebutuhan informasi administrasi, pengaduan masyarakat, pendataan pertanian & peternakan, serta kemitraan BUMDes.
          </p>
        </div>

        {/* Action Button to Edit Contact Info */}
        <button
          onClick={onOpenEditContact}
          className="bg-[#c1ecd4] text-[#002114] hover:bg-white px-5 py-3 rounded-2xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-md shrink-0 relative z-10"
        >
          <Edit3 className="w-4 h-4 text-[#1b4332]" />
          <span>Edit Informasi Kontak</span>
        </button>
      </div>

      {/* Grid Quick Contact Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Alamat Kantor */}
        <div className="bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#c1ecd4]/50 text-[#1b4332] flex items-center justify-center">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-[#012d1d] text-base">Alamat Balai Desa</h3>
            <p className="text-xs text-[#414844] mt-1 leading-relaxed">
              {contactInfo.alamat}
            </p>
          </div>
          <div className="pt-2 text-[11px] font-mono text-[#717973] border-t border-[#c1c8c2]/50">
            GPS: {contactInfo.koordinat}
          </div>
        </div>

        {/* Card 2: WhatsApp Layanan */}
        <div className="bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#c1ecd4]/50 text-[#1b4332] flex items-center justify-center">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-[#012d1d] text-base">WhatsApp Layanan</h3>
            <p className="text-xs font-bold text-[#1b4332] mt-1">
              {contactInfo.whatsapp}
            </p>
            <p className="text-[11px] text-[#717973] mt-0.5">
              Respon cepat jam kerja Senin - Jumat
            </p>
          </div>
          <div className="pt-2 border-t border-[#c1c8c2]/50">
            <a
              href={`https://wa.me/${cleanWhatsappNumber}?text=Halo%20Admin%20Pemdes%20Tlogowatu,%20saya%20ingin%20bertanya.`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#7e562e] hover:underline flex items-center gap-1"
            >
              <span>Chat WA Langsung</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Card 3: Email & Telepon */}
        <div className="bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#c1ecd4]/50 text-[#1b4332] flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-[#012d1d] text-base">Email & Telepon</h3>
            <p className="text-xs text-[#012d1d] font-semibold mt-1 truncate" title={contactInfo.email}>
              {contactInfo.email}
            </p>
            <p className="text-xs text-[#414844] mt-0.5">
              {contactInfo.telepon}
            </p>
          </div>
          <div className="pt-2 border-t border-[#c1c8c2]/50">
            <a
              href={`mailto:${contactInfo.email}`}
              className="text-xs font-bold text-[#7e562e] hover:underline flex items-center gap-1"
            >
              <span>Kirim Email Resmi</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Card 4: Jam Kerja */}
        <div className="bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#c1ecd4]/50 text-[#1b4332] flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-[#012d1d] text-base">Jam Operasional</h3>
            <p className="text-xs text-[#414844] mt-1 leading-relaxed">
              {contactInfo.jamKerja}
            </p>
          </div>
          <div className="pt-2 text-[11px] text-[#717973] border-t border-[#c1c8c2]/50">
            Sabtu & Minggu: Libur / Pelayanan Darurat via WA
          </div>
        </div>

      </div>

      {/* Main Section: Form Pesan Direct + Map Lokasi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form Pengiriman Aspirasi / Pesan Direct */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
              <MessageSquare className="w-4 h-4 text-[#1b4332]" /> Formulir Pengaduan & Permohonan
            </span>
            <h2 className="text-2xl font-extrabold text-[#012d1d]">Kirim Pesan Langsung ke Kantor Desa</h2>
            <p className="text-xs text-[#717973]">
              Tuliskan pertanyaan atau keluhan Anda. Pesan akan langsung diteruskan ke WhatsApp Admin Pemdes Tlogowatu.
            </p>
          </div>

          {sentSuccess && (
            <div className="p-4 bg-[#c1ecd4]/40 border border-[#1b4332] rounded-2xl text-[#002114] flex items-start gap-3 text-xs">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#1b4332] mt-0.5" />
              <div>
                <p className="font-bold">Pesan Anda Telah Disiapkan!</p>
                <p className="mt-0.5">Aplikasi WhatsApp atau Mail client Anda telah terbuka secara otomatis untuk mengirim pesan ini.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSendWhatsapp} className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Nama Lengkap Warga *</label>
                <input
                  type="text"
                  required
                  value={namaWarga}
                  onChange={(e) => setNamaWarga(e.target.value)}
                  placeholder="Contoh: Pak Supardi (RT 02 Dusun Krajan)"
                  className="w-full p-3 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Nomor WhatsApp / HP *</label>
                <input
                  type="tel"
                  required
                  value={teleponWarga}
                  onChange={(e) => setTeleponWarga(e.target.value)}
                  placeholder="+62 812-xxxx-xxxx"
                  className="w-full p-3 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block">Kategori Topik / Layanan *</label>
              <select
                value={kategoriPesan}
                onChange={(e) => setKategoriPesan(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-semibold text-[#012d1d]"
              >
                <option value="Pelayanan Surat Desa">Pelayanan Surat Pengantar & Administrasi Kependudukan</option>
                <option value="Pendataan Petani Alpukat">Pendataan & Bantuan Bibit Alpukat Mentega</option>
                <option value="Pendataan Peternak Sapi">Pendataan, Pakan & Vaksin Sapi Perah/Potong</option>
                <option value="Kemitraan BUMDes">Kemitraan Penjualan Hasil Panen BUMDes</option>
                <option value="Aspirasi / Pengaduan">Aspirasi Infrastruktur & Pengaduan Fasilitas Publik</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block">Detail Pesan / Pertanyaan *</label>
              <textarea
                required
                rows={5}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Tuliskan pertanyaan, masukan, atau kendala yang Anda hadapi secara rinci..."
                className="w-full p-3 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs leading-relaxed"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="bg-[#1b4332] text-white py-3 px-6 rounded-2xl font-extrabold text-xs hover:bg-[#012d1d] transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <MessageCircle className="w-4 h-4 text-[#c1ecd4]" />
                <span>Kirim via WhatsApp Admin</span>
              </button>

              <button
                type="button"
                onClick={handleSendEmail}
                className="bg-[#e8eff1] text-[#012d1d] py-3 px-6 rounded-2xl font-extrabold text-xs hover:bg-[#c1ecd4] transition-all flex items-center justify-center gap-2 border border-[#c1c8c2]"
              >
                <Mail className="w-4 h-4 text-[#1b4332]" />
                <span>Kirim via Email Resmi</span>
              </button>
            </div>

          </form>
        </div>

        {/* Right Column: Google Maps Location & Social Media */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Map Card */}
          <div className="bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#012d1d] text-base flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#1b4332]" />
                <span>Lokasi Balai Desa Tlogowatu</span>
              </h3>
              <span className="text-[10px] bg-[#c1ecd4] text-[#002114] px-2 py-0.5 rounded-full font-bold">
                Kemalang, Klaten
              </span>
            </div>

            {/* Simulated Interactive Map Display */}
            <div className="w-full h-64 rounded-2xl overflow-hidden relative border border-[#c1c8c2] bg-[#e8eff1]">
              <iframe
                title="Peta Kantor Desa Tlogowatu"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3954.805814529487!2d110.5124!3d-7.5832!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zN8KwMzQnNTkuNSJTIDExM8KwMzAnNDQuNiJF!5e0!3m2!1sid!2sid!4v1650000000000!5m2!1sid!2sid"
                className="w-full h-full border-0"
                loading="lazy"
              ></iframe>
            </div>

            <p className="text-xs text-[#414844] leading-relaxed">
              Berada di koridor utama Jalan Raya Kemalang - Klaten. Dekat dengan Posyandu Desa & Gudang Pendingin Susu BUMDes Tlogo Makmur.
            </p>
          </div>

          {/* Media Sosial Resmi Card */}
          <div className="bg-gradient-to-br from-[#1b4332] to-[#012d1d] text-white p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-white text-base flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#fdc796]" />
              <span>Saluran Media Sosial Resmi</span>
            </h3>

            <p className="text-xs text-[#c1ecd4] leading-relaxed">
              Ikuti dokumentasi panen alpukat mentega, siaran ulang musyawarah desa, dan video edukasi peternakan sapi di media sosial kami:
            </p>

            <div className="space-y-2.5 pt-1 text-xs">
              {contactInfo.sosmed.facebook && (
                <a
                  href={`https://${contactInfo.sosmed.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 p-3 rounded-2xl flex items-center justify-between transition-colors border border-white/10"
                >
                  <span className="flex items-center gap-2.5 font-bold text-white">
                    <Facebook className="w-4 h-4 text-[#fdc796]" />
                    <span>Facebook: {contactInfo.sosmed.facebook}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#c1ecd4]" />
                </a>
              )}

              {contactInfo.sosmed.instagram && (
                <a
                  href={`https://${contactInfo.sosmed.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 p-3 rounded-2xl flex items-center justify-between transition-colors border border-white/10"
                >
                  <span className="flex items-center gap-2.5 font-bold text-white">
                    <Instagram className="w-4 h-4 text-[#fdc796]" />
                    <span>Instagram: {contactInfo.sosmed.instagram}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#c1ecd4]" />
                </a>
              )}

              {contactInfo.sosmed.youtube && (
                <a
                  href={`https://${contactInfo.sosmed.youtube}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/20 p-3 rounded-2xl flex items-center justify-between transition-colors border border-white/10"
                >
                  <span className="flex items-center gap-2.5 font-bold text-white">
                    <Youtube className="w-4 h-4 text-[#fdc796]" />
                    <span>YouTube: {contactInfo.sosmed.youtube}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#c1ecd4]" />
                </a>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
