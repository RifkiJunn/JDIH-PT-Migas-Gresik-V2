<?php

namespace App\Services;

use RuntimeException;
use ZipArchive;

/**
 * Satu lembar .xlsx dari array baris (baris pertama = judul kolom). Teks disimpan inline, tanpa rumus.
 * ponytail: tanpa gaya/lebar kolom; pakai phpoffice/phpspreadsheet bila perlu format lebih kaya.
 */
class Excel
{
    /** @param  list<list<scalar|null>>  $baris */
    public static function buat(array $baris): string
    {
        $sel = fn ($v, int $c, int $r) => sprintf(
            '<c r="%s%d" t="inlineStr"><is><t xml:space="preserve">%s</t></is></c>',
            self::kolom($c), $r,
            // Karakter kontrol tidak sah di XML; awalan =+-@ dibiarkan karena sel teks tidak pernah dihitung sebagai rumus.
            htmlspecialchars(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', (string) $v), ENT_XML1 | ENT_QUOTES, 'UTF-8'),
        );
        $isi = '';
        foreach (array_values($baris) as $r => $kolom) {
            $isi .= '<row r="'.($r + 1).'">'.implode('', array_map($sel, $kolom, array_keys($kolom), array_fill(0, count($kolom), $r + 1))).'</row>';
        }

        $berkas = tempnam(sys_get_temp_dir(), 'xlsx');
        $zip = new ZipArchive;
        if ($zip->open($berkas, ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Berkas Excel tidak bisa dibuat.');
        }
        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');
        $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Dokumen" sheetId="1" r:id="rId1"/></sheets></workbook>');
        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');
        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'.$isi.'</sheetData></worksheet>');
        $zip->close();

        return $berkas;
    }

    /** 0 → A, 25 → Z, 26 → AA. */
    private static function kolom(int $i): string
    {
        return ($i >= 26 ? self::kolom(intdiv($i, 26) - 1) : '').chr(65 + $i % 26);
    }
}
