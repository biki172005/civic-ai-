import "regenerator-runtime/runtime";
import { PDFDocument, rgb, StandardFonts, PageSizes } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { Complaint } from "../types";

// Helper to wrap text into lines fitting within a maximum width
function wrapText(text: string, maxWidth: number, font: any, fontSize: number): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === "") {
      lines.push("");
      continue;
    }

    const words = paragraph.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      if (!word) continue;
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width > maxWidth) {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

export async function generateComplaintPDF(complaint: Complaint, language: "english" | "hindi" = "english"): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  // Define colors
  const primaryColor = rgb(0.05, 0.15, 0.3); // Deep Navy
  const secondaryColor = rgb(0.2, 0.25, 0.35); // Slate
  const textColor = rgb(0.15, 0.15, 0.15); // Charcoal
  const lightBgColor = rgb(0.95, 0.96, 0.98); // Light Gray-Blue
  const accentColor = rgb(0.1, 0.45, 0.85); // Blue Accent
  const legislativeBgColor = rgb(0.94, 0.95, 0.99); // Indigo Tint
  const legislativeBorderColor = rgb(0.8, 0.83, 0.92);

  // Standard Helvetica fonts for structure
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const courierFont = await pdfDoc.embedFont(StandardFonts.Courier);

  let bodyFont = helveticaFont;
  let bodyBoldFont = helveticaBold;
  let isCustomFont = false;

  // Fetch and embed Hindi/Devanagari font if language is Hindi (local static asset first, CDN fallback second)
  if (language === "hindi") {
    const fontSources = [
      "/fonts/Hind-Regular.ttf",
      "https://cdn.jsdelivr.net/npm/@expo-google-fonts/hind@0.2.3/Hind_400Regular.ttf",
    ];
    for (const fontUrl of fontSources) {
      try {
        const fontResponse = await fetch(fontUrl);
        if (!fontResponse.ok) continue;
        const fontBuffer = await fontResponse.arrayBuffer();
        bodyFont = await pdfDoc.embedFont(fontBuffer);
        bodyBoldFont = bodyFont;
        isCustomFont = true;
        break;
      } catch (e) {
        console.warn(`Devanagari font load failed from ${fontUrl}:`, e);
      }
    }
    if (!isCustomFont) {
      bodyFont = helveticaFont;
      bodyBoldFont = helveticaBold;
    }
  }

  // Robust sanitizer to protect pdf-lib from crashing on characters outside the active font's range
  const safeText = (text: string | undefined, forceWinAnsi: boolean): string => {
    if (!text) return "";
    
    // Replace newlines with spaces for single-line text drawings
    const singleLine = text.replace(/[\r\n]+/g, " ");

    if (forceWinAnsi) {
      // Standard WinAnsi / PDF-lib built-in fonts only support code points <= 255.
      // Replace higher characters with spaces to prevent WinAnsi encode crashes (such as Devanagari characters)
      let sanitized = "";
      for (let i = 0; i < singleLine.length; i++) {
        const code = singleLine.charCodeAt(i);
        if (code <= 255) {
          sanitized += singleLine[i];
        } else {
          sanitized += " ";
        }
      }
      return sanitized;
    }

    // Custom unicode fonts support full range, but let's strip unsupported surrogate pairs (like emojis)
    return singleLine.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, " ");
  };

  // Setup initial page
  const PAGE_WIDTH = PageSizes.A4[0]; // 595.27
  const PAGE_HEIGHT = PageSizes.A4[1]; // 841.89
  const MARGIN_LEFT = 54;
  const MARGIN_RIGHT = 54;
  const MARGIN_TOP = 65;
  const MARGIN_BOTTOM = 65;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

  let currentPage = pdfDoc.addPage(PageSizes.A4);
  let y = PAGE_HEIGHT - MARGIN_TOP;

  // Helper to append a new page
  const addNewPage = () => {
    currentPage = pdfDoc.addPage(PageSizes.A4);
    y = PAGE_HEIGHT - MARGIN_TOP;
  };

  // Helper to ensure vertical spacing fits, creating new page if necessary
  const ensureSpace = (heightNeeded: number) => {
    if (y - heightNeeded < MARGIN_BOTTOM) {
      addNewPage();
    }
  };

  // ---- Draw Header on current page ----
  const drawPageDecorations = (pageIndex: number) => {
    // Top header line
    currentPage.drawLine({
      start: { x: MARGIN_LEFT, y: PAGE_HEIGHT - 40 },
      end: { x: PAGE_WIDTH - MARGIN_RIGHT, y: PAGE_HEIGHT - 40 },
      thickness: 0.5,
      color: secondaryColor,
    });

    currentPage.drawText("CITIZEN-PREPARED DRAFT DOSSIER • INFORMATIONAL SUBMISSION AID", {
      x: MARGIN_LEFT,
      y: PAGE_HEIGHT - 34,
      size: 7.5,
      font: courierFont,
      color: secondaryColor,
    });

    // Footer lines
    currentPage.drawLine({
      start: { x: MARGIN_LEFT, y: 40 },
      end: { x: PAGE_WIDTH - MARGIN_RIGHT, y: 40 },
      thickness: 0.5,
      color: secondaryColor,
    });

    const stampText = `DRAFT REF: ${complaint.id} • NOT A GOVERNMENT-ISSUED CERTIFICATE`;
    currentPage.drawText(safeText(stampText, true), {
      x: MARGIN_LEFT,
      y: 28,
      size: 7,
      font: courierFont,
      color: secondaryColor,
    });
  };

  // 1. HEADER SECTION (Page 1 Only)
  drawPageDecorations(0);

  // Big Title
  currentPage.drawText("CITIZEN DRAFT GRIEVANCE LETTER", {
    x: MARGIN_LEFT,
    y: y,
    size: 16,
    font: helveticaBold,
    color: primaryColor,
  });
  y -= 18;

  currentPage.drawText("GENERATED BY CIVICAI SANDBOX • FOR INFORMATIONAL & SUBMISSION ASSISTANCE", {
    x: MARGIN_LEFT,
    y: y,
    size: 8.5,
    font: helveticaBold,
    color: accentColor,
  });
  y -= 25;

  // 2. METADATA GRID BOX (Aesthetic bento/box layout)
  ensureSpace(115);
  currentPage.drawRectangle({
    x: MARGIN_LEFT,
    y: y - 95,
    width: CONTENT_WIDTH,
    height: 95,
    color: lightBgColor,
    borderColor: rgb(0.85, 0.87, 0.9),
    borderWidth: 1,
  });

  const drawGridText = (label: string, val: string, colX: number, rowY: number, forceBodyFont = false, maxColWidth = 150) => {
    currentPage.drawText(safeText(label, true), {
      x: colX,
      y: rowY,
      size: 7.5,
      font: helveticaBold,
      color: secondaryColor,
    });
    
    // Draw with bodyFont (Devanagari capable) only when custom font actually loaded; otherwise sanitize for WinAnsi
    const fontToUse = isCustomFont ? bodyFont : helveticaFont;
    const forceWinAnsiCheck = !isCustomFont;
    const wrappedVal = wrapText(safeText(val, forceWinAnsiCheck), maxColWidth, fontToUse, 8.5);
    
    wrappedVal.slice(0, 2).forEach((line, idx) => {
      currentPage.drawText(line, {
        x: colX,
        y: rowY - 12 - idx * 10,
        size: 8.5,
        font: fontToUse,
        color: textColor,
      });
    });
  };

  const firstCol = MARGIN_LEFT + 15;
  const secondCol = MARGIN_LEFT + 185;
  const thirdCol = MARGIN_LEFT + 345;

  // Complainant and target department can contain Devanagari characters, so we support bodyFont rendering
  drawGridText("COMPLAINANT / CITIZEN", complaint.citizenName || "Citizen", firstCol, y - 18, true, 155);
  drawGridText("GRIEVANCE CATEGORY", complaint.category, secondCol, y - 18, false, 145);
  drawGridText("SUBMISSION DATE", new Date(complaint.createdAt).toLocaleDateString(), thirdCol, y - 18, false, 125);

  drawGridText("TARGET DEPARTMENT", complaint.department, firstCol, y - 55, true, 155);
  drawGridText("COMPLAINT STATUS", complaint.status.toUpperCase(), secondCol, y - 55, false, 145);
  drawGridText("PRIORITY LEVEL", complaint.priority.toUpperCase(), thirdCol, y - 55, false, 125);

  y -= 115;

  // 3. STATUTORY LEGISLATION BLOCK
  ensureSpace(95);
  currentPage.drawRectangle({
    x: MARGIN_LEFT,
    y: y - 75,
    width: CONTENT_WIDTH,
    height: 75,
    color: legislativeBgColor,
    borderColor: legislativeBorderColor,
    borderWidth: 1.5,
  });

  // Vertical highlight bar inside box
  currentPage.drawRectangle({
    x: MARGIN_LEFT + 0.5,
    y: y - 74.5,
    width: 4,
    height: 74,
    color: accentColor,
  });

  currentPage.drawText("STATUTORY ADMINISTRATIVE APPLICABILITY", {
    x: MARGIN_LEFT + 15,
    y: y - 16,
    size: 8,
    font: helveticaBold,
    color: accentColor,
  });

  currentPage.drawText(safeText(`Act / Rule: ${complaint.analysis.legalGuide.act}`, true), {
    x: MARGIN_LEFT + 15,
    y: y - 30,
    size: 9.5,
    font: helveticaBold,
    color: primaryColor,
  });

  const legalTextLines = wrapText(
    `Citizen Rights: ${complaint.analysis.legalGuide.citizenRights} • Required Resolution Timeline: ${complaint.analysis.legalGuide.escalationTimeline}`,
    CONTENT_WIDTH - 30,
    helveticaFont,
    8
  );

  let legalY = y - 44;
  for (const line of legalTextLines.slice(0, 2)) {
    currentPage.drawText(safeText(line, true), {
      x: MARGIN_LEFT + 15,
      y: legalY,
      size: 8,
      font: helveticaFont,
      color: textColor,
    });
    legalY -= 11;
  }

  y -= 95;

  // 4. RECIPIENT BLOCK & SUBJECT
  ensureSpace(100);
  currentPage.drawText("TO,", {
    x: MARGIN_LEFT,
    y: y,
    size: 9.5,
    font: helveticaBold,
    color: secondaryColor,
  });
  y -= 14;

  currentPage.drawText("The Competent Public Officer / Lead Administrator,", {
    x: MARGIN_LEFT,
    y: y,
    size: 9.5,
    font: helveticaBold,
    color: textColor,
  });
  y -= 13;

  // Recipient department details can contain Devanagari characters
  currentPage.drawText(safeText(`${complaint.department} Office Branch`, !isCustomFont), {
    x: MARGIN_LEFT,
    y: y,
    size: 9.5,
    font: isCustomFont ? bodyFont : helveticaFont,
    color: textColor,
  });
  y -= 13;

  const officeDetails = `${complaint.analysis.nearbyOffice.name}, ${complaint.analysis.nearbyOffice.address}`;
  currentPage.drawText(safeText(officeDetails, !isCustomFont), {
    x: MARGIN_LEFT,
    y: y,
    size: 8.5,
    font: isCustomFont ? bodyFont : helveticaFont,
    color: secondaryColor,
  });
  y -= 25;

  // Subject line
  const subjectText = `SUBJECT: Formal Grievance Letter regarding ${complaint.category} - Reference ID: ${complaint.id}`;
  currentPage.drawText(safeText(subjectText, true), {
    x: MARGIN_LEFT,
    y: y,
    size: 9.5,
    font: helveticaBold,
    color: primaryColor,
  });

  // Draw subject underline
  const subjectWidth = helveticaBold.widthOfTextAtSize(safeText(subjectText, true), 9.5);
  currentPage.drawLine({
    start: { x: MARGIN_LEFT, y: y - 2 },
    end: { x: MARGIN_LEFT + Math.min(subjectWidth, CONTENT_WIDTH), y: y - 2 },
    thickness: 1,
    color: primaryColor,
  });
  y -= 25;

  // 5. LETTER BODY
  const letterBody = language === "english" 
    ? complaint.analysis.complaintDraft.bodyEnglish 
    : complaint.analysis.complaintDraft.bodyHindi;

  // Wrap body text using bodyFont (sanitize each line before measuring if custom font failed to load)
  const sanitizedLetterBody = letterBody
    .split("\n")
    .map((line) => safeText(line, !isCustomFont))
    .join("\n");
  const bodyLines = wrapText(sanitizedLetterBody, CONTENT_WIDTH, bodyFont, 10);

  for (const line of bodyLines) {
    ensureSpace(16);
    // Draw page decorations if on a new page
    if (y === PAGE_HEIGHT - MARGIN_TOP) {
      drawPageDecorations(pdfDoc.getPageCount() - 1);
    }

    // Safety: force winAnsi sanitization if we fell back to Helvetica
    currentPage.drawText(safeText(line, !isCustomFont), {
      x: MARGIN_LEFT,
      y: y,
      size: 10,
      font: bodyFont,
      color: textColor,
      lineHeight: 14,
    });
    y -= 16;
  }

  y -= 15;

  // 6. CLOSING & SIGNATURE
  ensureSpace(70);
  if (y === PAGE_HEIGHT - MARGIN_TOP) {
    drawPageDecorations(pdfDoc.getPageCount() - 1);
  }

  currentPage.drawText(safeText(language === "hindi" && isCustomFont ? "भवदीय," : "Sincerely,", !isCustomFont), {
    x: MARGIN_LEFT,
    y: y,
    size: 10,
    font: bodyBoldFont,
    color: textColor,
  });
  y -= 24;

  // Sign with Devanagari capable bodyBoldFont
  currentPage.drawText(safeText(complaint.citizenName || "Citizen", !isCustomFont), {
    x: MARGIN_LEFT,
    y: y,
    size: 11,
    font: bodyBoldFont,
    color: primaryColor,
  });
  y -= 12;

  currentPage.drawText("Complainant / Citizen Signature", {
    x: MARGIN_LEFT,
    y: y,
    size: 8.5,
    font: helveticaFont,
    color: secondaryColor,
  });
  y -= 35;

  // 7. OFFICIAL TIMELINE AUDIT HISTORY BLOCK (At bottom or on a new page if space permits)
  if (complaint.timeline && complaint.timeline.length > 0) {
    ensureSpace(120);
    if (y === PAGE_HEIGHT - MARGIN_TOP) {
      drawPageDecorations(pdfDoc.getPageCount() - 1);
    }

    // Divider line
    currentPage.drawLine({
      start: { x: MARGIN_LEFT, y: y },
      end: { x: PAGE_WIDTH - MARGIN_RIGHT, y: y },
      thickness: 0.75,
      color: rgb(0.8, 0.8, 0.8),
    });
    y -= 18;

    currentPage.drawText("OFFICIAL ADMINISTRATIVE TIMELINE & AUDIT LOG", {
      x: MARGIN_LEFT,
      y: y,
      size: 8,
      font: helveticaBold,
      color: accentColor,
    });
    y -= 16;

    for (const log of complaint.timeline) {
      ensureSpace(24);
      if (y === PAGE_HEIGHT - MARGIN_TOP) {
        drawPageDecorations(pdfDoc.getPageCount() - 1);
      }

      const dateStr = new Date(log.updatedAt).toLocaleDateString();
      const logText = `[${dateStr}] [${log.status.toUpperCase()}] - ${log.comment}`;
      
      // Safety check: timeline comments might contain custom Devanagari strings
      const wrappedLogLines = wrapText(safeText(logText, !isCustomFont), CONTENT_WIDTH - 15, isCustomFont ? bodyFont : helveticaFont, 8);

      for (const logLine of wrappedLogLines) {
        ensureSpace(12);
        if (y === PAGE_HEIGHT - MARGIN_TOP) {
          drawPageDecorations(pdfDoc.getPageCount() - 1);
        }

        currentPage.drawText(safeText(logLine, !isCustomFont), {
          x: MARGIN_LEFT + 10,
          y: y,
          size: 8,
          font: isCustomFont ? bodyFont : helveticaFont,
          color: secondaryColor,
        });
        y -= 11;
      }
      y -= 3;
    }
  }

  // Backfill Page Numbers "Page X of Y" on all pages
  const totalPages = pdfDoc.getPageCount();
  const pages = pdfDoc.getPages();
  for (let i = 0; i < totalPages; i++) {
    const page = pages[i];
    page.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: PAGE_WIDTH - MARGIN_RIGHT - 55,
      y: 28,
      size: 7.5,
      font: courierFont,
      color: secondaryColor,
    });
  }

  return await pdfDoc.save();
}
