"use strict";

const copy = {
  "th-TH": {
    language: "ภาษา", scope: "ข้อมูลจำลอง · อ่านอย่างเดียว", title: "รายงานความปลอดภัย",
    intro: "ติดตามข้อค้นพบ การแก้ไข และหลักฐานการทบทวนของรายงาน SIM-SEC-001",
    findings: "ข้อค้นพบ", impact: "ผลกระทบ", fix: "แนวทางแก้ไข", review: "ประวัติการทบทวน",
    total: "ข้อค้นพบทั้งหมด", highCount: "ความรุนแรงสูง", fixedCount: "แก้ไขแล้ว",
    high: "สูง", medium: "ปานกลาง", low: "ต่ำ", progress: "กำลังแก้ไข", pending: "รอดำเนินการ",
    fixed: "แก้ไขแล้ว", reviewPending: "รอตรวจสอบ",
    credit: "ARTEX เริ่มพัฒนาโดย Autumn-27 และสานต่อโดยชุมชน BaaRai",
    warranty: "เผยแพร่ภายใต้ AGPL-3.0 โดยไม่มีการรับประกัน",
    license: "สัญญาอนุญาต", source: "ดาวน์โหลดซอร์สโค้ด", fullReport: "รายงานฉบับเต็ม",
  },
  "en-US": {
    language: "Language", scope: "Synthetic data · read-only", title: "Security findings report",
    intro: "Review findings, remediation and recorded decisions for SIM-SEC-001.",
    findings: "Findings", impact: "Impact", fix: "Remediation", review: "Review history",
    total: "Total findings", highCount: "High severity", fixedCount: "Fixed",
    high: "High", medium: "Medium", low: "Low", progress: "In progress", pending: "Pending",
    fixed: "Fixed", reviewPending: "Awaiting review",
    credit: "ARTEX was originally developed by Autumn-27 and continued by the BaaRai community.",
    warranty: "Distributed under AGPL-3.0 without warranty.",
    license: "License", source: "Download source", fullReport: "Full report (Thai)",
  },
};

const findings = [
  {
    id: "SIM-01", severity: "high", status: "progress",
    "th-TH": ["สิทธิ์เข้าถึงข้อมูลต่างองค์กร", "การตัดสินสิทธิ์ไม่ตรวจว่าเอกสารเป็นขององค์กรใด ผู้ใช้ที่เข้าสู่ระบบอาจเห็นข้อมูลขององค์กรอื่น", "ตรวจสิทธิ์และความเป็นเจ้าของทรัพยากรที่ฝั่งเซิร์ฟเวอร์ ใช้ชุดทดสอบข้อมูลจำลองยืนยันว่าบัญชีต่างองค์กรถูกปฏิเสธ"],
    "en-US": ["Cross-organization access", "The authorization decision omits document ownership. A signed-in user may see another organization’s data.", "Check permissions and ownership on the server. Verify denial for accounts from a different organization using synthetic data."],
  },
  {
    id: "SIM-02", severity: "high", status: "pending",
    "th-TH": ["บัญชีผู้ดูแลไม่มีข้อบังคับ MFA", "บัญชีผู้ดูแลยืนยันตัวตนด้วยรหัสผ่านเพียงอย่างเดียว รหัสผ่านที่รั่วจึงอาจเปิดทางให้เปลี่ยนค่าที่กระทบทั้งระบบ", "บังคับ MFA และกำหนดขั้นตอนกู้คืนบัญชีที่ตรวจสอบย้อนหลังได้"],
    "en-US": ["MFA is optional for administrators", "Administrator accounts can sign in with a password alone. A compromised password may expose system-wide settings.", "Require MFA and document an auditable account-recovery process."],
  },
  {
    id: "SIM-03", severity: "medium", status: "fixed",
    "th-TH": ["ข้อมูลลับของเซสชันในบันทึก", "บันทึกจำลองเคยเก็บค่าที่ไม่จำเป็นต่อการตรวจสอบ ผู้มีสิทธิ์อ่านบันทึกจึงอาจเห็นโทเคนเซสชัน", "บันทึกเฉพาะฟิลด์ที่จำเป็น ผลตรวจซ้ำจำลองยืนยันว่าไม่พบโทเคนและยังมีรหัสคำขอ เวลา และผลลัพธ์ครบ"],
    "en-US": ["Session secrets in logs", "The synthetic log originally included session tokens, exposing them to anyone with log-read access.", "Allowlist log fields. The recorded lab retest confirms that tokens were excluded and request IDs, times, and outcomes were retained."],
  },
  {
    id: "SIM-04", severity: "low", status: "reviewPending",
    "th-TH": ["Audit Log ไม่ระบุผู้เปลี่ยนสิทธิ์", "เหตุการณ์จำลองมีเวลาและผลลัพธ์ แต่ไม่มีตัวระบุบัญชีผู้ดำเนินการ", "บันทึกตัวระบุผู้ดำเนินการจากข้อมูลยืนยันตัวตนและเชื่อมเหตุการณ์กับรายการอนุมัติ"],
    "en-US": ["Permission audit misses the actor", "The synthetic event contains a time and outcome but omits the operator ID.", "Record the authenticated actor ID and link the event to its approval record."],
  },
];

