import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import {
  compositePhotoWithCrossSign,
  dataUrlToUint8ArrayAndSize,
  DynamicCustomField,
  formatTodayDDMMYYYY,
  triggerBlobDownload,
} from "./sim-swap-doc";

export type JioSimType = "Physical SIM" | "eSIM";
export type JioReplacementReason =
  | "Physical SIM Lost"
  | "Physical SIM Damaged"
  | "eSIM";
export type JioTimeSlot =
  | "10 AM to 01 PM IST"
  | "01 PM to 04 PM IST"
  | "04 PM to 07 PM IST";

export interface JioCrfFormData {
  // Change Request Details
  changeTypeSimReplacement: boolean;
  simType: JioSimType;
  reason: JioReplacementReason;
  // Customer Information
  mobileNumber: string;
  customerName: string;
  dateOfBirth: string;
  damagedSimNumber: string;
  // Proof of Identity (POI)
  aadhaarNumber: string;
  passportNumber: string;
  placeOfIssue: string;
  dateOfIssue: string;
  visaDetails: string;
  // Authorized Person Details
  authPersonName: string;
  authPersonPoiType: string;
  authPersonMobile: string;
  authPersonPoiNumber: string;
  authPersonCityState: string;
  authPersonPinCode: string;
  // Video Call Authentication
  callingDate: string;
  timeSlot: JioTimeSlot;
  whatsappBotimMobile: string;
  // Declaration
  declarationRelationLabel: "son of" | "daughter of";
  declarationGuardianName: string;
  declarationDate: string;
  // Dynamic extra fields
  customFields: DynamicCustomField[];
  // Media & Styling
  photoDataUrl: string;
  customerSignatureRawUrl: string;
  customerSignatureCleanUrl: string;
  customerSigThreshold: number;
  customerSigRotation: number;
  customerSigScale: number;
  customerSigOffsetX: number;
  customerSigOffsetY: number;
  crossSignOnPhoto: boolean;
  crossSignScale: number;
  crossSignOffsetX: number;
  crossSignOffsetY: number;
  tintSignatureBlue: boolean;
  naturalPaperEffect: boolean;
}

export function createEmptyJioCrfForm(): JioCrfFormData {
  const todaySlash = formatTodayDDMMYYYY().replace(/-/g, "/");
  return {
    changeTypeSimReplacement: true,
    simType: "Physical SIM",
    reason: "Physical SIM Lost",
    mobileNumber: "",
    customerName: "",
    dateOfBirth: "",
    damagedSimNumber: "",
    aadhaarNumber: "",
    passportNumber: "",
    placeOfIssue: "",
    dateOfIssue: "",
    visaDetails: "",
    authPersonName: "",
    authPersonPoiType: "AADHAAR",
    authPersonMobile: "",
    authPersonPoiNumber: "",
    authPersonCityState: "",
    authPersonPinCode: "",
    callingDate: todaySlash,
    timeSlot: "10 AM to 01 PM IST",
    whatsappBotimMobile: "",
    declarationRelationLabel: "son of",
    declarationGuardianName: "",
    declarationDate: todaySlash,
    customFields: [],
    photoDataUrl: "",
    customerSignatureRawUrl: "",
    customerSignatureCleanUrl: "",
    customerSigThreshold: 195,
    customerSigRotation: 0,
    customerSigScale: 1,
    customerSigOffsetX: 0,
    customerSigOffsetY: 0,
    crossSignOnPhoto: false,
    crossSignScale: 1,
    crossSignOffsetX: 0,
    crossSignOffsetY: 0,
    tintSignatureBlue: true,
    naturalPaperEffect: true,
  };
}

export const JIO_CRF_SAMPLE_DATA: Partial<JioCrfFormData> = {
  changeTypeSimReplacement: true,
  simType: "Physical SIM",
  reason: "Physical SIM Lost",
  mobileNumber: "9390396307",
  customerName: "VARDHANAPU RAJASEKHAR",
  dateOfBirth: "14/06/1985",
  damagedSimNumber: "",
  aadhaarNumber: "3272  0131  3401",
  passportNumber: "V6083880",
  placeOfIssue: "KUWAIT",
  dateOfIssue: "10/02/2021",
  visaDetails: "285061405361 & 01/02/2027",
  authPersonName: "VARDHANAPU SUBBARAO",
  authPersonPoiType: "AADHAAR",
  authPersonMobile: "9866015047",
  authPersonPoiNumber: "2331 8408 7444",
  authPersonCityState: "JALLIKAKINADA, WEST-GODAVARI, ANDHRA PRADESH",
  authPersonPinCode: "534186",
  callingDate: "03/12/2026",
  timeSlot: "10 AM to 01 PM IST",
  whatsappBotimMobile: "+965 554 94061",
  declarationRelationLabel: "son of",
  declarationGuardianName: "VARDHANAPU SUBBARAO",
  declarationDate: "01/12/2026",
};

