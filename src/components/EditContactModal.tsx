import React, { useState, useEffect } from 'react';
import { VillageContactInfo } from '../types';
import { X, Building2, MapPin, Phone, Mail, Clock, Globe, CheckCircle2, ShieldCheck } from 'lucide-react';

interface EditContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactInfo: VillageContactInfo;
  onSaveContactInfo: (updated: VillageContactInfo) => void;
}

export const EditContactModal: React.FC<EditContactModalProps> = ({
  isOpen,
  onClose,
  contactInfo,
  onSaveContactInfo
}) => {
  const [alamat, setAlamat] = useState(contactInfo.alamat);
  const [telepon, setTelepon] = useState(contactInfo.telepon);
  const [whatsapp, setWhatsapp] = useState(contactInfo.whatsapp);
  const [email, setEmail] = useState(contactInfo.email);
  const [jamKerja, setJamKerja] = useState(contactInfo.jamKerja);
  const [koordinat, setKoordinat] = useState(contactInfo.koordinat);
  const [facebook, setFacebook] = useState(contactInfo.sosmed.facebook);
  const [instagram, setInstagram] = useState(contactInfo.sosmed.instagram);
  const [youtube, setYoutube] = useState(contactInfo.sosmed.youtube);

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (contactInfo) {
      setAlamat(contactInfo.alamat);
      setTelepon(contactInfo.telepon);
      setWhatsapp(contactInfo.whatsapp);
      setEmail(contactInfo.email);
      setJamKerja(contactInfo.jamKerja);
      setKoordinat(contactInfo.koordinat);
      setFacebook(contactInfo.sosmed.facebook);
      setInstagram(contactInfo.sosmed.instagram);
      setYoutube(contactInfo.sosmed.youtube);
    }
    setSubmitted(false);
  }, [contactInfo, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: VillageContactInfo = {
      ...contactInfo,
      alamat: alamat.trim(),
      telepon: telepon.trim(),
      whatsapp: whatsapp.trim() || telepon.trim(),
      email: email.trim(),
      jamKerja: jamKerja.trim(),
      koordinat: koordinat.trim(),
      sosmed: {
        facebook: facebook.trim(),
        instagram: instagram.trim(),
        youtube: youtube.trim()
      }
    };

    onSaveContactInfo(updated);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] max-h-[92vh] overflow-y-auto">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#c1ecd4] text-[#002114] flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-extrabold text-[#012d1d]">
              Informasi Kontak Berhasil Diperbarui!
            </h2>

            <p className="text-xs text-[#414844] max-w-md mx-auto leading-relaxed">
              Perubahan alamat, nomor WhatsApp, email, dan jam kerja telah tersimpan dan diterapkan di seluruh halaman website.
            </p>

            <div className="pt-2 flex justify-center">
              <button
                onClick={onClose}
                className="bg-[#1b4332] text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-[#012d1d] transition-colors"
              >
                Kembali ke Menu Hubungi
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1.5 border-b border-[#c1c8c2] pb-4">
              <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#1b4332]" /> Pengaturan Layanan Informasi Desa
              </span>
              <h2 className="text-2xl font-extrabold text-[#012d1d]">
                Edit Kontak & Alamat Kantor Desa
              </h2>
              <p className="text-xs text-[#717973]">
                Perbarui data alamat kantor, WhatsApp pelayanan warga, email resmi, dan media sosial Desa Tlogowatu.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1b4332]" /> Alamat Lengkap Kantor Desa *
                </label>
                <textarea
                  required
                  rows={2}
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten..."
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#1b4332]" /> No. Telepon Kantor *
                  </label>
                  <input
                    type="text"
                    required
                    value={telepon}
                    onChange={(e) => setTelepon(e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#1b4332]" /> No. WhatsApp Layanan Warga *
                  </label>
                  <input
                    type="text"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#1b4332]" /> Email Resmi Pemdes *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pemdes.tlogowatu@klaten.go.id"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#1b4332]" /> Jam Kerja / Operasional *
                  </label>
                  <input
                    type="text"
                    required
                    value={jamKerja}
                    onChange={(e) => setJamKerja(e.target.value)}
                    placeholder="Senin - Jumat (08.00 - 15.30 WIB)"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-[#1b4332]" /> Titik Koordinat GPS *
                  </label>
                  <input
                    type="text"
                    required
                    value={koordinat}
                    onChange={(e) => setKoordinat(e.target.value)}
                    placeholder="-7.5832, 110.5124"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>
              </div>

              {/* Tautan Sosial Media */}
              <div className="space-y-3 bg-[#e8eff1]/60 p-3.5 rounded-2xl border border-[#c1c8c2] pt-3">
                <div className="font-bold text-[#012d1d] text-xs">
                  Tautan Media Sosial Resmi Desa
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#414844] block">Facebook</label>
                    <input
                      type="text"
                      value={facebook}
                      onChange={(e) => setFacebook(e.target.value)}
                      placeholder="facebook.com/PemdesTlogowatu"
                      className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-[11px]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#414844] block">Instagram</label>
                    <input
                      type="text"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="instagram.com/desatlogowatu"
                      className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-[11px]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#414844] block">YouTube</label>
                    <input
                      type="text"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="youtube.com/@TlogowatuTV"
                      className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#c1c8c2]/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#1b4332] hover:bg-[#012d1d] px-6 py-2.5 rounded-xl font-bold text-white flex items-center gap-1.5 shadow transition-all"
                >
                  <Building2 className="w-4 h-4 text-[#c1ecd4]" />
                  <span>Simpan Perubahan Kontak</span>
                </button>
              </div>

            </form>
          </>
        )}

      </div>
    </div>
  );
};
