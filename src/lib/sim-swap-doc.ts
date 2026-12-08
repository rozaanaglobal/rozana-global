import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";

export interface DynamicCustomField {
  id: string;
  label: string;
  value: string;
}

export interface SimSwapFormData {
  formTitle: string;
  formSubtitle: string;
  operatorName: string;
  // 1. Customer Details
  customerName: string;
  mobileNumber: string;
  circle: string;
  customerAddress: string;
  // 2. International Travel Details
  country: string;
  roamingVisitDate: string;
  visaValidTill: string;
  passportNumber: string;
  passportExpiryDate: string;
  expectedReturnDate: string;
  // 3. Authorised Person Details
  authorisedPersonName: string;
  authorisedPersonRelation: string;
  authorisedPersonMobile: string;
  authorisedPersonDocType: string;
  authorisedPersonDocId: string;
  // Dynamic extra rows
  customFields: DynamicCustomField[];
  // 5. Sign-off & Media
  dateOfDeclaration: string;
  photoDataUrl: string;
  customerSignatureRawUrl: string;
  customerSignatureCleanUrl: string;
  customerSigThreshold: number;
  customerSigRotation: number;
  customerSigScale: number;
  authorisedSignatureRawUrl: string;
  authorisedSignatureCleanUrl: string;
  authorisedSigThreshold: number;
  authorisedSigRotation: number;
  authorisedSigScale: number;
  darkenSignatures: boolean;
  crossSignOnPhoto: boolean;
  crossSignScale: number;
  crossSignOffsetX: number;
  crossSignOffsetY: number;
  // 7. Document Checklist
  checklist: {
    passportCopy: boolean;
    visaCopy: boolean;
    authorisedPersonId: boolean;
    relationshipProof: boolean;
    geoTaggedPhoto: boolean;
    consentEvidence: boolean;
  };
}

