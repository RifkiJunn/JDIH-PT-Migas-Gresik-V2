import { useForm } from '@inertiajs/react';
import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { Input, Kolom, Panel, Teks, Tombol } from '@/components/ui';
import { Kepala } from '@/layouts/internal';

export type IsiTentang = {
    pengantar: string;
    tentang: string;
    dasar_hukum: string;
    alamat: string;
    email: string;
    telepon: string;
    faq: { tanya: string; jawab: string }[];
    privasi: string;
};

/** Admin mengubah isi halaman Tentang di portal publik. Paragraf dipisah baris kosong. */
export default function AdminTentang({ isi }: { isi: IsiTentang }) {
    const form = useForm<IsiTentang>(isi);
    const g = form.errors as Record<string, string>;
    const ubahFaq = (i: number, k: 'tanya' | 'jawab', v: string) => form.setData('faq', form.data.faq.map((f, j) => (j === i ? { ...f, [k]: v } : f)));

    return (
        <>
            <Kepala
                judul="Halaman Tentang"
                keterangan="Isi halaman Tentang di portal publik. Perubahan langsung tampil setelah disimpan."
                aksi={<Tombol varian="secondary" onClick={() => window.open('/profil', '_blank')}><ExternalLink /> Lihat halaman</Tombol>}
            />
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.put('/admin/tentang', { preserveScroll: true });
                }}
                className="grid gap-6"
            >
                <Panel judul="Pembuka & profil">
                    <div className="grid gap-5 p-5">
                        <Kolom label="Kalimat pembuka" wajib galat={g.pengantar} petunjuk="Tampil di bawah judul Tentang Kami.">
                            {(id, a) => <Teks id={id} {...a} value={form.data.pengantar} onChange={(e) => form.setData('pengantar', e.target.value)} className="min-h-20" />}
                        </Kolom>
                        <Kolom label="Apa itu JDIH PTGM" wajib galat={g.tentang} petunjuk="Pisahkan paragraf dengan satu baris kosong. Daftar kategori ditambahkan otomatis.">
                            {(id, a) => <Teks id={id} {...a} value={form.data.tentang} onChange={(e) => form.setData('tentang', e.target.value)} className="min-h-40" />}
                        </Kolom>
                        <Kolom label="Dasar hukum" galat={g.dasar_hukum} petunjuk="Satu peraturan per baris.">
                            {(id, a) => <Teks id={id} {...a} value={form.data.dasar_hukum} onChange={(e) => form.setData('dasar_hukum', e.target.value)} />}
                        </Kolom>
                    </div>
                </Panel>

                <Panel judul="Kontak">
                    <div className="grid gap-5 p-5 sm:grid-cols-3">
                        <Kolom label="Alamat" wajib galat={g.alamat} petunjuk="Juga tampil di footer portal.">
                            {(id, a) => <Input id={id} {...a} value={form.data.alamat} onChange={(e) => form.setData('alamat', e.target.value)} />}
                        </Kolom>
                        <Kolom label="Email" galat={g.email} petunjuk="Kosongkan bila belum ada.">
                            {(id, a) => <Input id={id} {...a} type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />}
                        </Kolom>
                        <Kolom label="Telepon" galat={g.telepon} petunjuk="Kosongkan bila belum ada.">
                            {(id, a) => <Input id={id} {...a} type="tel" value={form.data.telepon} onChange={(e) => form.setData('telepon', e.target.value)} />}
                        </Kolom>
                    </div>
                </Panel>

                <Panel
                    judul={`FAQ (${form.data.faq.length})`}
                    aksi={<Tombol ukuran="sm" varian="secondary" onClick={() => form.setData('faq', [...form.data.faq, { tanya: '', jawab: '' }])}><Plus /> Tambah</Tombol>}
                >
                    <ol className="divide-y divide-line">
                        {form.data.faq.map((f, i) => (
                            <li key={i} className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                                <div className="grid gap-3">
                                    <Kolom label={`Pertanyaan ${i + 1}`} wajib galat={g[`faq.${i}.tanya`]}>
                                        {(id, a) => <Input id={id} {...a} value={f.tanya} onChange={(e) => ubahFaq(i, 'tanya', e.target.value)} />}
                                    </Kolom>
                                    <Kolom label="Jawaban" wajib galat={g[`faq.${i}.jawab`]}>
                                        {(id, a) => <Teks id={id} {...a} value={f.jawab} onChange={(e) => ubahFaq(i, 'jawab', e.target.value)} className="min-h-20" />}
                                    </Kolom>
                                </div>
                                <Tombol ukuran="sm" varian="ghost" className="self-start text-danger sm:mt-7" aria-label={`Hapus pertanyaan ${i + 1}`} onClick={() => form.setData('faq', form.data.faq.filter((_, j) => j !== i))}>
                                    <Trash2 />
                                </Tombol>
                            </li>
                        ))}
                    </ol>
                    {!form.data.faq.length && <p className="p-5 text-sm text-muted">Belum ada pertanyaan. Bagian FAQ disembunyikan di portal.</p>}
                </Panel>

                <Panel judul="Kebijakan privasi">
                    <div className="p-5">
                        <Kolom label="Isi kebijakan privasi" wajib galat={g.privasi} petunjuk="Pisahkan paragraf dengan satu baris kosong.">
                            {(id, a) => <Teks id={id} {...a} value={form.data.privasi} onChange={(e) => form.setData('privasi', e.target.value)} />}
                        </Kolom>
                    </div>
                </Panel>

                <div className="sticky bottom-4 flex justify-end">
                    <Tombol type="submit" memuat={form.processing} disabled={!form.isDirty}>{!form.processing && <Save />} Simpan perubahan</Tombol>
                </div>
            </form>
        </>
    );
}
