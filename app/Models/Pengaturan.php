<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Isi yang bisa diubah Admin tanpa deploy. Saat ini hanya halaman Tentang di portal publik. */
class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $fillable = ['kunci', 'nilai'];

    protected $casts = ['nilai' => 'array'];

    const TENTANG = [
        'pengantar' => 'Jaringan Dokumentasi dan Informasi Hukum PT Gresik Migas: satu tempat untuk menemukan dokumen hukum perusahaan yang terbuka untuk masyarakat.',
        'tentang' => 'JDIH PTGM mengelola dokumen legal PT Gresik Migas secara digital dan terpusat. Setiap dokumen melewati persetujuan Manajer dan General Manager sebelum diterbitkan. Dokumen yang ditetapkan bersifat eksternal tampil di portal ini; dokumen internal hanya dapat diakses departemen pemiliknya.',
        'dasar_hukum' => "Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik.\nPeraturan Presiden Nomor 33 Tahun 2012 tentang Jaringan Dokumentasi dan Informasi Hukum Nasional.",
        'alamat' => 'Gresik, Jawa Timur',
        'email' => '',
        'telepon' => '',
        'faq' => [
            ['tanya' => 'Dokumen apa saja yang ada di JDIH PTGM?', 'jawab' => 'Dokumen legal perusahaan yang sudah disetujui General Manager untuk dibuka ke publik, seperti surat keputusan, kontrak, MOU/PKS, dan berita acara.'],
            ['tanya' => 'Apakah saya perlu mendaftar untuk mengunduh?', 'jawab' => 'Tidak. Semua dokumen di portal ini bisa dicari, dibaca, dan diunduh tanpa akun.'],
            ['tanya' => 'Apa arti status Berlaku, Akan berakhir, dan Berakhir?', 'jawab' => 'Status mengikuti tanggal berakhir dokumen. "Akan berakhir" berarti masa berlakunya habis dalam 30 hari ke depan.'],
            ['tanya' => 'Dokumen yang saya cari tidak ada.', 'jawab' => 'Tidak semua dokumen perusahaan bersifat publik. Untuk permintaan informasi, hubungi kami lewat kontak di halaman ini.'],
        ],
        'privasi' => 'Portal publik tidak meminta data pribadi dan tidak memakai pelacak pihak ketiga. Peramban hanya menyimpan pilihan tema terang/gelap Anda. Jumlah dilihat dicatat tanpa identitas pengunjung.',
    ];

    public static function tentang(): array
    {
        return [...self::TENTANG, ...(self::where('kunci', 'tentang')->value('nilai') ?? [])];
    }
}
