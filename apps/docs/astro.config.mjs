import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

export default defineConfig({
  integrations: [
    mermaid({
      theme: 'default',
      autoTheme: true,
    }),
    starlight({
      title: 'SAKURA Docs',
      logo: {
        src: './public/favicon.svg',
        alt: 'SAKURA — Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi',
      },
      favicon: '/favicon.svg',
      description:
        'Dokumentasi SAKURA — Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi (Sakamoto Center)',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Indonesia',
          lang: 'id',
        },
      },
      customCss: ['./src/styles/custom.css'],
      head: [
        {
          tag: 'link',
          attrs: { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        },
        {
          tag: 'link',
          attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        },
        {
          tag: 'script',
          attrs: { src: '/scripts/sidebar-toc.js', defer: true },
        },
        {
          tag: 'script',
          attrs: { src: '/scripts/mermaid-viewer.js', defer: true },
        },
        {
          tag: 'script',
          attrs: { src: '/scripts/erd-inspector.js', defer: true },
        },
      ],
      sidebar: [
        {
          label: 'Arsitektur & Teknologi',
          items: [{ autogenerate: { directory: 'architecture' } }],
        },
        {
          label: 'Aturan Bisnis & Operasional',
          items: [{ autogenerate: { directory: 'business' } }],
        },
        {
          label: 'Wawancara Klien',
          items: [{ autogenerate: { directory: 'interviews' } }],
        },
        {
          label: 'Sampel Rapor Bulanan',
          items: [{ autogenerate: { directory: 'sample-reports' } }],
        },
        {
          label: 'Data Referensi & Lampiran',
          items: [{ autogenerate: { directory: 'reference-data' } }],
        },
      ],
    }),
  ],
});
