#!/usr/bin/env python3
"""Produce the concise two-page English CV alongside the unchanged full CV."""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import re
from pathlib import Path

from pypdf import PdfReader
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("full_cv", ROOT / "scripts/generate-cv.py")
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)


class RecruiterCV(base.CV):
    def new_page(self, label: str) -> float:
        y = super().new_page(label)
        # Replace only the base helper's total-page field.
        self.c.setFillColorRGB(1, 1, 1)
        self.c.rect(base.PAGE_W - base.M - 55, base.PAGE_H - 35, 56, 15, fill=1, stroke=0)
        self.c.setFillColor(base.MUTED)
        self.c.setFont("CVSans", 7.4)
        self.c.drawRightString(base.PAGE_W - base.M, base.PAGE_H - 29, f"{self.page:02d} / 02")
        return y

    def section(self, title: str, y: float) -> float:
        y = self.para(base.rich(title), base.M, y, base.W, 21, 24, font="Instrument", after=8)
        self.line(base.M, y, base.W)
        return y - 13

    def role_heading(self, title: str, company: str, date: str, y: float) -> float:
        y = self.para(base.rich(title), base.M, y, base.W, 10.9, 14.4, font="CVSansBold", after=2)
        return self.para(base.rich(company + " | " + date), base.M, y, base.W,
                         8.2, 11.4, color=base.ACCENT, after=6)

    def page_one(self, phone: str) -> None:
        y = self.new_page("Engineering delivery / Digital products / Executive MBA")
        portrait = 78
        self.c.drawImage(ImageReader(str(ROOT / "public/assets/portrait-960.webp")),
                         base.PAGE_W - base.M - portrait, y - portrait,
                         width=portrait, height=portrait, mask="auto")
        y = self.para("Radu Luca Victor", base.M, y, base.W - 98, 37, 42,
                      font="Instrument", after=6)
        y = self.para("Automotive Validation &amp; Engineering Delivery Lead", base.M, y,
                      base.W - 98, 12.3, 16.5, font="CVSansBold", after=6)
        email = next(x["url"][7:] for x in self.data["contact"]["links"] if x["url"].startswith("mailto:"))
        y = self.para(f'Bucharest, Romania | <link href="mailto:{base.rich(email)}">{base.rich(email)}</link> | {base.rich(phone)}',
                      base.M, y, base.W, 8.7, 12, after=3)
        y = self.para('<link href="https://radulucavictor.ro" color="#47755e">radulucavictor.ro</link> | '
                      '<link href="https://www.linkedin.com/in/rlvphotoart/" color="#47755e">LinkedIn</link> | '
                      '<link href="https://github.com/rlvphotoart" color="#47755e">GitHub</link>',
                      base.M, y, base.W, 8.7, 12, after=15)
        profile = ("Engineering delivery coordinator with hands-on connected-services validation experience, "
                   "an Executive MBA and an earlier background in business operations. I define requirements, "
                   "workflows and acceptance criteria for independent digital products, using AI-assisted implementation and verification.")
        y = self.para(base.rich(profile), base.M, y, base.W, 9.6, 14, after=16)
        y = self.section("Relevant experience", y)
        roles = self.data["experience"]["roles"]
        y = self.role_heading(roles[0]["name"], "Akkodis", roles[0]["date"], y)
        y = self.bullets([
            "Coordinate connected-services validation across up to 8 concurrent vehicle programs, including IVI, IVC and vehicle-to-offboard interactions.",
            "Coordinate the work of 8 engineers: priorities, workload, dependencies and urgent validation needs; coordinate access readiness across 40+ offboard platforms.",
            "Report coverage, anomalies, risks and milestone readiness; align ownership and recovery actions with validation, integration, engineering and program teams."
        ], base.M, y, base.W, 9.2, 13.2, 4) - 10
        y = self.role_heading(roles[1]["name"], "Akkodis", roles[1]["date"], y)
        y = self.bullets([
            "Executed approximately 400 acceptance, functional and performance tests per three-week cycle on vehicles and benches.",
            "Investigated anomalies with CANalyzer, Wireshark and diagnostics; documented reproducible Jira defects and built an Ethernet investigation procedure."
        ], base.M, y, base.W, 9.2, 13.2, 4) - 10
        founder = roles[3]
        y = self.role_heading(founder["name"], founder["company"], founder["date"], y)
        y = self.para("Operated an 11+ year services business, owning client acquisition, requirements, pricing, contracts, scheduling, delivery, invoicing, financial administration and partner coordination.",
                      base.M, y, base.W, 9.2, 13.2, after=14)
        y = self.section("Earlier experience", y)
        y = self.para("Operations and CRM at FasTracKids (2019-2020); automotive imaging at TIRIAC AUTO (2020-2023); production and content roles with Punkcity Productions, Comedy Central, Kalapod and KUPIVIP.RU.",
                      base.M, y, base.W, 9, 13, after=6)
        y = self.para("My services business ran alongside other engagements.", base.M, y, base.W,
                      7.9, 11, color=base.MUTED)
        self.check_bottom(y)

    def page_two(self) -> None:
        y = self.new_page("Selected projects / Education / Skills")
        y = self.section("Selected digital projects", y)
        y = self.para("Independent projects: product definition, requirements, UX, acceptance criteria and verification of AI-assisted implementation.",
                      base.M, y, base.W, 8.5, 12, color=base.MUTED, after=11)
        descriptions = {
            "aristocut": "Live booking, loyalty and front-desk web platform for an independent Bucharest barbershop (Supabase, TypeScript, PWA). Product definition, UX and acceptance criteria; pilot.",
            "neon": "Python application comparing reference data with vehicle logs, investigating signals and exporting Excel reports. Defined analysis workflows and traceability rules; regression checks and macOS / Windows builds.",
            "victor": "Personal React / TypeScript platform for projects, tasks, notes and reusable instructions, using Cloudflare Worker / D1. Product structure, workflows and acceptance criteria. Public source uses an isolated demo workspace.",
            "duelens": "Mobile MVP with on-device OCR, SQLite and local document-deadline reminders, in English and Romanian. Product definition, UX and testing; app store publication is in preparation."
        }
        for project in self.data["projects"]:
            if project["id"] not in descriptions:
                continue
            title = f'<link href="{project["url"]}" color="#47755e"><b>{base.rich(project["name"])}</b></link>'
            y = self.para(title, base.M, y, base.W, 10.3, 14, after=3)
            y = self.para(base.rich(descriptions[project["id"]]), base.M, y, base.W, 9, 12.8, after=10)
        y = self.para("Further projects: AURA Desk (ESP32-S3 / LVGL); ADB Validation Console (Android / AAOS diagnostics); ValidationControl (personal desktop reporting); AmoCRM & MiniCRM (operations workflow integration).",
                      base.M, y, base.W, 8.4, 11.8, color=base.MUTED, after=14)
        y = self.section("Education", y)
        for item in self.data["education"]["items"]:
            y = self.para(f'<b>{base.rich(item["name"])}</b> | {base.rich(item["place"])} | {base.rich(item["date"])}',
                          base.M, y, base.W, 9.1, 12.8, after=3)
        y = self.para("MBA capstone: a proposal for governance, integrated reporting and automation of automotive validation workflows.",
                      base.M, y, base.W, 8.3, 11.8, color=base.MUTED, after=13)
        y = self.section("Selected credentials & courses", y)
        certs = self.data["education"]["certificates"]
        academy = [x for x in certs if x["issuer"] == "OpenAI Academy"]
        linked = " | ".join(f'<link href="{x["url"]}" color="#47755e"><b>{base.rich(x["name"])}</b></link>' for x in academy)
        y = self.para(linked, base.M, y, base.W, 8.3, 11.8, after=3)
        y = self.para("OpenAI Academy | November 2026 | Course badges, valid to 7 May 2027", base.M, y, base.W, 8.1, 11.5, after=4)
        others = [x for x in certs if x["issuer"] != "OpenAI Academy"][:4]
        for start in range(0, len(others), 2):
            text = " | ".join(f'{x["name"]} ({x["issuer"]}, {x["date"]})' for x in others[start:start+2])
            y = self.para(base.rich(text), base.M, y, base.W, 8.3, 11.8, after=3)
        y -= 9
        y = self.section("Selected skills & career direction", y)
        skills = [
            ("Delivery", "Technical project management, engineering coordination, stakeholder management, risk and milestone reporting"),
            ("Validation", "Connected services, IVI, test planning, requirements traceability, CANalyzer, Wireshark, Jira"),
            ("Digital products", "Product definition, UX, Python, TypeScript, React, APIs; AI-assisted implementation and testing"),
            ("AI learning", "OpenAI Academy course learning: AI opportunity discovery and scoping; evaluation datasets, deterministic / model-based grading, rubrics, Promptfoo and failure analysis; AI roadmaps, governance and adoption")
        ]
        for label, text in skills:
            y = self.para(f'<b>{base.rich(label)}</b>: {base.rich(text)}', base.M, y, base.W, 8.6, 12, after=4)
        y = self.para("Career directions: engineering delivery, technical project / program coordination and AI-enabled digital products.",
                      base.M, y - 5, base.W, 8.6, 12, color=base.ACCENT, after=5)
        y = self.para('Complete experience, all training records and the full skill inventory: <link href="https://radulucavictor.ro" color="#47755e">radulucavictor.ro</link>.',
                      base.M, y, base.W, 8, 11.5, color=base.MUTED)
        self.check_bottom(y)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "public/assets/Radu_Luca_Victor_Recruiter_CV.pdf")
    args = parser.parse_args()
    full = ROOT / "public/assets/Radu_Luca_Victor_CV.pdf"
    before = hashlib.sha256(full.read_bytes()).hexdigest()
    source_text = "\n".join(page.extract_text() or "" for page in PdfReader(full).pages)
    phone = re.search(r"\+40\s+\d{3}\s+\d{3}\s+\d{3}", source_text)
    if not phone:
        raise ValueError("Original CV phone could not be retained")
    data = json.loads((ROOT / "content.json").read_text())["en"]
    base.register_fonts()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    doc = RecruiterCV(args.output, data)
    doc.c.setTitle("Radu Luca Victor - Recruiter CV")
    doc.c.setSubject("Engineering delivery, connected services and independent digital products - two-page CV")
    doc.page_one(phone.group(0))
    doc.page_two()
    doc.save()
    reader = PdfReader(args.output)
    assert len(reader.pages) == 2
    assert hashlib.sha256(full.read_bytes()).hexdigest() == before
    print(json.dumps({"pdf": str(args.output), "pages": 2, "full_cv_unchanged": True,
                      "bottom_positions_pt": doc.lowest}, indent=2))


if __name__ == "__main__":
    main()
