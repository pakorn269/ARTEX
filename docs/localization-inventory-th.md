# Phase 1 — สำรวจข้อความสำหรับภาษาไทย

## Fork และเครดิต

GitHub ระบุว่า [pakorn269/ARTEX](https://github.com/pakorn269/ARTEX) เป็น fork ของ [BaaRai/ARTEX](https://github.com/BaaRai/ARTEX) โดยใน checkout นี้ใช้ `origin` สำหรับ fork และ `upstream` สำหรับโปรเจกต์ต้นทาง ณ เวลาสำรวจ `main` ของทั้งสอง repository และ checkout ชี้ไปที่ commit `59fe0f87c65be49baa5d19f2217c5d972c7a86f0`

- [LICENSE](../LICENSE) เป็น GNU Affero General Public License v3.0 ของโปรเจกต์
- [About this project และ References and prior art](../README.md#about-this-project) ให้เครดิต Autumn-27 ผู้พัฒนา ARTEX เดิม และระบุ Cairn กับ AegisHook ในส่วนอ้างอิง Git history และ [.mailmap](../.mailmap) ยังอยู่ครบ
- [web/LICENSE](../web/LICENSE) เก็บประกาศ MIT และ Copyright (c) 2024 Mohammed Arham Khan ส่วน [knowledge/NOTICE](../knowledge/NOTICE) และ [knowledge/licenses](../knowledge/licenses) เก็บเครดิตและเงื่อนไขของข้อมูลจาก MITRE และ OWASP

ตรวจ diff ของไฟล์และไดเรกทอรีที่ระบุข้างต้น รวมถึง README ภาษาอังกฤษและอินโดนีเซีย เทียบกับ commit ต้นทางแล้วตรงกัน

## โครงสร้าง

| ส่วน | จุดเริ่มต้น | หน้าที่ |
| --- | --- | --- |
| Frontend | [web/](../web) | Next.js App Router, React และ TypeScript หน้าและ layout อยู่ใน `web/src/app` ส่วนเมนูและคอมโพเนนต์ใช้ร่วมกันอยู่ใน `web/src/navigation` และ `web/src/components` |
| ระบบแปล | [web/src/i18n/index.ts](../web/src/i18n/index.ts) | ใช้ข้อความอังกฤษเป็นคีย์ของ `t()` โหลดพจนานุกรมตามภาษาที่เลือก เก็บการตั้งค่าไว้ในเบราว์เซอร์ และใช้ภาษาอังกฤษเป็นค่าสำรอง ปัจจุบันยังไม่มีภาษาไทย |
| Backend | [cmd/artex/main.go](../cmd/artex/main.go), [server/routes.go](../server/routes.go), [db/](../db) | Go ให้บริการ HTTP API และใช้ PostgreSQL สำหรับข้อมูล ฟรอนต์เอนด์แบบ static ฝังในไบนารีได้ผ่าน [webui_embed.go](../server/webui_embed.go) |
| ข้อความที่สร้างฝั่งเซิร์ฟเวอร์ | [report/](../report), [notify/](../notify), [chatbridge/](../chatbridge) | หัวข้อและข้อความในรายงาน การแจ้งเตือน และข้อความส่วนติดต่อของแชตบอตอยู่นอกพจนานุกรมเว็บ |

## รายการข้อความในพจนานุกรมเว็บ

ใช้ **คีย์ภาษาอังกฤษทั้งหมด 3,086 คีย์** ใน [locales/es.json](../web/src/i18n/locales/es.json) เป็นรายการตั้งต้น พจนานุกรมทั้งแปดไฟล์มีชุดคีย์เดียวกัน เครื่องมือตรวจพบคีย์ไม่ซ้ำกัน 3,000 คีย์ในจุดที่เรียก `t()` ด้วยข้อความคงที่ อีก 86 คีย์อยู่ในพจนานุกรมและควรเก็บไว้ด้วยเพื่อให้ชุดคีย์ตรงกัน ตัวตรวจไม่ได้ระบุว่าคีย์เหล่านี้ถูกเรียกแบบไดนามิกทั้งหมดหรือมีคีย์เก่ารวมอยู่ด้วย

| พื้นที่ | รายการที่ต้องแปล | ตัวอย่างคีย์และแหล่งที่มา |
| --- | --- | --- |
| เข้าสู่ระบบและตั้งค่าครั้งแรก | หัวข้อ ป้ายช่องกรอก ข้อความตรวจสอบฟอร์ม ข้อผิดพลาด และลิงก์ข้อกำหนดการใช้งาน | `Sign in`, `Enter your password`, `The two passwords do not match` ใน [หน้าล็อกอิน](../web/src/app/%28auth%29/login/page.tsx) และ [หน้าตั้งค่าครั้งแรก](../web/src/app/%28auth%29/setup/page.tsx) |
| เมนูและการตั้งค่าหน้าตา | ชื่อกลุ่มเมนู ชื่อหน้า การเลือกภาษา ฟอนต์ ธีม และ layout | `Dashboard`, `Workspace`, `System Settings`, `Language`, `Theme Mode` ใน [sidebar-items.ts](../web/src/navigation/sidebar/sidebar-items.ts) และ [layout-controls.tsx](../web/src/app/%28main%29/_components/sidebar/layout-controls.tsx) |
| หน้าหลักและหน้าจัดการข้อมูล | หัวตาราง ตัวกรอง ป้ายสถานะ ปุ่ม สถานะว่าง กล่องยืนยัน และผลการดำเนินการ | `New folder`, `Modified`, `Discard unsaved changes?`, `Uploaded {count} files` ใน [Workspace](../web/src/app/%28main%29/function/workspace/page.tsx) และคีย์ของหน้าจัดการอื่นใน [function/](../web/src/app/%28main%29/function) |
| หน้าผู้ดูแลระบบ | หัวข้อ ป้ายกำกับ คำอธิบายการตั้งค่า ข้อความตรวจสอบข้อมูล และสถานะการบันทึก | `Notifications`, `Logs`, `Save failed: {error}` ใน [เมนู](../web/src/navigation/sidebar/sidebar-items.ts) และ [system/](../web/src/app/%28main%29/system) |
| คอมโพเนนต์ใช้ร่วมกัน | ปุ่มและข้อความสำหรับโปรแกรมอ่านหน้าจอ การเปลี่ยนหน้า การคัดลอก การโหลดซ้ำ และหน้า 404 | `Close`, `Go to previous page`, `Copied`, `Retry`, `Page not found.` ใน [components/](../web/src/components) และ [not-found.tsx](../web/src/app/not-found.tsx) |

## รายการนอกพจนานุกรมเว็บ

| แหล่ง | ข้อความที่พบ | สิ่งที่ต้องพิจารณา |
| --- | --- | --- |
| ข้อผิดพลาด API ที่เว็บแสดง | `task not found`, `task name cannot be empty`, `channel name is required` | [ตัวอ่านข้อผิดพลาด](../web/src/lib/api-fetch.ts) ใช้ข้อความ `error` จากเซิร์ฟเวอร์โดยตรง จึงอาจยังขึ้นอังกฤษแม้ข้อความรอบ `{error}` จะแปลแล้ว ตัวอย่างอยู่ใน [task_metadata.go](../server/task_metadata.go) และ [notify_api.go](../server/notify_api.go) |
| รายงานส่งออก | `Generated at`, `Summary`, `Severity`, `Status` | [report/](../report) สร้างหัวข้อ Markdown และหัวคอลัมน์ CSV แยกจาก UI ควรตรวจสัญญาการใช้งานของคอลัมน์ CSV ก่อนเปลี่ยน |
| การแจ้งเตือนและแชตบอต | หัวเรื่อง สรุป ป้ายกำกับสถานะ ลิงก์ `View details` และข้อความทดสอบการแจ้งเตือน | ตรวจ [notify/](../notify), [notify_api.go](../server/notify_api.go) และ [chatbridge/](../chatbridge) ตามช่องทางที่แสดงข้อความ |
| ส่วนขยายเบราว์เซอร์ | `Save settings`, `Saved ✓` และข้อความสถานะของหน้าต่างส่วนขยาย | อยู่ใน [popup.html](../extension/popup.html) และ [popup.js](../extension/popup.js) |
| รูปแบบวันที่ ตัวเลข และหน่วย | เวลาแบบ `42s`, `3m05s` และตัวเลขย่อแบบ `1.2k` | [format.ts](../web/src/lib/format.ts) ใช้ `intlLocale` กับวันที่เวลาแล้ว ส่วนระยะเวลาและตัวเลขย่อบางแบบประกอบข้อความเอง ควรตรวจการแสดงผลเมื่อมีภาษาไทย |
| คู่มือ | README, INSTALL และ CONTRIBUTING | ต้นฉบับและฉบับแปลเดิมอยู่ที่ราก repository ให้แยกจากคีย์ UI เมื่อติดตามความคืบหน้า |

สำหรับการแปล ให้คงคีย์อังกฤษ ตัวแปรอย่าง `{count}` และ `{error}` แท็กจัดรูปแบบ และไวยากรณ์เทมเพลตเดิมไว้ แปลเฉพาะส่วนแสดงผล โดยคงชื่อเฉพาะ ประกาศลิขสิทธิ์ รหัสสถานะ ชื่อฟิลด์ JSON เส้นทาง API คำสั่ง ตัวอย่างค่าที่ต้องกรอกตามรูปแบบ และเนื้อหาจากผู้ใช้หรือเครื่องมือ ตาม [คู่มือ i18n ของโปรเจกต์](../web/src/i18n/README.md)

## ผลตรวจ

`npm run test:i18n` ผ่าน 24 เทสต์ในสำเนาชั่วคราว และตรวจคีย์ ตัวแปร และแท็กจัดรูปแบบกับพจนานุกรมที่มีอยู่ครบทั้งแปดภาษา การสำรวจรอบนี้อ่านซอร์สและรันเฉพาะชุดตรวจ i18n โดยยังไม่ได้สร้างพจนานุกรมภาษาไทย เปิดแอป หรือรันระบบ pentest รายการนอกพจนานุกรมเป็นสิ่งที่พบจากการอ่านโค้ด จึงยังไม่มีผลยืนยันจากหน้าจอจริง
