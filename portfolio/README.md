# ARTEX Defensive Reporting Portfolio

[ภาษาไทย](#ภาษาไทย) · [English](#english)

## ภาษาไทย

เปิด `index.html` จากแพ็กเกจ Release เพื่อดู Demo ภาษาไทยหรืออังกฤษ เลือกข้อค้นพบเพื่อดูผลกระทบ แนวทางแก้ไข และประวัติการทบทวน ใช้ข้อมูลจำลองสี่รายการ รูปแบบอ่านอย่างเดียว และไม่มีการเชื่อมต่อ API

### Lab

Lab ใช้ static build ของหน้าเว็บจริงกับ HTTP fixtures ที่เบราว์เซอร์ดักไว้ ให้บริการไฟล์บนพอร์ตชั่วคราวของ `127.0.0.1` เบราว์เซอร์ปิด service worker และบล็อกการเชื่อมต่อไปยัง origin อื่น การทดสอบครอบคลุมหน้า Dashboard ภาษาไทย การตรวจซ้ำ การอ่านรายงานและดู Markdown ต้นฉบับ การเข้าหน้าป้องกันเมื่อออกจากระบบ เซสชันหมดอายุ (401) และการจำลองคำขอที่ถูกปฏิเสธ (403) ค่า 403 เป็น fixture ของ API ส่วนตัวผลิตภัณฑ์มีระดับเส้นทาง Public และ Authenticated ตามโค้ดปัจจุบัน

หลังติดตั้ง dependencies ของเว็บและเตรียม Playwright กับ Chromium แล้ว ให้รันจากราก repository ใน PowerShell โดยใช้ shell แยกจาก Production

```powershell
$env:NEXT_EXPORT = '1'
$env:NEXT_PUBLIC_MOCK = '0'
npm --prefix web run build
node portfolio/lab.cjs
```

หาก Playwright อยู่ในไดเรกทอรีทดสอบอื่น ให้ตั้ง `ARTEX_PLAYWRIGHT_MODULE` เป็นเส้นทางโมดูล และใช้ `ARTEX_SMOKE_CHROMIUM` หากต้องการระบุ Chromium เอง ตั้ง `ARTEX_CAPTURE=1` เพื่อสร้างภาพหน้าจอจาก Lab

### Release

จากราก repository รัน `pwsh -File portfolio/pack.ps1` เพื่อสร้างแพ็กเกจใน `release/` สคริปต์บรรจุเฉพาะ Demo แบบอ่านอย่างเดียว รายงานจำลอง ภาพหน้าจอ สัญญาอนุญาต และซอร์สที่ตรงกับ Demo เปิด `index.html` ใน ZIP ที่แตกแล้ว โดยไม่ต้องตั้งค่า backend

## English

Open `index.html` from the release package and switch between Thai and US English. Select a finding to see its impact and remediation. Review history uses synthetic records. The static demo is read-only and runs without an API.

The isolated Lab runs the production frontend build against intercepted HTTP fixtures on a temporary loopback port. It checks Thai UI, responsive layout, recorded retests and decisions, rendered and raw report views, blocked anonymous access, expired sessions (401), and a simulated denied write (403). The fixture does not establish application-wide role support. ARTEX currently defines Public and Authenticated routes.

Run the commands in the Lab section from the repository root. The test accepts an optional Playwright module path and Chromium executable through `ARTEX_PLAYWRIGHT_MODULE` and `ARTEX_SMOKE_CHROMIUM`. Set `ARTEX_CAPTURE=1` to capture the dashboard and report screenshots.

The packaged demo contains the corresponding editable HTML, CSS, JavaScript, font and documentation, plus an identical downloadable source bundle. For a network deployment of a modified version, provide users of that version a visible, free route to its corresponding source. See the [GNU Affero General Public License v3.0](https://www.gnu.org/licenses/agpl-3.0.html) and the bundled `LICENSE`.
