"""The printable itinerary (English)."""
import io
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

INK, HEAD, RULE = colors.HexColor("#1f2a38"), colors.HexColor("#2d5786"), colors.HexColor("#c5cbd2")
WATCH, WATCH_BG = colors.HexColor("#a13830"), colors.HexColor("#fcecea")
BODY = ParagraphStyle("body", fontName="Helvetica", fontSize=10, leading=14.5, textColor=INK)
SMALL = ParagraphStyle("small", parent=BODY, fontSize=8.5, leading=12)
H1 = ParagraphStyle("h1", parent=BODY, fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=HEAD)
H2 = ParagraphStyle("h2", parent=BODY, fontName="Helvetica-Bold", fontSize=13, leading=17, spaceBefore=12, spaceAfter=5, textColor=HEAD)
STATUS = {"safe": "Within the rule", "rest": "Rest night", "down": "Going down", "spare": "Spare day"}


def _footer(canvas, doc):
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(INK)
    canvas.drawString(18 * mm, 11 * mm, "Planning aid only. Confirm safety decisions with a licensed trekking guide.")
    canvas.drawRightString(192 * mm, 11 * mm, f"Page {doc.page}")


def build_pdf(plan, packing):
    out = io.BytesIO()
    doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=20 * mm,
                            title=f"TrekSafe Nepal: {plan['trek']}", author="TrekSafe Nepal")
    verdict = "within" if plan["within_budget"] else "over"
    flow = [Paragraph(escape(plan["trek"]), H1), Spacer(1, 4),
            Paragraph(f"{plan['days']} days in {plan['season']}. Estimated NPR {plan['estimate_npr']:,}, {verdict} your budget of NPR {plan['budget_npr']:,}.", BODY)]
    flow += [Paragraph("Note: " + escape(n["text"]), BODY) for n in plan["notes"]]

    rows, style = [["Day", "Sleep at", "Altitude", "Change", "Altitude check"]], [
        ("FONT", (0, 0), (-1, 0), "Helvetica-Bold", 9.5), ("FONT", (0, 1), (-1, -1), "Helvetica", 9.5), ("TEXTCOLOR", (0, 0), (-1, -1), INK),
        ("LINEBELOW", (0, 0), (-1, -1), 0.5, RULE), ("ALIGN", (2, 0), (3, -1), "RIGHT"), ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]
    for i, d in enumerate(plan["plan"], 1):
        warn = d["status"] == "warn"
        rows.append([d["day"], d["place"], f"{d['altitude']:,} m", f"{d['gain']:+,} m" if d["gain"] else "0 m", "WATCH: over 500 m" if warn else STATUS[d["status"]]])
        if warn: style += [("BACKGROUND", (0, i), (-1, i), WATCH_BG), ("TEXTCOLOR", (4, i), (4, i), WATCH), ("FONT", (4, i), (4, i), "Helvetica-Bold", 9.5)]
    flow += [Paragraph("Day by day", H2), Table(rows, colWidths=[14 * mm, 58 * mm, 28 * mm, 28 * mm, 46 * mm], style=TableStyle(style), repeatRows=1)]
    if plan["altitude"]:
        flow += [Spacer(1, 6), Paragraph("On a WATCH night, rest and drink water. If you have a headache with nausea, dizziness or unusual tiredness, do not climb higher. If it gets worse, go down.", BODY)]

    items = [Paragraph("[ ] " + escape(i["text"]), BODY) for i in packing]
    if len(items) % 2: items.append("")
    half = len(items) // 2
    flow += [Paragraph("Packing list", H2), Table([[items[i], items[i + half]] for i in range(half)], colWidths=[87 * mm, 87 * mm],
             style=TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 1), ("VALIGN", (0, 0), (-1, -1), "TOP")])),
             Spacer(1, 10), Paragraph("Altitudes and costs are approximate planning figures. Check permits with the Nepal Tourism Board or TAAN before you travel.", SMALL)]
    doc.build(flow, onFirstPage=_footer, onLaterPages=_footer)
    return out.getvalue()
