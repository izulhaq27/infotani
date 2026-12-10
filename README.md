This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Pasar hasil panen

- Pembeli dapat mencari penawaran yang sudah disetujui admin di `/pasar` dan menghubungi petani melalui WhatsApp. Foto penawaran JPG/PNG hingga 2 MB disimpan bersama data penawaran di MongoDB.
- Petani memilih paket langganan, mengirim permintaan melalui WhatsApp admin, lalu menunggu admin mencocokkan pembayaran dan mengaktifkan langganan.
- Nomor WhatsApp dari langganan aktif digunakan saat mengirim penawaran. Penawaran ditampilkan setelah admin menyetujuinya dan disembunyikan saat masa langganan berakhir.
- Admin mengelola paket di `/admin/pasar/paket`, permintaan pembayaran/langganan di `/admin/pasar/langganan`, dan penawaran hasil panen di `/admin/pasar`.
- Di halaman admin penawaran dan langganan, data dapat difilter berdasarkan hari ini, kemarin, atau tanggal kalender tertentu; admin dapat mengedit/menghapus data sesuai statusnya.
- Pembayaran masih dikonfirmasi manual melalui WhatsApp; TaniInfo belum memproses pembayaran otomatis. Atur nomor WhatsApp admin melalui `TANIINFO_WA_NUMBER`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
