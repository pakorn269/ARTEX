# ARTEX Defensive Reporting Portfolio v1.0.0

27 December 2026 · 27 ธันวาคม 2569

- Demo ภาษาไทยและอังกฤษ ใช้ข้อมูลจำลองสี่รายการและเปิดดูประวัติการทบทวนได้
- ภาพหน้าจอจาก Lab ของหน้า Dashboard และรายงานภาษาไทย
- รายงานช่องโหว่ฉบับตัวอย่าง นโยบายการตรวจสอบ ซอร์สที่ใช้งานจริง และประกาศสัญญาอนุญาต

The archive packages the standalone, read-only portfolio. It includes source and attribution notices. Open `index.html` after extraction. No database, production configuration, account credentials, or pentest runtime is needed.

Validation covered the static frontend build, 118 web tests, browser checks on the Thai dashboard and report, and simulated access responses on loopback. The offline demo was exercised in Chromium with networking disabled at widths of 320, 390, and 1280 pixels.

ผลตรวจสิทธิ์ครอบคลุมการเข้าหน้าโดยไม่มีเซสชัน การหมดอายุ (401) และการปฏิเสธคำขอ (403) ด้วยข้อมูลจำลองใน Lab
