import { Link, router } from '@inertiajs/react';
import { CircleCheck, Inbox, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TabelDokumen } from '@/components/tabel';
import { kelasInput, Kosong, Panel, Tombol } from '@/components/ui';
import { Kepala } from '@/layouts/internal';
import { cx, useShared, waktuLalu } from '@/lib';
import type { Dokumen } from '@/types';

type Riwayat = { id: number; aksi: 'setujui' | 'tolak'; catatan: string | null; waktu: string; dokumen: Dokumen };

export default function Approval({ menunggu, riwayat, tab, tanggal }: { menunggu: Dokumen[]; riwayat: Riwayat[]; tab: 'antrean' | 'riwayat'; tanggal: { dari?: string; sampai?: string } }) {
    const saring = (baru: Record<string, string>) =>
        router.get('/approval', Object.fromEntries(Object.entries({ ...tanggal, ...baru, riwayat: tab === 'riwayat' ? '1' : '' }).filter(([, v]) => v)), { preserveState: true, preserveScroll: true, replace: true });
    // Mengetik tanggal memicu perubahan di tiap angka (tahun 0002, 0020, ...): tunggu sampai selesai mengetik.
    const [isian, setIsian] = useState(tanggal);
    const tunda = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(tunda.current), [tab]);
    const ubah = (baru: { dari?: string; sampai?: string }, jeda = 500) => {
        const nilai = { ...isian, ...baru };
        setIsian(nilai);
        clearTimeout(tunda.current);
        tunda.current = setTimeout(() => saring(nilai), jeda);
    };
    const gm = useShared().auth!.user.peran === 'gm';
    const kelasTab = (aktif: boolean) => cx('h-9 rounded-full px-4 text-sm leading-9 font-medium transition-colors', aktif ? 'bg-primary text-on-primary' : 'bg-bg text-muted ring-1 ring-line hover:text-ink');

    return (
        <>
            <Kepala
                judul="Approval"
                keterangan={gm ? 'Approval final: setujui dan tentukan apakah dokumen internal atau eksternal.' : 'Pengajuan dari departemen Anda yang menunggu approval tahap 1.'}
            />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1" role="tablist">
                    <Link href="/approval" data={tanggal} role="tab" aria-selected={tab === 'antrean'} className={kelasTab(tab === 'antrean')} preserveState>
                        Menunggu ({menunggu.length})
                    </Link>
                    <Link href="/approval" data={{ ...tanggal, riwayat: 1 }} role="tab" aria-selected={tab === 'riwayat'} className={kelasTab(tab === 'riwayat')} preserveState>
                        Riwayat keputusan
                    </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    <label className="flex items-center gap-2">Dari <span className="w-40"><input type="date" value={isian.dari ?? ''} max={isian.sampai} onChange={(e) => ubah({ dari: e.target.value })} className={cx(kelasInput, 'h-9')} /></span></label>
                    <label className="flex items-center gap-2">sampai <span className="w-40"><input type="date" value={isian.sampai ?? ''} min={isian.dari} onChange={(e) => ubah({ sampai: e.target.value })} className={cx(kelasInput, 'h-9')} /></span></label>
                    {(isian.dari || isian.sampai) && <button type="button" onClick={() => ubah({ dari: '', sampai: '' }, 0)} className="cursor-pointer font-medium text-link hover:underline">Hapus</button>}
                </div>
            </div>

            {tab === 'antrean' ? (
                <Panel>
                    {menunggu.length ? (
                        <TabelDokumen
                            data={menunggu}
                            kolom={['pengaju', 'divisi', 'diperbarui']}
                            aksi={(d) => <Tombol ukuran="sm" href={`/arsip/${d.id}`}>Tinjau</Tombol>}
                        />
                    ) : (
                        <div className="p-5">
                            <Kosong ikon={<Inbox />} judul={tanggal.dari || tanggal.sampai ? 'Tidak ada pengajuan pada rentang tanggal ini' : 'Tidak ada yang menunggu'}>Semua pengajuan sudah Anda putuskan. Pengajuan baru akan muncul di sini dan di notifikasi.</Kosong>
                        </div>
                    )}
                </Panel>
            ) : (
                <Panel>
                    {riwayat.length ? (
                        <ul className="divide-y divide-line">
                            {riwayat.map((r) => (
                                <li key={r.id}>
                                    <Link href={`/arsip/${r.dokumen.id}`} className="flex gap-3 px-5 py-3.5 transition-colors hover:bg-surface">
                                        {r.aksi === 'setujui' ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-label="Disetujui" /> : <Undo2 className="mt-0.5 size-5 shrink-0 text-danger" aria-label="Ditolak" />}
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium">{r.dokumen.judul}</span>
                                            <span className="text-sm text-muted">{r.aksi === 'setujui' ? 'Disetujui' : 'Dikembalikan untuk revisi'} · {r.dokumen.pengaju} · {r.dokumen.divisi}</span>
                                            {r.catatan && <span className="mt-1 block text-sm text-ink/80 italic">“{r.catatan}”</span>}
                                        </span>
                                        <time className="shrink-0 text-xs text-muted" dateTime={r.waktu}>{waktuLalu(r.waktu)}</time>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="p-5"><Kosong ikon={<Inbox />} judul="Belum ada keputusan" /></div>
                    )}
                </Panel>
            )}
        </>
    );
}