export async function exportJioCrfDocx(
  data: JioCrfFormData,
  filenameBase: string
): Promise<void> {
  const borderSpec = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: "444444",
  };
  const cellBorders = {
    top: borderSpec,
    bottom: borderSpec,
    left: borderSpec,
    right: borderSpec,
  };
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const invisibleBorders = {
    top: noBorder,
    bottom: noBorder,
    left: noBorder,
    right: noBorder,
  };

  const compositedPhotoUrl = await compositePhotoWithCrossSign(
    data.photoDataUrl,
    data.customerSignatureCleanUrl,
    data.crossSignOnPhoto,
    data.crossSignScale,
    data.crossSignOffsetX,
    data.crossSignOffsetY
  );

  const [photoImg, sigImg] = await Promise.all([
    dataUrlToUint8ArrayAndSize(compositedPhotoUrl, 120, 145),
    dataUrlToUint8ArrayAndSize(
      data.customerSignatureCleanUrl,
      Math.round(170 * (data.customerSigScale || 1)),
      Math.round(42 * (data.customerSigScale || 1))
    ),
  ]);

  const blueInk = "1B3B8B";

  const poiRows = [
    ["Aadhaar Number", data.aadhaarNumber],
    ["Passport Number", data.passportNumber],
    ["Place of Issue", data.placeOfIssue],
    ["Date of Issue", data.dateOfIssue],
    ["VISA Details (Number & Valid upto)", data.visaDetails],
    ...data.customFields
      .filter((f) => f.label.trim() || f.value.trim())
      .map((f) => [f.label.trim() || "Additional Detail", f.value]),
  ];

  const poiTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: poiRows.map(
      ([label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 34, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              margins: { top: 60, bottom: 60, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: label, size: 18, font: "Arial" }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 66, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              margins: { top: 60, bottom: 60, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: val || "",
                      size: 20,
                      color: blueInk,
                      font: "Arial",
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const authTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 18, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Name", size: 18, font: "Arial" })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 32, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonName,
                    size: 19,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Proof of Identity Type",
                    size: 18,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonPoiType,
                    size: 19,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Mobile Number", size: 18, font: "Arial" }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonMobile.split("").join("  "),
                    size: 19,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Proof of Identity Number",
                    size: 18,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonPoiNumber,
                    size: 19,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Current City & State",
                    size: 18,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonCityState,
                    size: 18,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Current Area PIN Code",
                    size: 18,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: cellBorders,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.authPersonPinCode.split("").join("  "),
                    size: 19,
                    color: blueInk,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const guardianDisplay =
    data.declarationGuardianName.trim() || data.authPersonName;

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 520, right: 560, bottom: 520, left: 560 },
          },
        },
        children: [
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: "Change Request Form",
                bold: true,
                size: 30,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: "Registered Office: Reliance Jio Infocomm Ltd, 101, Saffron, Nr. Centre Point, Panchwati 5 Rasta, Ambawadi, Ahmedabad-380006, Gujarat, India | CIN: U72900GJ2007PLC105869",
                size: 15,
                color: "444444",
                font: "Arial",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: invisibleBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 76, type: WidthType.PERCENTAGE },
                    borders: invisibleBorders,
                    margins: { right: 160 },
                    children: [
                      new Paragraph({
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: "Change Request Details",
                            bold: true,
                            underline: {},
                            size: 19,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 50 },
                        children: [
                          new TextRun({
                            text: `Change Type: ${data.changeTypeSimReplacement ? "☑" : "☐"} SIM Replacement   SIM Type: ${data.simType === "Physical SIM" ? "☑" : "☐"} Physical SIM   ${data.simType === "eSIM" ? "☑" : "☐"} eSIM`,
                            size: 18,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [
                          new TextRun({
                            text: `Reason for SIM Replacement: ${data.reason === "Physical SIM Lost" ? "☑" : "☐"} Physical SIM Lost   ${data.reason === "Physical SIM Damaged" ? "☑" : "☐"} Physical SIM Damaged   ${data.reason === "eSIM" ? "☑" : "☐"} eSIM`,
                            size: 18,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: "Customer Information",
                            bold: true,
                            underline: {},
                            size: 19,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 50 },
                        children: [
                          new TextRun({
                            text: "Mobile Number: ",
                            size: 18,
                            font: "Arial",
                          }),
                          new TextRun({
                            text: data.mobileNumber.split("").join("  "),
                            bold: true,
                            color: blueInk,
                            size: 20,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 50 },
                        children: [
                          new TextRun({
                            text: "Customer Name: ",
                            size: 18,
                            font: "Arial",
                          }),
                          new TextRun({
                            text: data.customerName,
                            color: blueInk,
                            size: 20,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 50 },
                        children: [
                          new TextRun({
                            text: "Date of Birth: ",
                            size: 18,
                            font: "Arial",
                          }),
                          new TextRun({
                            text: data.dateOfBirth,
                            color: blueInk,
                            size: 20,
                            font: "Arial",
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [
                          new TextRun({
                            text: `SIM Number (in case SIM damaged): ${data.damagedSimNumber}`,
                            size: 18,
                            font: "Arial",
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 24, type: WidthType.PERCENTAGE },
                    borders: cellBorders,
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
                            children: [
                              new TextRun({
                                text: "Customer Photo",
                                size: 17,
                                color: "666666",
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
            spacing: { before: 120, after: 60 },
            children: [
              new TextRun({
                text: "Proof of Identity (POI)",
                bold: true,
                underline: {},
                size: 19,
                font: "Arial",
              }),
            ],
          }),
          poiTable,
          new Paragraph({
            spacing: { before: 140, after: 40 },
            children: [
              new TextRun({
                text: "Enter Authorized Person Details:",
                bold: true,
                size: 19,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "Please ensure the authorized person brings a self-attested copy of their Proof of Identity (POI) for SIM collection. The original will be validated during SIM issuance",
                italics: true,
                size: 16,
                font: "Arial",
              }),
            ],
          }),
          authTable,
          new Paragraph({
            spacing: { before: 60, after: 120 },
            children: [
              new TextRun({
                text: "(Aadhaar is not valid Proof of Identity for North-East, Assam & Jammu Kashmir)",
                italics: true,
                size: 16,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: "Video Call Authentication Detail (WhatsApp / Botim):",
                bold: true,
                size: 18,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: "(Video Call Authentication Timeline: Monday to Saturday in between 10:00 AM to 07:00 PM IST on Working days)",
                italics: true,
                size: 16,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: `Calling Date: `,
                size: 18,
                font: "Arial",
              }),
              new TextRun({
                text: `${data.callingDate}   `,
                color: blueInk,
                size: 19,
                font: "Arial",
              }),
              new TextRun({
                text: `Time Slot: ${data.timeSlot === "10 AM to 01 PM IST" ? "☑" : "☐"} 10 AM to 01 PM IST   ${data.timeSlot === "01 PM to 04 PM IST" ? "☑" : "☐"} 01 PM to 04 PM IST   ${data.timeSlot === "04 PM to 07 PM IST" ? "☑" : "☐"} 04 PM to 07 PM IST`,
                size: 17,
                font: "Arial",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 28, type: WidthType.PERCENTAGE },
                    borders: cellBorders,
                    margins: { top: 60, bottom: 60, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "WhatsApp / Botim Mobile Number with ISD code",
                            size: 17,
                            font: "Arial",
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 72, type: WidthType.PERCENTAGE },
                    borders: cellBorders,
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 60, bottom: 60, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: data.whatsappBotimMobile,
                            size: 20,
                            color: blueInk,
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
            spacing: { before: 140, after: 40 },
            children: [
              new TextRun({
                text: "Customer Declaration",
                bold: true,
                underline: {},
                size: 17,
                font: "Arial",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({ text: "I ", size: 16, font: "Arial" }),
              new TextRun({
                text: data.customerName || "____________________",
                color: blueInk,
                size: 17,
                font: "Arial",
              }),
              new TextRun({
                text: ` ${data.declarationRelationLabel} `,
                size: 16,
                font: "Arial",
              }),
              new TextRun({
                text: guardianDisplay || "____________________",
                color: blueInk,
                size: 17,
                font: "Arial",
              }),
              new TextRun({
                text: " hereby confirm that I have been using the above mentioned mobile number.. I am also providing my POI/POA to Reliance Jio Infocomm Ltd. and authorise Reliance Jio Infocomm Ltd. to take legal action in case the issued SIM is involved in any fraudulent activity.\nI hereby confirm my agreement for the physical SIM card for the mobile number to be handed over to the person authorized by me. I fully understand the consequences of any misuse of the services, whether by me or any other person, including the person authorized by me to collect the SIM. I take full ownership and will not hold RJIL liable for any loss, misconduct, or misuse of services.\nI understand that RJIL Services are non-transferable. Any misuse of RJIL service by me or any other person is illegal and liable for criminal action including disconnection of the services.\nI further declare and understand that all the information provided by me is true and correct in all aspects.",
                size: 16,
                font: "Arial",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: invisibleBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 68, type: WidthType.PERCENTAGE },
                    borders: invisibleBorders,
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Customer Signature: ",
                            size: 18,
                            font: "Arial",
                          }),
                          ...(sigImg
                            ? [
                                new ImageRun({
                                  data: sigImg.bytes,
                                  type: "png",
                                  transformation: {
                                    width: sigImg.width,
                                    height: sigImg.height,
                                  },
                                }),
                              ]
                            : [
                                new TextRun({
                                  text: "____________________________",
                                  size: 18,
                                }),
                              ]),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 32, type: WidthType.PERCENTAGE },
                    borders: invisibleBorders,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                          new TextRun({
                            text: "Date: ",
                            size: 18,
                            font: "Arial",
                          }),
                          new TextRun({
                            text: data.declarationDate,
                            color: blueInk,
                            size: 19,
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
            spacing: { before: 100 },
            children: [
              new TextRun({
                text: "(It is mandatory to fill out all the fields mentioned in the CRF to process your SIM request)",
                bold: true,
                size: 19,
                font: "Arial",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, `${filenameBase}.docx`);
}
