"""Scientific PDF Report Generator for CARBON INTELLIGENCE using ReportLab."""

from datetime import datetime, timezone
from io import BytesIO
from typing import Any, Dict, List

from reportlab.graphics.charts.barcharts import HorizontalBarChart
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

FOREST_DARK = colors.HexColor("#0B281B")
FOREST_MID = colors.HexColor("#164A32")
ACCENT_GREEN = colors.HexColor("#10B981")
MINT_BG = colors.HexColor("#ECFDF5")
SLATE_TEXT = colors.HexColor("#1F2937")
MUTED_TEXT = colors.HexColor("#4B5563")
BORDER_GRAY = colors.HexColor("#D1FAE5")


def build_pdf_report(
    calc_result: Dict[str, Any],
    recommendations: List[Dict[str, Any]],
    ml_result: Dict[str, Any] | None = None,
    notes: str = "",
) -> bytes:
    """Generate a structured scientific carbon footprint PDF report in memory."""
    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title="CARBON INTELLIGENCE — Scientific Carbon Footprint Report",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CITitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=18, textColor=colors.white, spaceAfter=2
    )
    subtitle_style = ParagraphStyle(
        "CISubtitle", parent=styles["Normal"], fontName="Helvetica", fontSize=9.5, textColor=colors.HexColor("#A7F3D0")
    )
    h2_style = ParagraphStyle(
        "CIH2", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12.5, textColor=FOREST_DARK, spaceBefore=10, spaceAfter=5
    )
    body_style = ParagraphStyle(
        "CIBody", parent=styles["Normal"], fontName="Helvetica", fontSize=9.2, textColor=SLATE_TEXT, leading=13
    )
    small_style = ParagraphStyle(
        "CISmall", parent=styles["Normal"], fontName="Helvetica", fontSize=8.0, textColor=MUTED_TEXT, leading=11
    )

    story: List[Any] = []

    # Header banner
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    header_table = Table(
        [
            [Paragraph("CARBON INTELLIGENCE", title_style)],
            [Paragraph("Measure. Analyse. Predict. Reduce.  |  AI-Powered Carbon Footprint Scientific Report", subtitle_style)],
            [Paragraph(f"Generated: {generated_at}  |  Access Mode: Open Scientific Tool (No Personal Data Stored)", subtitle_style)],
        ],
        colWidths=[178 * mm],
    )
    header_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), FOREST_DARK),
            ("TOPPADDING", (0, 0), (-1, 0), 10),
            ("BOTTOMPADDING", (0, -1), (-1, -1), 10),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ])
    )
    story.append(header_table)
    story.append(Spacer(1, 8))

    # Executive Summary KPIs
    totals = calc_result["totals"]
    largest = calc_result["analysis"]["largest_source"]
    kpi_data = [
        ["Monthly Emissions", "Annual Emissions", "Annual Tonnes", "Trees Needed / Yr", "Largest Source"],
        [
            f"{totals['monthly_kg_co2e']:.2f} kg CO2e",
            f"{totals['annual_kg_co2e']:.1f} kg CO2e",
            f"{totals['annual_tonnes_co2e']:.3f} tCO2e",
            f"{totals['trees_needed_annual']:.1f} trees",
            f"{largest['label']} ({largest['percentage']:.1f}%)",
        ],
    ]
    kpi_table = Table(kpi_data, colWidths=[34 * mm, 35 * mm, 32 * mm, 32 * mm, 45 * mm])
    kpi_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_MID),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 8.2),
            ("BACKGROUND", (0, 1), (-1, 1), MINT_BG),
            ("FONTNAME", (0, 1), (-1, 1), "Helvetica-Bold"),
            ("FONTSIZE", (0, 1), (-1, 1), 9.0),
            ("TEXTCOLOR", (0, 1), (-1, 1), FOREST_DARK),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("GRID", (0, 0), (-1, -1), 0.5, BORDER_GRAY),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ])
    )
    story.append(kpi_table)
    story.append(Spacer(1, 6))
    story.append(Paragraph(f"<b>Classification:</b> {totals['intensity_rating']}", body_style))

    # Emission Breakdown Table + Horizontal Bar Chart
    story.append(Paragraph("1. Deterministic Emission Breakdown (IPCC / CEA / DESNZ Factors)", h2_style))
    cat_rows = [["Emission Category", "Monthly (kg CO2e)", "Annual (kg CO2e)", "Share (%)"]]
    chart_labels: List[str] = []
    chart_values: List[float] = []
    for cat in calc_result["analysis"]["categories"]:
        cat_rows.append([
            cat["label"],
            f"{cat['kg_co2e_month']:.2f}",
            f"{cat['kg_co2e_year']:.2f}",
            f"{cat['percentage']:.1f}%",
        ])
        chart_labels.append(cat["label"].split("(")[0].strip())
        chart_values.append(float(cat["kg_co2e_month"]))

    cat_table = Table(cat_rows, colWidths=[76 * mm, 36 * mm, 36 * mm, 30 * mm])
    cat_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, MINT_BG]),
            ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ])
    )
    story.append(cat_table)
    story.append(Spacer(1, 8))

    if max(chart_values, default=0.0) > 0:
        drawing = Drawing(480, 130)
        bar = HorizontalBarChart()
        bar.x = 135
        bar.y = 15
        bar.height = 100
        bar.width = 320
        bar.data = [chart_values[::-1]]
        bar.categoryAxis.categoryNames = chart_labels[::-1]
        bar.categoryAxis.labels.fontName = "Helvetica"
        bar.categoryAxis.labels.fontSize = 8
        bar.valueAxis.valueMin = 0
        bar.valueAxis.labels.fontSize = 7.5
        bar.bars[0].fillColor = ACCENT_GREEN
        bar.bars[0].strokeColor = FOREST_DARK
        drawing.add(bar)
        story.append(drawing)

    # AI / ML Prediction Section
    if ml_result:
        story.append(Paragraph("2. AI / Machine Learning Regression Prediction", h2_style))
        m = ml_result["model_metrics"]
        p = ml_result["prediction"]
        story.append(
            Paragraph(
                f"<b>Trained Model:</b> {m['label']} &nbsp;|&nbsp; "
                f"<b>Test Metrics (n=2,000):</b> MAE = {m['mae']} kg CO2e, RMSE = {m['rmse']} kg CO2e, R² = {m['r2']}",
                body_style,
            )
        )
        story.append(Spacer(1, 3))
        ml_table = Table(
            [
                ["ML Predicted Monthly", "ML Predicted Annual", "Eco-Optimized ML Scenario", "Potential ML Reduction"],
                [
                    f"{p['monthly_kg_co2e']:.2f} kg CO2e",
                    f"{p['annual_tonnes_co2e']:.3f} tCO2e",
                    f"{p['optimized_monthly_kg_co2e']:.2f} kg CO2e/mo",
                    f"{p['ml_simulated_savings_monthly_kg']:.2f} kg CO2e/mo",
                ],
            ],
            colWidths=[44 * mm, 44 * mm, 46 * mm, 44 * mm],
        )
        ml_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), FOREST_MID),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.3),
                ("BACKGROUND", (0, 1), (-1, 1), MINT_BG),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("GRID", (0, 0), (-1, -1), 0.4, BORDER_GRAY),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ])
        )
        story.append(ml_table)
        story.append(Spacer(1, 4))
        story.append(
            Paragraph(
                "Note: Deterministic estimates (Section 1) apply physical emission factors directly to metered fuel/kWh/waste inputs, "
                "whereas ML predictions (Section 2) infer holistic lifestyle emissions from 19 behavioral features across 10,000 training/test profiles.",
                small_style,
            )
        )

    # Prioritized Reduction Recommendations
    story.append(Paragraph("3. Prioritized Carbon Reduction Recommendations", h2_style))
    rec_rows = [["Priority", "Target Source", "Recommended Action", "Est. Monthly Savings"]]
    for rec in recommendations[:6]:
        rec_rows.append([
            f"P{rec['priority']}",
            rec["category"],
            Paragraph(f"<b>{rec['title']}</b><br/>{rec['action']}", small_style),
            f"-{rec['monthly_savings_kg']:.1f} kg ({rec['reduction_pct_of_total']:.1f}%)",
        ])
    rec_table = Table(rec_rows, colWidths=[16 * mm, 36 * mm, 92 * mm, 34 * mm])
    rec_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.0),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, MINT_BG]),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ])
    )
    story.append(rec_table)

    # Assumptions & References
    story.append(Paragraph("4. Documented Emission Factors, Chemistry & References", h2_style))
    for item in calc_result["assumptions"]:
        story.append(
            Paragraph(
                f"• <b>{item['parameter']}:</b> {item['input']} × {item['factor']} = {item['result']} <i>({item['source']})</i>",
                small_style,
            )
        )
    if notes.strip():
        story.append(Spacer(1, 5))
        story.append(Paragraph(f"<b>User Notes:</b> {notes.strip()}", body_style))

    story.append(Spacer(1, 6))
    story.append(
        Paragraph(
            "<b>Key Chemical Equations:</b> Petrol: 2 C8H18 + 25 O2 → 16 CO2 + 18 H2O | "
            "LPG (Propane): C3H8 + 5 O2 → 3 CO2 + 4 H2O | Methane: CH4 + 2 O2 → CO2 + 2 H2O | "
            "CO2e = Σ(m_i × GWP100,i), where IPCC AR6 GWP100: CO2=1, Fossil CH4=29.8, N2O=273.",
            small_style,
        )
    )

    doc.build(story)
    return buf.getvalue()