const history = [
  ["2026-12-27T03:20:00Z", "SIM-03 · ผู้ตรวจสอบอนุมัติให้ปิดหลังทบทวนผลตรวจซ้ำ", "SIM-03 · The reviewer approved closure after reviewing the retest."],
  ["2026-12-26T08:10:00Z", "SIM-03 · ทีมแพลตฟอร์มบันทึกการแก้ไข", "SIM-03 · The platform team recorded the remediation."],
  ["2026-12-25T02:00:00Z", "SIM-SCOPE-01 · อนุมัติให้ทบทวนเฉพาะชุดข้อมูลจำลอง", "SIM-SCOPE-01 · Review authorization was limited to the synthetic dataset."],
];

const language = document.querySelector("#language");
let selected = findings[0];

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function render() {
  const locale = language.value;
  const text = copy[locale];
  document.documentElement.lang = locale;
  document.title = `ARTEX · ${text.title}`;
  for (const node of document.querySelectorAll("[data-copy]")) node.textContent = text[node.dataset.copy];

  const metrics = [
    ["total", findings.length],
    ["highCount", findings.filter(({ severity }) => severity === "high").length],
    ["fixedCount", findings.filter(({ status }) => status === "fixed").length],
  ];
  document.querySelector("#metrics").replaceChildren(...metrics.map(([key, count]) => {
    const item = element("div", "", "metric");
    item.append(element("dt", text[key]), element("dd", new Intl.NumberFormat(locale).format(count)));
    return item;
  }));

  function badges(finding) {
    return [
      element("span", text[finding.severity], `badge ${finding.severity}`),
      element("span", text[finding.status], `badge ${finding.status}`),
    ];
  }

  document.querySelector("#findings").replaceChildren(...findings.map((finding) => {
    const item = document.createElement("li");
    const button = element("button", "", "finding");
    button.type = "button";
    button.setAttribute("aria-pressed", String(finding === selected));
    const labels = element("span", "", "labels");
    labels.append(...badges(finding));
    button.append(element("strong", `${finding.id} · ${finding[locale][0]}`), labels);
    button.addEventListener("click", () => {
      selected = finding;
      render();
      document.querySelector("#report-title").focus();
    });
    item.append(button);
    return item;
  }));

  const [title, impact, fix] = selected[locale];
  document.querySelector("#report-id").textContent = selected.id;
  document.querySelector("#report-title").textContent = title;
  document.querySelector("#report-impact").textContent = impact;
  document.querySelector("#report-fix").textContent = fix;
  document.querySelector("#report-badges").replaceChildren(...badges(selected));

  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "short", timeStyle: "short", timeZone: "Asia/Bangkok",
  });
  document.querySelector("#history").replaceChildren(...history.map(([ts, th, en]) => {
    const item = document.createElement("li");
    const time = element("time", dateFormat.format(new Date(ts)));
    time.dateTime = ts;
    item.append(time, locale === "th-TH" ? th : en);
    return item;
  }));
}

language.addEventListener("change", render);
render();
