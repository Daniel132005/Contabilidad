from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy import func
import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

from app.core.database import get_db
from app.modules.contabilidad.infrastructure.orm_models import (
    AccountModel,
    JournalEntryModel,
    JournalEntryLineModel,
    FixedAssetModel
)

router = APIRouter(prefix="/api/exportar", tags=["Exportación de Archivos (Excel & PDF)"])

# 17. GET /api/exportar/excel/{tipo}
@router.get("/excel/{tipo}")
def export_excel(tipo: str, db: Session = Depends(get_db)):
    wb = openpyxl.Workbook()
    ws = wb.active

    header_font = Font(name="Arial", size=10, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    regular_font = Font(name="Arial", size=9)
    bold_font = Font(name="Arial", size=9, bold=True)
    border_thin = Border(bottom=Side(style='thin', color='E2E8F0'))

    if tipo == "balanza":
        ws.title = "Balanza de Comprobación"
        ws.append(["Código", "Descripción", "Naturaleza", "Debe", "Haber", "Saldo Deudor", "Saldo Acreedor"])
        for col_num in range(1, 8):
            cell = ws.cell(row=1, column=col_num)
            cell.font = header_font
            cell.fill = header_fill

        accounts = db.query(AccountModel).filter(AccountModel.is_postable == True).order_by(AccountModel.code).all()
        for acc in accounts:
            debe = db.query(func.coalesce(func.sum(JournalEntryLineModel.debit), 0.0)).filter(JournalEntryLineModel.account_id == acc.id).scalar()
            haber = db.query(func.coalesce(func.sum(JournalEntryLineModel.credit), 0.0)).filter(JournalEntryLineModel.account_id == acc.id).scalar()
            if debe == 0 and haber == 0:
                continue
            s_deudor = (debe - haber) if debe > haber else 0.0
            s_acreedor = (haber - debe) if haber > debe else 0.0
            ws.append([acc.code, acc.name, acc.nature, float(debe), float(haber), float(s_deudor), float(s_acreedor)])

    elif tipo == "diario":
        ws.title = "Libro Diario"
        ws.append(["Fecha", "Asiento #", "Código", "Cuenta", "Auxiliar", "Debe", "Haber"])
        for col_num in range(1, 8):
            cell = ws.cell(row=1, column=col_num)
            cell.font = header_font
            cell.fill = header_fill

        entries = db.query(JournalEntryModel).order_by(JournalEntryModel.entry_number.asc()).all()
        for e in entries:
            for l in e.lines:
                ws.append([
                    e.entry_date.strftime("%Y-%m-%d"),
                    e.entry_number,
                    l.account.code,
                    l.account.name,
                    l.auxiliary or "",
                    float(l.debit),
                    float(l.credit)
                ])
    else:
        ws.title = "Exportación General"
        ws.append(["Ledger Sistema Contable - Exportación"])

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    filename = f"reporte_{tipo}.xlsx"
    return Response(
        content=output.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

# 18. GET /api/exportar/pdf/{tipo}
@router.get("/pdf/{tipo}")
def export_pdf(tipo: str, db: Session = Depends(get_db)):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    elements = []

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=10
    )
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=15
    )

    if tipo == "balanza":
        elements.append(Paragraph("<b>SUMMA · SIMULADOR CONTABLE Y PARTIDA DOBLE</b>", title_style))
        elements.append(Paragraph("Balanza de Comprobación y Sumas y Saldos (NIIF / VEN-NIF)", subtitle_style))

        data = [["Código", "Cuenta", "Debe", "Haber", "S. Deudor", "S. Acreedor"]]
        accounts = db.query(AccountModel).filter(AccountModel.is_postable == True).order_by(AccountModel.code).all()
        for acc in accounts:
            debe = db.query(func.coalesce(func.sum(JournalEntryLineModel.debit), 0.0)).filter(JournalEntryLineModel.account_id == acc.id).scalar()
            haber = db.query(func.coalesce(func.sum(JournalEntryLineModel.credit), 0.0)).filter(JournalEntryLineModel.account_id == acc.id).scalar()
            if debe == 0 and haber == 0:
                continue
            s_deud = (debe - haber) if debe > haber else 0.0
            s_acred = (haber - debe) if haber > debe else 0.0
            data.append([
                acc.code,
                acc.name[:25],
                f"${debe:,.2f}",
                f"${haber:,.2f}",
                f"${s_deud:,.2f}",
                f"${s_acred:,.2f}"
            ])

        table = Table(data, colWidths=[65, 175, 75, 75, 75, 75])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F172A')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8),
            ('ALIGN', (2, 0), (-1, -1), 'RIGHT'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 7.5),
        ]))
        elements.append(table)
    else:
        elements.append(Paragraph(f"<b>Reporte Contable: {tipo.upper()}</b>", title_style))
        elements.append(Paragraph("Generado automáticamente por el motor Ledger.", subtitle_style))

    doc.build(elements)
    buffer.seek(0)

    filename = f"reporte_{tipo}.pdf"
    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
