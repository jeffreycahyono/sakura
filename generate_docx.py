#!/usr/bin/env python3
"""
Sistem Generator Dokumen Spesifikasi Sakamoto (Markdown -> Executive DOCX)
Usage:
    python3 generate_docx.py
    python3 generate_docx.py business-requirements.md business-requirements.docx
"""

import sys
import os
import re
import hashlib
import urllib.request
import subprocess
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

DIAGRAM_CAPTIONS = [
    'Gambar 1: Matriks Hak Akses Pengguna (Role-Based Access Control / RBAC Sistem Sakamoto)',
    'Gambar 2: Alur Pelaporan Belajar Dua Jalur (Dual-Track Reporting System: Progres Per-Buku & Rapor Bulanan)',
    'Gambar 3: Alur Logika Akumulasi Kupon & Verifikasi Kelayakan Sertifikasi Tingkat SD',
    'Gambar 4: Integrasi Alur Kerja Proses Bisnis Menyeluruh (End-to-End Sequence Workflow)',
    'Gambar 5: Roadmap Rencana Pelaksanaan Pengembangan Modular (Fase 1 s.d. Fase 3)'
]

def render_mermaid_diagram(code: str, out_path: str, diag_index: int) -> bool:
    """Renders a Mermaid diagram to PNG via Kroki with caching."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    hash_path = out_path + ".md5"
    current_hash = hashlib.md5(code.strip().encode('utf-8')).hexdigest()

    # Check if already rendered and up to date
    if os.path.exists(out_path) and os.path.exists(hash_path):
        with open(hash_path, 'r') as hf:
            if hf.read().strip() == current_hash:
                print(f"  [✓] Diagram {diag_index} up-to-date (cached).")
                return True

    print(f"  [⟳] Rendering Diagram {diag_index} via Kroki...")
    url = 'https://kroki.io/mermaid/png'
    req = urllib.request.Request(
        url,
        data=code.encode('utf-8'),
        headers={
            'Content-Type': 'text/plain; charset=utf-8',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
            with open(out_path, 'wb') as f:
                f.write(data)
            with open(hash_path, 'w') as hf:
                hf.write(current_hash)
            print(f"  [✓] Diagram {diag_index} saved ({len(data):,} bytes).")
            return True
    except Exception as e:
        print(f"  [!] Warning: Failed to render diagram {diag_index} ({e}).")
        if os.path.exists(out_path):
            print(f"      Reusing previous version of diagram {diag_index}.")
            return True
        return False

def preprocess_markdown(input_md_path: str, temp_md_path: str):
    """Replaces mermaid blocks with markdown image links."""
    with open(input_md_path, 'r', encoding='utf-8') as f:
        content = f.read()

    pattern = re.compile(r'```mermaid\s*\n(.*?)\n```', re.DOTALL)
    matches = list(pattern.finditer(content))
    print(f"[*] Found {len(matches)} Mermaid diagrams in {input_md_path}.")

    diagram_dir = 'diagrams'
    os.makedirs(diagram_dir, exist_ok=True)

    new_content = ''
    last_idx = 0
    for i, m in enumerate(matches):
        diag_num = i + 1
        diag_code = m.group(1)
        img_filename = f"diagram_{diag_num}.png"
        img_path = os.path.join(diagram_dir, img_filename)

        render_mermaid_diagram(diag_code, img_path, diag_num)

        caption = DIAGRAM_CAPTIONS[i] if i < len(DIAGRAM_CAPTIONS) else f"Gambar {diag_num}: Diagram Arsitektur"
        img_link = f"\n\n![{caption}]({img_path})\n\n"

        new_content += content[last_idx:m.start()]
        new_content += img_link
        last_idx = m.end()

    new_content += content[last_idx:]

    with open(temp_md_path, 'w', encoding='utf-8') as f:
        f.write(new_content)

def apply_corporate_styling(intermediate_docx: str, final_docx: str):
    """Applies executive layout, colors, typography, tables, and header/footers."""
    print(f"[*] Applying executive corporate styling to {final_docx}...")
    doc = docx.Document(intermediate_docx)

    # 1. Page Setup (A4 & 1.0 inch Margins)
    section = doc.sections[0]
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)

    # 2. Running Header & Footer
    header = section.header
    p_head = header.paragraphs[0]
    p_head.text = "Sistem Manajemen Pelaporan Belajar Sakamoto | Software Requirements Specification (SRS / BRD)"
    p_head.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    if p_head.runs:
        p_head.runs[0].font.name = "Calibri"
        p_head.runs[0].font.size = Pt(8.5)
        p_head.runs[0].font.color.rgb = RGBColor(0x71, 0x80, 0x96)

    footer = section.footer
    p_foot = footer.paragraphs[0]
    p_foot.text = ""
    p_foot.paragraph_format.space_before = Pt(4)

    tbl_foot = footer.add_table(1, 2, Inches(6.27))
    tbl_foot.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_foot.autofit = False

    tblPr = tbl_foot._tbl.tblPr
    borders = parse_xml(f'''
        <w:tblBorders {nsdecls("w")}>
            <w:top w:val="none"/>
            <w:left w:val="none"/>
            <w:bottom w:val="none"/>
            <w:right w:val="none"/>
            <w:insideH w:val="none"/>
            <w:insideV w:val="none"/>
        </w:tblBorders>
    ''')
    tblPr.append(borders)

    c_left = tbl_foot.cell(0, 0)
    c_right = tbl_foot.cell(0, 1)
    c_left.width = Inches(4.27)
    c_right.width = Inches(2.0)

    p_l = c_left.paragraphs[0]
    p_l.text = "Kerahasiaan Terbatas — Sakamoto Center (JMC Kopo TKI & KBP)"
    p_l.alignment = WD_ALIGN_PARAGRAPH.LEFT
    if p_l.runs:
        p_l.runs[0].font.name = "Calibri"
        p_l.runs[0].font.size = Pt(8.5)
        p_l.runs[0].font.color.rgb = RGBColor(0x71, 0x80, 0x96)

    p_r = c_right.paragraphs[0]
    p_r.text = "Halaman "
    p_r.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    if p_r.runs:
        p_r.runs[0].font.name = "Calibri"
        p_r.runs[0].font.size = Pt(8.5)
        p_r.runs[0].font.color.rgb = RGBColor(0x71, 0x80, 0x96)

    fld_page = parse_xml(f'<w:fldSimple {nsdecls("w")} w:instr="PAGE"/>')
    p_r._p.append(fld_page)
    run_mid = p_r.add_run(" dari ")
    run_mid.font.name = "Calibri"
    run_mid.font.size = Pt(8.5)
    run_mid.font.color.rgb = RGBColor(0x71, 0x80, 0x96)
    fld_numpages = parse_xml(f'<w:fldSimple {nsdecls("w")} w:instr="NUMPAGES"/>')
    p_r._p.append(fld_numpages)

    # 3. Typography & Heading Colors
    NAVY_DEEP = RGBColor(0x1A, 0x36, 0x5D)    # #1A365D
    SLATE_BLUE = RGBColor(0x2B, 0x6C, 0xB0)   # #2B6CB0
    CHARCOAL = RGBColor(0x2D, 0x37, 0x48)     # #2D3748
    MUTED_SLATE = RGBColor(0x4A, 0x55, 0x68)  # #4A5568
    GRAY_TEXT = RGBColor(0x71, 0x80, 0x96)    # #718096

    for i, p in enumerate(doc.paragraphs):
        style_name = p.style.name if p.style else ""
        text = p.text.strip()

        # Cover Title block at start
        if i == 0:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(12)
            p.paragraph_format.space_after = Pt(4)
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(20)
                r.font.bold = True
                r.font.color.rgb = NAVY_DEEP
            continue

        if i == 1:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(4)
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(11)
                r.font.bold = True
                r.font.color.rgb = SLATE_BLUE
            continue

        if i == 2:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(18)
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(13)
                r.font.bold = True
                r.font.color.rgb = CHARCOAL
            continue

        if style_name == 'Heading 1':
            p.paragraph_format.space_before = Pt(16)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.keep_with_next = True
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(16)
                r.font.bold = True
                r.font.color.rgb = NAVY_DEEP

        elif style_name == 'Heading 2':
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(5)
            p.paragraph_format.keep_with_next = True
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(13.5)
                r.font.bold = True
                r.font.color.rgb = NAVY_DEEP

        elif style_name == 'Heading 3':
            p.paragraph_format.space_before = Pt(11)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(12)
                r.font.bold = True
                r.font.color.rgb = SLATE_BLUE

        elif style_name == 'Heading 4':
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(11)
                r.font.bold = True
                r.font.color.rgb = CHARCOAL

        elif style_name == 'Heading 5':
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.keep_with_next = True
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(10.5)
                r.font.bold = True
                r.font.color.rgb = MUTED_SLATE

        elif 'List' in style_name or 'Bullet' in style_name:
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(10.5)
                r.font.color.rgb = CHARCOAL

        elif 'Block Text' in style_name or text.startswith('[!IMPORTANT]') or text.startswith('[!NOTE]'):
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.left_indent = Inches(0.2)
            p.paragraph_format.right_indent = Inches(0.1)

            is_important = '[!IMPORTANT]' in text
            border_color = "D97706" if is_important else "2563EB"
            bg_color = "FFFDF5" if is_important else "F0F7FF"
            text_color = RGBColor(0x92, 0x40, 0x0E) if is_important else RGBColor(0x1E, 0x40, 0xAF)

            pPr = p._p.get_or_add_pPr()
            pBdr = parse_xml(f'''
                <w:pBdr {nsdecls("w")}>
                    <w:left w:val="single" w:sz="24" w:space="12" w:color="{border_color}"/>
                </w:pBdr>
            ''')
            shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg_color}"/>')
            pPr.append(pBdr)
            pPr.append(shd)

            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(10)
                r.font.color.rgb = text_color

        elif text.startswith('Gambar ') or text.startswith('Figure '):
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(12)
            p.paragraph_format.keep_with_next = False
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(9.5)
                r.font.italic = True
                r.font.color.rgb = GRAY_TEXT

        else:
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.line_spacing = 1.15
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(10.5)
                r.font.color.rgb = CHARCOAL

    # 4. Drawing & Image Resizing (Safe limits for A4)
    MAX_CX = int(6.0 * 914400)   # 6.0 inches
    MAX_CY = int(7.2 * 914400)   # 7.2 inches

    for p in doc.paragraphs:
        drawings = p._p.xpath('.//w:drawing')
        if drawings:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True

            extents = p._p.xpath('.//wp:extent')
            a_exts = p._p.xpath('.//a:ext')

            for ext in extents:
                cx = int(ext.get('cx'))
                cy = int(ext.get('cy'))

                if cx > MAX_CX:
                    scale = MAX_CX / cx
                    cx = MAX_CX
                    cy = int(cy * scale)

                if cy > MAX_CY:
                    scale = MAX_CY / cy
                    cy = MAX_CY
                    cx = int(cx * scale)

                ext.set('cx', str(cx))
                ext.set('cy', str(cy))

                for a_ext in a_exts:
                    a_ext.set('cx', str(cx))
                    a_ext.set('cy', str(cy))

    # 5. Table Formatting
    def set_cell_background(cell, hex_color):
        tcPr = cell._tc.get_or_add_tcPr()
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
        tcPr.append(shd)

    def set_cell_margins(cell, top=110, bottom=110, left=140, right=140):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(f'''
            <w:tcMar {nsdecls("w")}>
                <w:top w:w="{top}" w:type="dxa"/>
                <w:bottom w:w="{bottom}" w:type="dxa"/>
                <w:left w:w="{left}" w:type="dxa"/>
                <w:right w:w="{right}" w:type="dxa"/>
            </w:tcMar>
        ''')
        tcPr.append(tcMar)

    def set_table_borders(table, color="CBD5E0", sz="4"):
        tblPr = table._tbl.tblPr
        borders = parse_xml(f'''
            <w:tblBorders {nsdecls("w")}>
                <w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
                <w:left w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
                <w:bottom w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
                <w:right w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
                <w:insideH w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
                <w:insideV w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>
            </w:tblBorders>
        ''')
        tblPr.append(borders)

    for tbl_idx, table in enumerate(doc.tables):
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        set_table_borders(table, "CBD5E0", "4")

        for row_idx, row in enumerate(table.rows):
            trPr = row._tr.get_or_add_trPr()
            trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))

            if row_idx == 0:
                trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))

            for col_idx, cell in enumerate(row.cells):
                set_cell_margins(cell, 110, 110, 140, 140)

                for p in cell.paragraphs:
                    p.paragraph_format.space_before = Pt(0)
                    p.paragraph_format.space_after = Pt(2)
                    p.paragraph_format.line_spacing = 1.1

                    if tbl_idx == 1 and col_idx >= 2 and row_idx > 0:
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    elif tbl_idx == 2 and col_idx == 0:
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    elif tbl_idx == 4:
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER

                if row_idx == 0:
                    set_cell_background(cell, "1A365D")
                    for p in cell.paragraphs:
                        for r in p.runs:
                            r.font.name = "Calibri"
                            r.font.size = Pt(9.5)
                            r.font.bold = True
                            r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
                else:
                    bg = "FFFFFF" if row_idx % 2 == 1 else "F8FAFC"
                    if tbl_idx == 0 and col_idx == 0:
                        bg = "EDF2F7"
                        for p in cell.paragraphs:
                            for r in p.runs:
                                r.font.bold = True
                                r.font.color.rgb = NAVY_DEEP

                    if tbl_idx == 3 and col_idx == 0:
                        for p in cell.paragraphs:
                            for r in p.runs:
                                r.font.bold = True
                                r.font.color.rgb = NAVY_DEEP

                    set_cell_background(cell, bg)
                    for p in cell.paragraphs:
                        for r in p.runs:
                            r.font.name = "Calibri"
                            r.font.size = Pt(9.5)
                            if not (tbl_idx == 0 and col_idx == 0) and not (tbl_idx == 3 and col_idx == 0):
                                r.font.color.rgb = CHARCOAL

    col_widths = {
        0: [Inches(2.1), Inches(4.17)],                           # Table 0: Metadata
        1: [Inches(0.75), Inches(1.92), Inches(0.9), Inches(0.9), Inches(0.9), Inches(0.9)], # Table 1: RBAC
        2: [Inches(0.45), Inches(1.5), Inches(1.8), Inches(2.52)], # Table 2: Syarat Sertifikat
        3: [Inches(1.8), Inches(4.47)],                           # Table 3: Glosarium
        4: [Inches(3.13), Inches(3.14)]                           # Table 4: Pengesahan
    }

    for tbl_idx, widths in col_widths.items():
        if tbl_idx < len(doc.tables):
            t = doc.tables[tbl_idx]
            for row in t.rows:
                for c_idx, w in enumerate(widths):
                    if c_idx < len(row.cells):
                        row.cells[c_idx].width = w

    # Add page break after Table 0 (Metadata Table)
    if len(doc.tables) > 0:
        t0_element = doc.tables[0]._tbl
        parent = t0_element.getparent()
        idx = parent.index(t0_element)
        p_break = parse_xml(f'<w:p {nsdecls("w")}><w:r><w:br w:type="page"/></w:r></w:p>')
        parent.insert(idx + 1, p_break)

    doc.save(final_docx)
    print(f"[✔] Selesai! Berkas DOCX siap kirim berhasil dibuat di:\n    -> {final_docx} ({os.path.getsize(final_docx):,} bytes)")

def main():
    input_md = sys.argv[1] if len(sys.argv) > 1 else 'business-requirements.md'
    output_docx = sys.argv[2] if len(sys.argv) > 2 else 'business-requirements.docx'

    if not os.path.exists(input_md):
        print(f"[!] Error: Berkas '{input_md}' tidak ditemukan.")
        sys.exit(1)

    print(f"=======================================================")
    print(f" GENERATOR DOKUMEN SPESIFIKASI SAKAMOTO (SRS / BRD)   ")
    print(f" Input : {input_md}")
    print(f" Output: {output_docx}")
    print(f"=======================================================")

    temp_md = ".temp_processed.md"
    temp_docx = ".temp_intermediate.docx"

    try:
        # Step 1: Preprocess markdown & render mermaid diagrams
        preprocess_markdown(input_md, temp_md)

        # Step 2: Convert to intermediate docx using pandoc
        print(f"[*] Menjalankan Pandoc untuk mengonversi markdown ke struktur DOCX...")
        cmd = ['pandoc', temp_md, '-o', temp_docx]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print(f"[!] Pandoc Error:\n{res.stderr}")
            sys.exit(1)

        # Step 3: Apply executive styling with python-docx
        apply_corporate_styling(temp_docx, output_docx)

    finally:
        # Cleanup temporary files
        if os.path.exists(temp_md):
            os.remove(temp_md)
        if os.path.exists(temp_docx):
            os.remove(temp_docx)

if __name__ == '__main__':
    main()
