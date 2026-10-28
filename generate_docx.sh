#!/bin/bash
# Script pintas untuk membuat ulang berkas business-requirements.docx dari business-requirements.md
cd "$(dirname "$0")"
python3 generate_docx.py "$@"
