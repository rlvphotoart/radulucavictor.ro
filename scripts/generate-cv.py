#!/usr/bin/env python3
"""Build the English downloadable CV from the website's verified content.

The PDF deliberately uses selectable text, clear headings and complete skill
names.  LinkedIn's inventory is grouped without assigning proficiency scores.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape

import reportlab
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parent.parent
INK = HexColor("#17252b")
MUTED = HexColor("#5f686a")
ACCENT = HexColor("#47755e")
RULE = HexColor("#c8ccca")
PALE = HexColor("#edf2ee")
PAGE_W, PAGE_H = A4
M = 40
W = PAGE_W - 2 * M
GAP = 22
COL = (W - GAP) / 2


def clean(value: str) -> str:
    return value.replace("\u2013", "-").replace("\u2014", "-").replace("\u2011", "-")


def rich(value: str) -> str:
    return escape(clean(value))


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("Instrument", str(ROOT / "public/assets/instrumentserif.ttf")))
    bundled_sans = Path.home() / ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pdfjs-dist/standard_fonts"
    if bundled_sans.is_dir():
        regular = bundled_sans / "LiberationSans-Regular.ttf"
        bold = bundled_sans / "LiberationSans-Bold.ttf"
    else:
        fonts = Path(reportlab.__file__).parent / "fonts"
        regular, bold = fonts / "Vera.ttf", fonts / "VeraBd.ttf"
    pdfmetrics.registerFont(TTFont("CVSans", str(regular)))
    pdfmetrics.registerFont(TTFont("CVSansBold", str(bold)))
    pdfmetrics.registerFontFamily("CVSans", normal="CVSans", bold="CVSansBold",
                                 italic="CVSans", boldItalic="CVSansBold")


class CV:
    def __init__(self, target: Path, data: dict):
        self.data = data
        self.c = canvas.Canvas(str(target), pagesize=A4, pageCompression=1)
        self.c.setTitle("Radu Luca Victor - Curriculum vitae")
        self.c.setAuthor("Radu Luca Victor")
        self.c.setSubject("Automotive validation, engineering delivery, digital projects and complete LinkedIn skills")
        self.c.setCreator("Radu Luca Victor CV website")
        self.page = 0
        self.total = 5
        self.phone = ""
        self.lowest = {}

    def para(self, text: str, x: float, y: float, width: float, size=9.1, leading=13.2,
             font="CVSans", color=INK, before=0, after=0) -> float:
        y -= before
        style = ParagraphStyle("body", fontName=font, fontSize=size, leading=leading,
                               textColor=color, alignment=TA_LEFT, spaceAfter=0,
                               allowWidows=0, allowOrphans=0)
        p = Paragraph(text, style)
        _, h = p.wrap(width, PAGE_H)
        p.drawOn(self.c, x, y - h)
        bottom = y - h - after
        self.lowest[self.page] = min(bottom, self.lowest.get(self.page, PAGE_H))
        return bottom

    def text(self, value: str, x: float, y: float, size=9, font="CVSans", color=INK) -> None:
        self.c.setFillColor(color)
        self.c.setFont(font, size)
        self.c.drawString(x, y, clean(value))

    def line(self, x: float, y: float, width: float, color=RULE) -> None:
        self.c.setStrokeColor(color)
        self.c.setLineWidth(.55)
        self.c.line(x, y, x + width, y)

    def new_page(self, label: str) -> float:
        if self.page:
            self.c.showPage()
        self.page += 1
        self.text("RADU LUCA VICTOR", M, PAGE_H - 29, 7.4, color=INK)
        self.c.setFillColor(MUTED)
        self.c.setFont("CVSans", 7.4)
        self.c.drawRightString(PAGE_W - M, PAGE_H - 29, f"{self.page:02d} / {self.total:02d}")
        self.line(M, PAGE_H - 40, W)
        self.text(label.upper(), M, PAGE_H - 59, 7.3, color=ACCENT)
        self.line(M, 37, W)
        self.text("radulucavictor.ro", M, 22, 7.4, color=MUTED)
        self.c.linkURL("https://radulucavictor.ro", (M, 19, M + 84, 32), relative=0)
        self.c.setFillColor(MUTED)
        self.c.setFont("CVSans", 7.4)
        self.c.drawRightString(PAGE_W - M, 22, "Curriculum vitae | English | 2026")
        return PAGE_H - 76

    def heading(self, number: str, title: str, x: float, y: float, width: float) -> float:
        self.text(number, x, y - 13, 8, color=ACCENT)
        y = self.para(rich(title), x + 25, y, width - 25, 21, 24,
                      font="Instrument", after=10)
        self.line(x, y, width)
        return y - 14

    def bullets(self, entries: list[str], x: float, y: float, width: float,
                size=9.0, leading=12.6, gap=4) -> float:
        for entry in entries:
            self.c.setFillColor(ACCENT)
            self.c.circle(x + 1.8, y - 5.5, 1.2, stroke=0, fill=1)
            y = self.para(rich(entry), x + 11, y, width - 11, size, leading, after=gap)
        return y

    def role(self, role: dict, y: float, bullets: list[str] | None = None, compact=False) -> float:
        self.text(role["date"], M, y - 9, 7.7, color=ACCENT)
        x = M + 113
        width = W - 113
        y = self.para(rich(role["name"]), x, y, width, 10.4 if compact else 12.2,
                      13.8 if compact else 16.6, font="CVSansBold", after=3)
        detail = role["company"] + (" | " + role["location"] if role["location"] else "")
        y = self.para(rich(detail), x, y, width, 8, 11, color=MUTED, after=5)
        if compact:
            y = self.para(rich(" ".join(bullets or role["bullets"])), x, y, width,
                          8.65, 12.15, after=9)
        else:
            y = self.bullets(bullets or role["bullets"], x, y, width, 9, 12.9, 4)
            y -= 10
        return y

    def page_one(self) -> None:
        y = self.new_page("Automotive systems / Engineering delivery / Digital products")
        portrait_size = 96
        portrait_x = PAGE_W - M - portrait_size
        portrait_y = y - portrait_size
        self.c.drawImage(ImageReader(str(ROOT / "public/assets/portrait-960.webp")),
                         portrait_x, portrait_y, width=portrait_size,
                         height=portrait_size, preserveAspectRatio=True, mask="auto")
        self.c.setStrokeColor(RULE)
        self.c.setLineWidth(.6)
        self.c.rect(portrait_x, portrait_y, portrait_size, portrait_size, stroke=1, fill=0)
        header_width = W - portrait_size - 20
        y = self.para("Radu Luca Victor", M, y, header_width, 44, 48, font="Instrument", after=9)
        y = self.para("Automotive Validation &amp; Engineering Delivery Lead", M, y, header_width,
                      14.3, 19.2, font="CVSansBold", after=9)
        email = next(x for x in self.data["contact"]["links"] if x["url"].startswith("mailto:"))["url"][7:]
        y = self.para(f"Bucharest, Romania · {rich(email)} · {self.phone}", M, y,
                      header_width, 8.6, 12.2, color=MUTED, after=3)
        y = self.para('<link href="https://www.linkedin.com/in/rlvphotoart/" color="#47755e">linkedin.com/in/rlvphotoart</link> · '
                      '<link href="https://github.com/rlvphotoart" color="#47755e">github.com/rlvphotoart</link> · '
                      '<link href="https://radulucavictor.ro" color="#47755e">radulucavictor.ro</link>',
                      M, y, W, 8.6, 12.2, after=17)
        for para in self.data["profile"]["paragraphs"]:
            y = self.para(rich(para), M, y, W, 9.6, 14, after=6)
        y -= 5
        box_h = 58
        self.c.setFillColor(PALE)
        self.c.roundRect(M, y - box_h, W, box_h, 4, stroke=0, fill=1)
        for i, (value, detail) in enumerate([
            ("Up to 8", "concurrent vehicle programs"),
            ("8", "engineers coordinated"),
            ("40+", "offboard platforms")
        ]):
            x = M + 14 + i * W / 3
            self.text(value, x, y - 25, 21, "Instrument", ACCENT)
            self.text(detail, x, y - 44, 7.5, color=MUTED)
        y -= box_h + 19
        y = self.heading("01", "Professional experience", M, y, W)
        for role in self.data["experience"]["roles"][:2]:
            y = self.role(role, y)
        self.check_bottom(y)

    def education(self, y: float) -> float:
        y = self.heading("03", "Education", M, y, W)
        for item in self.data["education"]["items"]:
            y = self.para(f'<b>{rich(item["name"])}</b> | {rich(item["date"])}', M, y,
                          W, 9.4, 13.2, font="CVSans", after=2)
            y = self.para(rich(item["place"]) + " | " + rich(item["grade"]), M, y,
                          W, 8.5, 11.8, color=MUTED, after=3)
            if item.get("capstone"):
                y = self.para(rich(item["capstone"]), M, y, W, 8.2, 11.8, after=7)
        return y

    def page_two(self) -> None:
        y = self.new_page("Earlier experience / Education")
        y = self.heading("02", "Earlier experience", M, y, W)
        y = self.para(rich(self.data["experience"]["note"]), M, y, W,
                      8.1, 11.6, color=MUTED, after=11)
        summaries = {
            "Punkcity Productions": "Supported camera workflows, production operations and quality handoffs under fixed deadlines.",
            "RLVPHOTOART": "Operated an 11+ year services business. Managed acquisition, requirements, pricing, contracts, scheduling, delivery, invoicing, financial administration and partners.",
            "TIRIAC AUTO SRL": "Managed the complete imaging workflow for 50-80 new and pre-owned vehicles per week, from lighting and positioning to final digital delivery.",
            "FasTracKids Bucuresti": "Coordinated 2 locations, 12 psychologist trainers and up to 100 children. Implemented CRM workflows for prospecting, enrolment, subscriptions, invoicing and collections.",
            "Comedy Central": "Documented the weekly Show de Seara production and delivered promotional assets within 24 hours, coordinating access, visual priorities and deadlines.",
            "Kalapod": "Led production for approximately 60-100 products per day and coordinated 2 photographers. Defined visual standards and managed post-production and e-commerce publishing.",
            "KUPIVIP.RU": "Produced studio campaigns covering 30-50 items with designers, stylists, makeup artists and models; managed lighting, editing and promotional banners.",
        }
        for role in self.data["experience"]["roles"][2:]:
            y = self.role(role, y, [summaries[role["company"]]], compact=True)
        y -= 3
        y = self.education(y)
        self.check_bottom(y)

    def page_three(self) -> None:
        y = self.new_page("Independent and operational projects / Selected certifications")
        y = self.heading("04", "Projects & applications", M, y, W)
        y = self.para("Independent digital products: requirements, UX and acceptance criteria, with AI-assisted implementation and verification.",
                      M, y, W, 8.1, 11.6, color=MUTED, after=11)
        project_summaries = {
            "aristocut": "Live booking, loyalty and front-desk web platform for an independent barbershop: staff agenda, email confirmations, points club, QR check-in. Product definition, UX and verification; pilot.",
            "aura": "ESP32-S3 / LVGL touchscreen, web configuration and OTA updates; requirements and UX, with device testing. Working device; ongoing development.",
            "neon": "Python reference-versus-vehicle log analysis and Excel reports; analysis rules, traceability and regression checks. macOS / Windows builds.",
            "victor": "React / TypeScript PWA with Cloudflare Workers / D1 for projects, tasks and notes. Personal platform; public source uses an isolated demo.",
            "duelens": "React Native MVP with on-device OCR, SQLite and local deadline reminders. Product definition, UX and testing; store release in preparation.",
            "adb": "Python Android / AAOS console: 92 presets across 16 categories, USB / TCP, logs and reports. Requirements and Windows build verification.",
            "validation": "Tauri / React / TypeScript / Rust desktop reporting and encrypted snapshots. Personal use and a small tester group; private repository.",
            "crm": "Commercial workflow for approximately 250 monthly users, from prospect qualification to contracts, invoicing and handover. Workflow configuration and administration.",
        }
        projects = self.data["projects"]
        for start in range(0, len(projects), 2):
            bottoms = []
            for offset, p in enumerate(projects[start:start + 2]):
                x = M + offset * (COL + GAP)
                yy = self.para(rich(p["name"]), x, y, COL, 10, 13.2,
                               font="CVSansBold", after=3)
                yy = self.para(rich(project_summaries[p["id"]]), x, yy, COL,
                               8.2, 11.6, after=3)
                if p["url"]:
                    self.c.linkURL(p["url"], (x, yy, x + COL, y), relative=0)
                bottoms.append(yy)
            y = min(bottoms) - 12
        y -= 5
        y = self.heading("05", "Selected credentials & courses", M, y, W)
        by_name = {c["name"]: c for c in self.data["education"]["certificates"]}
        certs = [by_name[n] for n in SELECTED_CERTIFICATES]
        for start in range(0, len(certs), 2):
            bottoms = []
            for offset, cert in enumerate(certs[start:start + 2]):
                x = M + offset * (COL + GAP)
                cert_title = f'<link href="{cert["url"]}" color="#47755e">{rich(cert["name"])}</link>' if cert.get("url") else rich(cert["name"])
                yy = self.para(cert_title, x, y, COL, 8.5, 11.6,
                               font="CVSansBold", after=3)
                yy = self.para(rich(cert["issuer"] + " | " + cert["date"] + (" | Badge valid to 7 May 2027" if cert.get("expiresOn") else "")), x, yy, COL,
                               8, 10.6, color=MUTED, after=7)
                bottoms.append(yy)
            y = min(bottoms) - 6
        for cert in certs:
            if cert.get("skills"):
                y = self.para("<b>" + rich(cert["name"]) + " - assessed course learning:</b> " + rich("; ".join(cert["skills"])), M, y, W, 7.5, 10.2, after=4)
        self.check_bottom(y)

    def skill_group(self, group: dict, x: float, y: float, width: float) -> float:
        self.line(x, y, width)
        y -= 10
        y = self.para(rich(group["name"]), x, y, width, 11.2, 14.2,
                      font="CVSansBold", after=5)
        y = self.para(rich(group["context"]), x, y, width, 7.5, 10.4,
                      color=MUTED, after=7)
        for skill in group["canonicalItems"]:
            y = self.para(rich(skill), x, y, width, 8.55, 11.2)
        return y - 8

    def page_four(self) -> None:
        y = self.new_page("Complete skill inventory / Further technologies")
        y = self.heading("06", "Skills & expertise", M, y, W)
        y = self.para("Core skills grouped across six domains. Assessed OpenAI Academy course learning is listed with the credentials on page 3.",
                      M, y, W, 8.5, 12.2, color=MUTED, after=15)
        groups = {g["id"]: g for g in self.data["skills"]["groups"]}
        left = self.skill_group(groups["leadership"], M, y, COL)
        left = self.skill_group(groups["automotive"], M, left, COL)
        left = self.skill_group(groups["business"], M, left, COL)
        right_x = M + COL + GAP
        right = self.skill_group(groups["quality"], right_x, y, COL)
        right = self.skill_group(groups["digital"], right_x, right, COL)
        right = self.skill_group(groups["ai"], right_x, right, COL)
        y = min(left, right) - 1
        self.line(M, y, W)
        y -= 9
        for group in self.data["skills"]["additional"]:
            label = f'<b>{rich(group["name"])}</b>: '
            y = self.para(label + rich("; ".join(group["items"])), M, y, W,
                          8, 11.5, font="CVSans", after=3)
        self.check_bottom(y)

    def page_five(self) -> None:
        y = self.new_page("All certifications & courses")
        y = self.heading("07", "Certifications & courses", M, y, W)
        certs = self.data["education"]["certificates"]
        y = self.para(f"All {len(certs)} certifications and courses listed on LinkedIn, grouped by domain.",
                      M, y, W, 8.5, 12.2, color=MUTED, after=12)
        labels = self.data["education"]["certificateGroups"]
        columns = {"left": ["ai"], "right": ["pm", "quality", "tech", "other"]}
        bottoms = []
        for col, groups in columns.items():
            x = M if col == "left" else M + COL + GAP
            yy = y
            for gid in groups:
                yy = self.para(rich(labels[gid]).upper(), x, yy, COL, 7.4, 10, font="CVSansBold",
                               color=ACCENT, after=4)
                self.line(x, yy, COL)
                yy -= 5
                for cert in [c for c in certs if c.get("group") == gid]:
                    name = f'<link href="{cert["url"]}" color="#47755e">{rich(cert["name"])}</link>' if cert.get("url") else rich(cert["name"])
                    meta = cert["issuer"] + (" | " + cert["date"] if cert.get("date") else "")
                    yy = self.para(name, x, yy, COL, 8, 10.4, font="CVSansBold", after=1)
                    yy = self.para(rich(meta), x, yy, COL, 7.4, 9.8, color=MUTED, after=5)
                yy -= 8
            bottoms.append(yy)
        self.check_bottom(min(bottoms))

    def check_bottom(self, y: float) -> None:
        if y < 50:
            raise ValueError(f"Page {self.page} content too low: {y:.1f} pt (minimum 50)")

    def save(self) -> None:
        self.c.save()


SELECTED_CERTIFICATES = [
    "ISO/IEC 42001:2023 - Artificial Intelligence Management System (AIMS)",
    "Evaluate AI Applications",
    "Scope AI Solutions",
    "AI Leadership",
    "Claude Code in Action",
    "Claude in Amazon Bedrock",
    "Project Leadership",
    "Atlassian Agile Project Management Professional Certificate",
    "Project Management for Software Engineers",
    "LambdaTest Test Automation Professional Certificate",
]
PHONE_PATTERN = r"\+40\s+\d{3}\s+\d{3}\s+\d{3}"


def existing_phone(pdf: Path) -> str:
    """Reuse the phone printed in the current PDF so it never lives in this public repository."""
    import os
    import re
    if os.environ.get("CV_PHONE"):
        return os.environ["CV_PHONE"]
    from pypdf import PdfReader
    text = "\n".join(page.extract_text() or "" for page in PdfReader(pdf).pages)
    match = re.search(PHONE_PATTERN, text)
    if not match:
        raise ValueError("Phone not found in the existing CV; set CV_PHONE")
    return match.group(0)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "public/assets/Radu_Luca_Victor_CV.pdf")
    parser.add_argument("--email", help="Preview a pending contact email without changing the website contact record")
    args = parser.parse_args()
    data = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))["en"]
    if args.email:
        import re
        if not re.fullmatch(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", args.email):
            parser.error("Invalid email address")
        for contact in data["contact"]["links"]:
            if contact["url"].startswith("mailto:"):
                contact["url"] = "mailto:" + args.email
                contact["detail"] = args.email
    inventory = [skill for g in data["skills"]["groups"] for skill in g["canonicalItems"]]
    assert len(inventory) == len(set(inventory)), "Duplicate skills"
    phone = existing_phone(ROOT / "public/assets/Radu_Luca_Victor_CV.pdf")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    register_fonts()
    doc = CV(args.output, data)
    doc.phone = phone
    doc.page_one()
    doc.page_two()
    doc.page_three()
    doc.page_four()
    doc.page_five()
    doc.save()
    print(json.dumps({"pdf": str(args.output), "pages": doc.page, "linkedin_skills": len(inventory),
                      "certificates": len(data["education"]["certificates"]),
                      "experience_roles": len(data["experience"]["roles"]),
                      "bottom_positions_pt": doc.lowest}, indent=2))


if __name__ == "__main__":
    main()