export function formatTodayDDMMYYYY(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function createEmptySimSwapForm(): SimSwapFormData {
  return {
    formTitle: "INTERNATIONAL ROAMING SIM SWAP REQUEST FORM",
    formSubtitle: "CUSTOMER DECLARATION, DOCUMENTATION & AUTHORISATION FORM",
    operatorName: "Airtel",
    customerName: "",
    mobileNumber: "",
    circle: "",
    customerAddress: "",
    country: "",
    roamingVisitDate: "",
    visaValidTill: "",
    passportNumber: "",
    passportExpiryDate: "",
    expectedReturnDate: "",
    authorisedPersonName: "",
    authorisedPersonRelation: "",
    authorisedPersonMobile: "",
    authorisedPersonDocType: "Aadhaar",
    authorisedPersonDocId: "",
    customFields: [],
    dateOfDeclaration: formatTodayDDMMYYYY(),
    photoDataUrl: "",
    customerSignatureRawUrl: "",
    customerSignatureCleanUrl: "",
    customerSigThreshold: 195,
    customerSigRotation: 0,
    customerSigScale: 1,
    authorisedSignatureRawUrl: "",
    authorisedSignatureCleanUrl: "",
    authorisedSigThreshold: 195,
    authorisedSigRotation: 0,
    authorisedSigScale: 1,
    darkenSignatures: true,
    crossSignOnPhoto: true,
    crossSignScale: 1,
    crossSignOffsetX: 0,
    crossSignOffsetY: 0,
    checklist: {
      passportCopy: false,
      visaCopy: false,
      authorisedPersonId: false,
      relationshipProof: false,
      geoTaggedPhoto: false,
      consentEvidence: false,
    },
  };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function readFileAsDataUrl(
  file: File,
  maxDimension = 1400
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read uploaded file"));
    reader.onload = async () => {
      const rawUrl = String(reader.result || "");
      try {
        const img = await loadImage(rawUrl);
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width || 1, img.height || 1)
        );
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png"));
      } catch {
        resolve(rawUrl);
      }
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Removes light/paper background from a signature photo and trims empty margins,
 * returning a crisp transparent PNG data URL.
 */
export async function removeSignatureBackground(
  dataUrl: string,
  threshold = 195,
  darkenInk = true,
  tintBlue = false,
  rotationDeg = 0
): Promise<string> {
  if (!dataUrl) return "";
  const img = await loadImage(dataUrl);
  const w = img.width;
  const h = img.height;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const pixels = imgData.data;

  const feather = 28;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const a = pixels[idx + 3];

      if (a < 10) {
        pixels[idx + 3] = 0;
        continue;
      }

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const saturation = maxC - minC;

      // Colored ink (e.g. blue ballpoint) has higher saturation; keep it slightly more easily
      const effectiveLum = lum - saturation * 0.28;

      if (effectiveLum >= threshold) {
        pixels[idx + 3] = 0;
      } else {
        let nextAlpha = a;
        if (effectiveLum > threshold - feather) {
          const ratio = (threshold - effectiveLum) / feather;
          nextAlpha = Math.round(a * Math.max(0, Math.min(1, ratio)));
        }

        pixels[idx + 3] = nextAlpha;
        if (tintBlue && nextAlpha > 20) {
          // Natural blue ballpoint pen ink (#1B3B8B) weighted by stroke darkness
          const darkness = 1 - Math.min(1, effectiveLum / 220);
          pixels[idx] = Math.round(24 + (1 - darkness) * 20);
          pixels[idx + 1] = Math.round(52 + (1 - darkness) * 30);
          pixels[idx + 2] = Math.round(138 + (1 - darkness) * 28);
        } else if (darkenInk && nextAlpha > 20) {
          // Crisp dark ink while preserving blue/black tone
          const factor = 0.45;
          pixels[idx] = Math.round(r * factor);
          pixels[idx + 1] = Math.round(g * factor);
          pixels[idx + 2] = Math.round(b * (saturation > 20 && b > r ? 0.65 : factor));
        }

        if (nextAlpha > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return canvas.toDataURL("image/png");
  }

  const pad = 8;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement("canvas");
  trimmed.width = cropW;
  trimmed.height = cropH;
  const tCtx = trimmed.getContext("2d");
  if (!tCtx) return canvas.toDataURL("image/png");

  tCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  const normalizedAngle = ((rotationDeg % 360) + 360) % 360;
  if (normalizedAngle === 0) {
    return trimmed.toDataURL("image/png");
  }

  // Rotate around center and re-trim empty transparent margin
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const rotW = Math.max(1, Math.ceil(cropW * cos + cropH * sin));
  const rotH = Math.max(1, Math.ceil(cropW * sin + cropH * cos));

  const rotCanvas = document.createElement("canvas");
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;
  const rCtx = rotCanvas.getContext("2d");
  if (!rCtx) return trimmed.toDataURL("image/png");

  rCtx.translate(rotW / 2, rotH / 2);
  rCtx.rotate(rad);
  rCtx.drawImage(trimmed, -cropW / 2, -cropH / 2);

  const rotData = rCtx.getImageData(0, 0, rotW, rotH).data;
  let rMinX = rotW;
  let rMinY = rotH;
  let rMaxX = -1;
  let rMaxY = -1;
  for (let y = 0; y < rotH; y++) {
    for (let x = 0; x < rotW; x++) {
      if (rotData[(y * rotW + x) * 4 + 3] > 20) {
        if (x < rMinX) rMinX = x;
        if (x > rMaxX) rMaxX = x;
        if (y < rMinY) rMinY = y;
        if (y > rMaxY) rMaxY = y;
      }
    }
  }

  if (rMaxX <= rMinX || rMaxY <= rMinY) {
    return rotCanvas.toDataURL("image/png");
  }

  const rPad = 6;
  const rx = Math.max(0, rMinX - rPad);
  const ry = Math.max(0, rMinY - rPad);
  const rw = Math.min(rotW - rx, rMaxX - rMinX + 1 + rPad * 2);
  const rh = Math.min(rotH - ry, rMaxY - rMinY + 1 + rPad * 2);

  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = rw;
  finalCanvas.height = rh;
  const fCtx = finalCanvas.getContext("2d");
  if (!fCtx) return rotCanvas.toDataURL("image/png");
  fCtx.drawImage(rotCanvas, rx, ry, rw, rh, 0, 0, rw, rh);
  return finalCanvas.toDataURL("image/png");
}

/**
 * Estimates the counter-rotation angle (degrees) needed to make a slanted signature horizontal.
 */
export async function computeAutoStraightenAngle(
  cleanDataUrl: string
): Promise<number> {
  if (!cleanDataUrl) return 0;
  try {
    const img = await loadImage(cleanDataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;

    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;

    let sumW = 0;
    let sumX = 0;
    let sumY = 0;
    const pts: Array<{ x: number; y: number; w: number }> = [];

    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const a = data[(y * img.width + x) * 4 + 3];
        if (a > 24) {
          const wt = a / 255;
          sumW += wt;
          sumX += x * wt;
          sumY += y * wt;
          pts.push({ x, y, w: wt });
        }
      }
    }

    if (sumW < 10) return 0;
    const meanX = sumX / sumW;
    const meanY = sumY / sumW;

    let varX = 0;
    let varY = 0;
    let covXY = 0;
    for (const p of pts) {
      const dx = p.x - meanX;
      const dy = p.y - meanY;
      varX += p.w * dx * dx;
      varY += p.w * dy * dy;
      covXY += p.w * dx * dy;
    }

    const angleRad = 0.5 * Math.atan2(2 * covXY, varX - varY);
    const deg = Math.round((-angleRad * 180) / Math.PI);
    return Math.max(-90, Math.min(90, deg));
  } catch {
    return 0;
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportSimSwapJpeg(
  element: HTMLElement,
  filenameBase: string
): Promise<void> {
  const dataUrl = await toJpeg(element, {
    quality: 0.96,
    pixelRatio: 2.5,
    backgroundColor: "#ffffff",
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerBlobDownload(blob, `${filenameBase}.jpg`);
}

export async function exportSimSwapPdf(
  element: HTMLElement,
  filenameBase: string
): Promise<void> {
  const pngDataUrl = await toPng(element, {
    pixelRatio: 2.5,
    backgroundColor: "#ffffff",
  });
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  pdf.addImage(pngDataUrl, "PNG", 0, 0, pageWidth, pageHeight);
  pdf.save(`${filenameBase}.pdf`);
}

export async function dataUrlToUint8ArrayAndSize(
  dataUrl: string,
  maxWidthPx: number,
  maxHeightPx: number
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  if (!dataUrl) return null;
  try {
    const img = await loadImage(dataUrl);
    const scale = Math.min(
      maxWidthPx / Math.max(1, img.width),
      maxHeightPx / Math.max(1, img.height),
      1
    );
    const width = Math.max(12, Math.round(img.width * scale));
    const height = Math.max(12, Math.round(img.height * scale));
    const res = await fetch(dataUrl);
    const buf = await res.arrayBuffer();
    return { bytes: new Uint8Array(buf), width, height };
  } catch {
    return null;
  }
}

export async function compositePhotoWithCrossSign(
  photoUrl: string,
  signatureUrl: string,
  includeCrossSign: boolean,
  crossSignScale = 1,
  crossSignOffsetX = 0,
  crossSignOffsetY = 0
): Promise<string> {
  if (!photoUrl) return "";
  if (!signatureUrl || !includeCrossSign) return photoUrl;

  try {
    const photo = await loadImage(photoUrl);
    const sig = await loadImage(signatureUrl);
    const w = 320;
    const h = 370;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return photoUrl;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Cover-crop photo into top area leaving tiny bottom strip for cross-sign overhang
    const targetH = h - 26;
    const scale = Math.max(w / photo.width, targetH / photo.height);
    const drawW = photo.width * scale;
    const drawH = photo.height * scale;
    const dx = (w - drawW) / 2;
    const dy = (targetH - drawH) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, targetH);
    ctx.clip();
    ctx.drawImage(photo, dx, dy, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = "#888888";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, targetH - 2);

    // Overlay signature with user's scale and X/Y nudge
    const sigBaseW = (w - 30) * crossSignScale;
    const sigBaseH = 92 * crossSignScale;
    const sigScale = Math.min(sigBaseW / sig.width, sigBaseH / sig.height);
    const sw = sig.width * sigScale;
    const sh = sig.height * sigScale;
    const sx = 12 + crossSignOffsetX * 2;
    const sy = h - sh - 4 + crossSignOffsetY * 2;
    ctx.drawImage(sig, sx, sy, sw, sh);

    return canvas.toDataURL("image/png");
  } catch {
    return photoUrl;
  }
}

function makeDocxTable(
  headerLeft: string,
  headerRight: string,
  rows: Array<{ label: string; value?: string; image?: { bytes: Uint8Array; width: number; height: number } | null }>,
  leftColPct = 36
): Table {
  const redFill = "C4161C";
  const borderSpec = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: "666666",
  };
  const cellBorders = {
    top: borderSpec,
    bottom: borderSpec,
    left: borderSpec,
    right: borderSpec,
  };

  const tableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: leftColPct, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: redFill, color: "auto" },
          borders: cellBorders,
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: headerLeft,
                  bold: true,
                  color: "FFFFFF",
                  size: 20,
                  font: "Arial",
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 100 - leftColPct, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: redFill, color: "auto" },
          borders: cellBorders,
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: headerRight,
                  bold: true,
                  color: "FFFFFF",
                  size: 20,
                  font: "Arial",
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    ...rows.map(
      (r) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: leftColPct, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 75, bottom: 75, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: r.label,
                      bold: true,
                      color: "1A1A1A",
                      size: 19,
                      font: "Arial",
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 100 - leftColPct, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 75, bottom: 75, left: 120, right: 120 },
              children: [
                r.image
                  ? new Paragraph({
                      children: [
                        new ImageRun({
                          data: r.image.bytes,
                          type: "png",
                          transformation: {
                            width: r.image.width,
                            height: r.image.height,
                          },
                        }),
                      ],
                    })
                  : new Paragraph({
                      children: [
                        new TextRun({
                          text: r.value || "",
                          color: "222222",
                          size: 19,
                          font: "Arial",
                        }),
                      ],
                    }),
              ],
            }),
          ],
        })
    ),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

