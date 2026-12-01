<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Inertia\Inertia;

/** Admin mengubah isi halaman Tentang di portal publik. */
class TentangController extends Controller
{
    public function edit()
    {
        return Inertia::render('admin/tentang', ['isi' => Pengaturan::tentang()]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'pengantar' => ['required', 'string', 'max:500'],
            'tentang' => ['required', 'string', 'max:5000'],
            'dasar_hukum' => ['nullable', 'string', 'max:5000'],
            'alamat' => ['required', 'string', 'max:300'],
            'email' => ['nullable', 'email', 'max:150'],
            'telepon' => ['nullable', 'string', 'max:50'],
            'faq' => ['array', 'max:30'],
            'faq.*.tanya' => ['required', 'string', 'max:300'],
            'faq.*.jawab' => ['required', 'string', 'max:2000'],
            'privasi' => ['required', 'string', 'max:5000'],
        ], [], ['faq.*.tanya' => 'pertanyaan', 'faq.*.jawab' => 'jawaban', 'dasar_hukum' => 'dasar hukum']);

        Pengaturan::updateOrCreate(['kunci' => 'tentang'], ['nilai' => array_map(fn ($v) => $v ?? '', $data) + ['faq' => []]]);
        ActivityLog::catat('tentang', 'Mengubah halaman Tentang', $request->user());

        return back()->with('sukses', 'Halaman Tentang diperbarui.');
    }
}
