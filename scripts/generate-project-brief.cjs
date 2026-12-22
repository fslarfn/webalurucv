const fs = require('node:fs')
const path = require('node:path')
const commands = []
function text(x,y,size,value,bold=false) {
  const safe = value.replace(/([\\()])/g,'\\$1')
  commands.push(`BT /${bold?'F2':'F1'} ${size} Tf 0.12 0.24 0.22 rg 1 0 0 1 ${x} ${y} Tm (${safe}) Tj ET`)
}
function line(x,y,x2,y2) { commands.push(`0.65 0.76 0.73 RG 0.6 w ${x} ${y} m ${x2} ${y2} l S`) }
text(48,795,22,'Alucurv - Lembar Kebutuhan Proyek',true)
text(48,773,10,'Isi lembar ini dan kirim bersama spesifikasi melalui WhatsApp 0851 7989 3645.')
line(48,758,547,758)
text(48,735,15,'Data proyek',true)
;['Nama / perusahaan','Lokasi proyek','Target pemasangan'].forEach((v,i)=>{text(48,710-i*24,11,v);line(185,707-i*24,545,707-i*24)})
text(48,625,15,'Unit yang dibutuhkan',true)
text(48,605,10,'Isi satu baris untuk setiap jenis unit. Ukuran dalam milimeter.')
const xs=[48,177,300,418,547]
;['Model / jenis','Lebar (mm)','Tinggi (mm)','Jumlah'].forEach((v,i)=>text(xs[i]+5,582,10,v,true))
for(let i=0;i<=6;i++) line(48,574-i*23,547,574-i*23)
xs.forEach(x=>line(x,574,x,436))
text(48,409,15,'Pilihan material',true)
;['Profil / merek','Warna / finishing','Jenis dan tebal kaca','Aksesori / hardware'].forEach((v,i)=>{text(48,383-i*25,11,v);line(195,380-i*25,545,380-i*25)})
text(48,270,15,'Catatan dan kebutuhan pemasangan',true)
for(let y=248;y>=158;y-=22) line(48,y,547,y)
text(48,115,10,'Lampirkan foto bukaan atau gambar kerja jika tersedia.')
text(48,96,10,'Ukuran akhir dan biaya pemasangan dikonfirmasi bersama tim Alucurv.')
const stream=commands.join('\n')
const objects=[
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`
]
let pdf='%PDF-1.4\n', offsets=[0]
objects.forEach((obj,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`})
const xref=Buffer.byteLength(pdf)
pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`
offsets.slice(1).forEach(n=>{pdf+=String(n).padStart(10,'0')+' 00000 n \n'})
pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
fs.writeFileSync(path.join(__dirname,'../public/lembar-kebutuhan-proyek-alucurv.pdf'),pdf)