export async function exportSimSwapDocx(
  data: SimSwapFormData,
  filenameBase: string
): Promise<void> {
  const op = data.operatorName.trim() || "Airtel";
  const compositedPhotoUrl = await compositePhotoWithCrossSign(
    data.photoDataUrl,
    data.customerSignatureCleanUrl,
    data.crossSignOnPhoto,
    data.crossSignScale,
    data.crossSignOffsetX,
    data.crossSignOffsetY
  );

  const [photoImg, custSigImg, authSigImg] = await Promise.all([
    dataUrlToUint8ArrayAndSize(compositedPhotoUrl, 130, 155),
    dataUrlToUint8ArrayAndSize(
      data.customerSignatureCleanUrl,
      Math.round(160 * data.customerSigScale),
      Math.round(42 * data.customerSigScale)
    ),
    dataUrlToUint8ArrayAndSize(
      data.authorisedSignatureCleanUrl,
      Math.round(160 * data.authorisedSigScale),
      Math.round(42 * data.authorisedSigScale)
    ),
  ]);

  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const invisibleBorders = {
    top: noBorder,
    bottom: noBorder,
    left: noBorder,
    right: noBorder,
  };

  const section1Table = makeDocxTable(
    "Particulars",
    "Details",
    [
      { label: "Customer Name", value: data.customerName },
      { label: `${op} Mobile Number`, value: data.mobileNumber },
      { label: "Circle", value: data.circle },
      { label: "Customer Address", value: data.customerAddress },
    ],
    34
  );

  const section2Table = makeDocxTable(
    "Particulars",
    "Details",
    [
      { label: "Country", value: data.country },
      {
        label: "International Roaming Visit Date (Date customer reached visiting country)",
        value: data.roamingVisitDate,
      },
      { label: "Visa Valid Till", value: data.visaValidTill },
      { label: "Passport Number", value: data.passportNumber },
      { label: "Passport Expiry Date", value: data.passportExpiryDate },
      { label: "Expected Return Date (if known)", value: data.expectedReturnDate },
    ],
    36
  );

  const section3Rows = [
    { label: "Authorised Person Name", value: data.authorisedPersonName },
    {
      label: "Authorised Person Relationship with Customer",
      value: data.authorisedPersonRelation,
    },
    {
      label: "Authorised Person Mobile Number",
      value: data.authorisedPersonMobile,
    },
    {
      label: "Authorised Person Supporting Document Type",
      value: data.authorisedPersonDocType,
    },
    {
      label: "Authorised Person Supporting Document ID",
      value: data.authorisedPersonDocId,
    },
    ...data.customFields
      .filter((f) => f.label.trim() || f.value.trim())
      .map((f) => ({ label: f.label.trim() || "Additional Detail", value: f.value })),
  ];

  const section3Table = makeDocxTable("Particulars", "Details", section3Rows, 44);

  const section5Table = makeDocxTable(
    "Sign-off",
    "Details",
    [
      { label: "Customer Name", value: data.customerName },
      { label: "Customer Signature", image: custSigImg },
      { label: "Authorised Person Signature", image: authSigImg },
      { label: "Date of Declaration", value: data.dateOfDeclaration },
    ],
    44
  );

  const checklistItems = [
    { label: "Passport copy", checked: data.checklist.passportCopy },
    { label: "Visa copy", checked: data.checklist.visaCopy },
    {
      label: "Authorised person's ID (if applicable)",
      checked: data.checklist.authorisedPersonId,
    },
    {
      label: "Authorisation / relationship proof (if applicable)",
      checked: data.checklist.relationshipProof,
    },
    { label: "Geo-tagged live photo", checked: data.checklist.geoTaggedPhoto },
    {
      label: "Customer consent evidence (WhatsApp call and email confirmation)",
      checked: data.checklist.consentEvidence,
    },
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 580, right: 600, bottom: 580, left: 600 },
          },
        },
        children: [
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: data.formTitle,
                bold: true,
                size: 30,
                color: "1A1A1A",
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: data.formSubtitle,
                bold: true,
                size: 18,
                color: "555555",
                font: "Arial",
              }),
            ],
          }),
          // Top split: Section 1 left + Photo box right
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: invisibleBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 76, type: WidthType.PERCENTAGE },
                    borders: invisibleBorders,
                    margins: { right: 180 },
                    children: [
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [
                          new TextRun({
                            text: "1. CUSTOMER DETAILS",
                            bold: true,
                            size: 21,
                            color: "C4161C",
                            font: "Arial",
                          }),
                        ],
                      }),
                      section1Table,
                    ],
                  }),
                  new TableCell({
                    width: { size: 24, type: WidthType.PERCENTAGE },
                    borders: photoImg
                      ? invisibleBorders
                      : {
                          top: { style: BorderStyle.SINGLE, size: 6, color: "888888" },
                          bottom: { style: BorderStyle.SINGLE, size: 6, color: "888888" },
                          left: { style: BorderStyle.SINGLE, size: 6, color: "888888" },
                          right: { style: BorderStyle.SINGLE, size: 6, color: "888888" },
                        },
                    verticalAlign: VerticalAlign.CENTER,
                    children: photoImg
                      ? [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [
                              new ImageRun({
                                data: photoImg.bytes,
                                type: "png",
                                transformation: {
                                  width: photoImg.width,
                                  height: photoImg.height,
                                },
                              }),
                            ],
                          }),
                        ]
                      : [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 240, after: 80 },
                            children: [
                              new TextRun({
                                text: "PASTE / CAPTURE\nCUSTOMER PHOTO HERE",
                                bold: true,
                                size: 17,
                                color: "333333",
                                font: "Arial",
                              }),
                            ],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 240 },
                            children: [
                              new TextRun({
                                text: "Geo-tagged image with cross sign",
                                italics: true,
                                size: 16,
                                color: "666666",
                                font: "Arial",
                              }),
                            ],
                          }),
                        ],
                  }),
                ],
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 200, after: 90 },
            children: [
              new TextRun({
                text: "2. INTERNATIONAL TRAVEL DETAILS",
                bold: true,
                size: 21,
                color: "C4161C",
                font: "Arial",
              }),
            ],
          }),
          section2Table,
          new Paragraph({
            spacing: { before: 200, after: 90 },
            children: [
              new TextRun({
                text: "3. AUTHORISED PERSON DETAILS",
                bold: true,
                size: 21,
                color: "C4161C",
                font: "Arial",
              }),
            ],
          }),
          section3Table,
          new Paragraph({
            spacing: { before: 220, after: 80 },
            children: [
              new TextRun({
                text: "5. CUSTOMER DECLARATION & AUTHORISATION",
                bold: true,
                size: 21,
                color: "C4161C",
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: `I, the customer named in this form, request a SIM swap for my ${op} mobile number while on International Roaming, and I hereby declare that: (a) the information and documents submitted through this form are true, complete and valid to the best of my knowledge; (b) the passport and visa details provided relate to me as the customer travelling to the visiting country stated in Section 2; and (c) where an authorised person is named in Section 3, that person is authorised to submit this request and the documents on my behalf, and the supporting identity and authorisation documents provided for them are genuine. I consent to verification of the information and documents for processing this International Roaming SIM swap request, subject to applicable law and ${op} policy.`,
                size: 18,
                color: "222222",
                font: "Arial",
              }),
            ],
          }),
          section5Table,
          new Paragraph({
            spacing: { before: 220, after: 80 },
            children: [
              new TextRun({
                text: "7. DOCUMENT CHECKLIST",
                bold: true,
                size: 21,
                color: "C4161C",
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            children: checklistItems.flatMap((item, idx) => [
              new TextRun({
                text: `${item.checked ? "☑" : "☐"} ${item.label}${idx < checklistItems.length - 1 ? "   " : ""}`,
                size: 18,
                color: "222222",
                font: "Arial",
              }),
            ]),
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, `${filenameBase}.docx`);
}
