"use client";

import React from "react";
import { JioCrfFormData } from "@/lib/jio-crf-doc";

interface JioFormDocumentPreviewProps {
  data: JioCrfFormData;
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

const HAND_FONT =
  "'Architects Daughter', 'Bradley Hand', 'Chalkboard SE', 'Segoe Print', cursive";
const BLUE_INK = "#1E3C8C";
const PRINT_INK = "#1B1C1E";
const LINE_BORDER = "1px solid #303236";

function splitDateParts(dateStr: string): [string, string, string] {
  const cleaned = (dateStr || "").trim();
  if (!cleaned) return ["", "", ""];
  const parts = cleaned.split(/[\/\-.\s]+/).filter(Boolean);
  return [parts[0] || "", parts[1] || "", parts[2] || ""];
}

function HandwrittenCheckbox({
  checked,
  label,
  smallNote,
}: {
  checked: boolean;
  label: string;
  smallNote?: string;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        marginRight: "14px",
        fontSize: "10.5px",
        color: PRINT_INK,
      }}
    >
      <span
        style={{
          position: "relative",
          display: "inline-block",
          width: "12px",
          height: "12px",
          border: "1.1px solid #2A2C30",
          backgroundColor: "transparent",
          flexShrink: 0,
        }}
      >
        {checked && (
          <svg
            viewBox="0 0 18 16"
            style={{
              position: "absolute",
              left: "-1px",
              top: "-4px",
              width: "17px",
              height: "16px",
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            <path
              d="M2.2 8.2 L6.3 12.8 L15.5 2.0"
              fill="none"
              stroke={BLUE_INK}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span>
        {label}
        {smallNote ? (
          <span style={{ fontSize: "8.5px", fontStyle: "italic" }}>
            {" "}
            {smallNote}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function DigitRow({
  value,
  count,
  boxWidth = 24,
  boxHeight = 20,
  openTop = false,
}: {
  value: string;
  count: number;
  boxWidth?: number;
  boxHeight?: number;
  openTop?: boolean;
}) {
  const digits = (value || "").replace(/\s+/g, "").slice(0, count).split("");
  return (
    <div style={{ display: "inline-flex", alignItems: "stretch" }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            width: `${boxWidth}px`,
            height: `${boxHeight}px`,
            borderLeft: "1px solid #3A3C40",
            borderRight: idx === count - 1 ? "1px solid #3A3C40" : "none",
            borderBottom: "1px solid #3A3C40",
            borderTop: openTop ? "none" : "1px solid #3A3C40",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: HAND_FONT,
            fontSize: "14px",
            color: BLUE_INK,
            lineHeight: 1,
            letterSpacing: 0,
          }}
        >
          {digits[idx] || ""}
        </div>
      ))}
    </div>
  );
}

function SlashDate({ value }: { value: string }) {
  const [dd, mm, yyyy] = splitDateParts(value);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: "3px",
      }}
    >
      <span
        style={{
          display: "inline-block",
          minWidth: "28px",
          borderBottom: "1px solid #35373B",
          textAlign: "center",
          fontFamily: HAND_FONT,
          fontSize: "13px",
          color: BLUE_INK,
          lineHeight: 1.15,
        }}
      >
        {dd}
      </span>
      <span style={{ fontSize: "12px", color: PRINT_INK }}>/</span>
      <span
        style={{
          display: "inline-block",
          minWidth: "28px",
          borderBottom: "1px solid #35373B",
          textAlign: "center",
          fontFamily: HAND_FONT,
          fontSize: "13px",
          color: BLUE_INK,
          lineHeight: 1.15,
        }}
      >
        {mm}
      </span>
      <span style={{ fontSize: "12px", color: PRINT_INK }}>/</span>
      <span
        style={{
          display: "inline-block",
          minWidth: "46px",
          borderBottom: "1px solid #35373B",
          textAlign: "center",
          fontFamily: HAND_FONT,
          fontSize: "13px",
          color: BLUE_INK,
          lineHeight: 1.15,
        }}
      >
        {yyyy}
      </span>
    </span>
  );
}

export default function JioFormDocumentPreview({
  data,
  previewRef,
}: JioFormDocumentPreviewProps) {
  const isPaper = data.naturalPaperEffect;
  const guardianName =
    data.declarationGuardianName.trim() || data.authPersonName;

  return (
    <div
      ref={previewRef}
      style={{
        position: "relative",
        width: "794px",
        minHeight: "1123px",
        padding: "28px 34px 26px 34px",
        backgroundColor: isPaper ? "#E7E3E0" : "#ffffff",
        backgroundImage: isPaper
          ? "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.45), transparent 62%), linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(214,209,207,0.32) 60%, rgba(190,185,184,0.42) 100%)"
          : "none",
        color: PRINT_INK,
        fontFamily: "Arial, Helvetica, sans-serif",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper Grain Overlay */}
      {isPaper && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0.045,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      )}

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: "8px",
          }}
        >
          <div style={{ maxWidth: "56%" }}>
            <h1
              style={{
                margin: "0 0 6px 0",
                fontSize: "20px",
                fontWeight: 700,
                color: PRINT_INK,
                lineHeight: 1.15,
                fontFamily: "Arial, Helvetica, sans-serif",
              }}
            >
              Change Request Form
            </h1>
            <div
              style={{
                fontSize: "9.5px",
                lineHeight: 1.38,
                color: "#2C2E32",
              }}
            >
              <div>Registered Office: Reliance Jio Infocomm Ltd,</div>
              <div>101, Saffron, Nr. Centre Point, Panchwati 5 Rasta,</div>
              <div>Ambawadi, Ahmedabad-380006, Gujarat, India</div>
              <div>CIN: U72900GJ2007PLC105869</div>
            </div>
          </div>

          {/* Jio Circular Logo */}
          <div
            style={{
              flex: 1,
              display: "flex",
              justifyContent: "flex-start",
              paddingLeft: "18px",
              paddingTop: "2px",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "9999px",
                backgroundColor: "#26282B",
                color: isPaper ? "#ECE8E6" : "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 800,
                letterSpacing: "-0.04em",
                fontFamily: "Arial, Helvetica, sans-serif",
              }}
            >
              Jio
            </div>
          </div>
        </div>

        {/* TOP SPLIT: REQUEST DETAILS + CUSTOMER INFO LEFT / PHOTO RIGHT */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "20px",
            marginTop: "8px",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Change Request Details */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textDecoration: "underline",
                marginBottom: "6px",
              }}
            >
              Change Request Details
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "4px",
                marginBottom: "6px",
              }}
            >
              <span
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  marginRight: "4px",
                }}
              >
                Change Type
              </span>
              <HandwrittenCheckbox
                checked={data.changeTypeSimReplacement}
                label="SIM Replacement"
              />
              <span
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  marginLeft: "6px",
                  marginRight: "4px",
                }}
              >
                SIM Type
              </span>
              <HandwrittenCheckbox
                checked={data.simType === "Physical SIM"}
                label="Physical SIM"
              />
              <HandwrittenCheckbox
                checked={data.simType === "eSIM"}
                label="eSIM"
                smallNote="(Handset EID & IMEI to be shared)"
              />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "4px",
                marginBottom: "10px",
              }}
            >
              <span style={{ fontSize: "10.5px", marginRight: "6px" }}>
                Reason for SIM Replacement
              </span>
              <HandwrittenCheckbox
                checked={data.reason === "Physical SIM Lost"}
                label="Physical SIM Lost"
              />
              <HandwrittenCheckbox
                checked={data.reason === "Physical SIM Damaged"}
                label="Physical SIM Damaged"
              />
              <HandwrittenCheckbox
                checked={data.reason === "eSIM"}
                label="eSIM"
              />
            </div>

            {/* Customer Information */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textDecoration: "underline",
                marginBottom: "7px",
              }}
            >
              Customer Information
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "12px",
                marginBottom: "8px",
              }}
            >
              <span style={{ fontSize: "10.5px", width: "105px", flexShrink: 0 }}>
                Mobile Number
              </span>
              <DigitRow
                value={data.mobileNumber}
                count={10}
                boxWidth={28}
                boxHeight={22}
                openTop={true}
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "8px",
                marginBottom: "7px",
              }}
            >
              <span style={{ fontSize: "10.5px", flexShrink: 0 }}>
                Customer Name
              </span>
              <div
                style={{
                  flex: 1,
                  borderBottom: "1px solid #35373B",
                  minHeight: "19px",
                  paddingLeft: "6px",
                  fontFamily: HAND_FONT,
                  fontSize: "14px",
                  color: BLUE_INK,
                  lineHeight: 1.1,
                }}
              >
                {data.customerName}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "8px",
                marginBottom: "7px",
              }}
            >
              <span style={{ fontSize: "10.5px", flexShrink: 0 }}>
                Date of Birth
              </span>
              <div
                style={{
                  flex: 1,
                  borderBottom: "1px solid #35373B",
                  minHeight: "19px",
                  paddingLeft: "18px",
                  paddingBottom: "1px",
                }}
              >
                <SlashDate value={data.dateOfBirth} />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "8px",
                marginBottom: "4px",
              }}
            >
              <span style={{ fontSize: "10.5px", flexShrink: 0 }}>
                SIM Number (in case SIM damaged):
              </span>
              <div
                style={{
                  flex: 1,
                  borderBottom: "1px solid #35373B",
                  minHeight: "17px",
                  paddingLeft: "6px",
                  fontFamily: HAND_FONT,
                  fontSize: "13px",
                  color: BLUE_INK,
                  lineHeight: 1.1,
                }}
              >
                {data.damagedSimNumber}
              </div>
            </div>
          </div>

          {/* Top-Right Framed Customer Photo */}
          <div
            style={{
              position: "relative",
              width: "146px",
              height: "174px",
              border: "1.4px solid #303236",
              padding: "4px",
              backgroundColor: isPaper ? "#ECEAE8" : "#ffffff",
              flexShrink: 0,
              boxSizing: "border-box",
              marginTop: "6px",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                border: "1px solid #77797D",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                backgroundColor: isPaper ? "#E3E0DE" : "#fafafa",
              }}
            >
              {data.photoDataUrl ? (
                <img
                  src={data.photoDataUrl}
                  alt="Customer"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontSize: "9.5px",
                    color: "#555",
                    textAlign: "center",
                    padding: "8px",
                    lineHeight: 1.35,
                  }}
                >
                  AFFIX
                  <br />
                  CUSTOMER
                  <br />
                  PHOTO
                </span>
              )}
            </div>

            {/* Optional Cross Signature on Photo */}
            {data.customerSignatureCleanUrl && data.crossSignOnPhoto && (
              <div
                style={{
                  position: "absolute",
                  left: `${-22 + (data.crossSignOffsetX || 0)}px`,
                  bottom: `${-12 - (data.crossSignOffsetY || 0)}px`,
                  width: `${Math.round(170 * (data.crossSignScale || 1))}px`,
                  height: `${Math.round(44 * (data.crossSignScale || 1))}px`,
                  pointerEvents: "none",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "flex-start",
                }}
              >
                <img
                  src={data.customerSignatureCleanUrl}
                  alt="Customer cross signature"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* PROOF OF IDENTITY (POI) */}
        <div style={{ marginTop: "14px" }}>
          <div
            style={{
              fontSize: "11px",
              fontWeight: 700,
              textDecoration: "underline",
              marginBottom: "6px",
            }}
          >
            Proof of Identity (POI)
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}
          >
            <tbody>
              {[
                { label: "Aadhaar Number", value: data.aadhaarNumber },
                { label: "Passport Number", value: data.passportNumber },
                { label: "Place of Issue", value: data.placeOfIssue },
                { label: "Date of Issue", value: data.dateOfIssue },
                {
                  label: "VISA Details (Number & Valid upto)",
                  value: data.visaDetails,
                },
                ...data.customFields
                  .filter((f) => f.label.trim() || f.value.trim())
                  .map((f) => ({
                    label: f.label.trim() || "Additional Detail",
                    value: f.value,
                  })),
              ].map((row, idx) => (
                <tr key={`${row.label}-${idx}`}>
                  <td
                    style={{
                      width: "30%",
                      border: LINE_BORDER,
                      padding: "3.5px 8px",
                      fontSize: "10.5px",
                      color: PRINT_INK,
                      verticalAlign: "middle",
                    }}
                  >
                    {row.label}
                  </td>
                  <td
                    style={{
                      width: "70%",
                      border: LINE_BORDER,
                      padding: "2px 10px",
                      height: "23px",
                      fontFamily: HAND_FONT,
                      fontSize: "13.5px",
                      color: BLUE_INK,
                      verticalAlign: "middle",
                    }}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ENTER AUTHORIZED PERSON DETAILS */}
        <div style={{ marginTop: "12px" }}>
          <div style={{ fontSize: "10.5px", fontWeight: 700 }}>
            Enter Authorized Person Details:
          </div>
          <div
            style={{
              fontSize: "8.8px",
              fontStyle: "italic",
              marginBottom: "4px",
              color: "#222428",
            }}
          >
            Please ensure the authorized person brings a self-attested copy of
            their Proof of Identity (POI) for SIM collection. The original will
            be validated during SIM issuance
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "17%",
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Name
                </td>
                <td
                  style={{
                    width: "34%",
                    border: LINE_BORDER,
                    padding: "3px 8px",
                    fontFamily: HAND_FONT,
                    fontSize: "13px",
                    color: BLUE_INK,
                  }}
                >
                  {data.authPersonName}
                </td>
                <td
                  style={{
                    width: "21%",
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Proof of Identity Type
                </td>
                <td
                  style={{
                    width: "28%",
                    border: LINE_BORDER,
                    padding: "3px 8px",
                    fontFamily: HAND_FONT,
                    fontSize: "13px",
                    color: BLUE_INK,
                  }}
                >
                  {data.authPersonPoiType}
                </td>
              </tr>

              <tr>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Mobile Number
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: 0,
                    verticalAlign: "middle",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(10, 1fr)",
                      height: "28px",
                    }}
                  >
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const d = (data.authPersonMobile || "")
                        .replace(/\s+/g, "")
                        .charAt(idx);
                      return (
                        <div
                          key={idx}
                          style={{
                            borderRight: idx < 9 ? "1px solid #3A3C40" : "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: HAND_FONT,
                            fontSize: "13.5px",
                            color: BLUE_INK,
                          }}
                        >
                          {d}
                        </div>
                      );
                    })}
                  </div>
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Proof of Identity Number
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "3px 8px",
                    fontFamily: HAND_FONT,
                    fontSize: "13px",
                    color: BLUE_INK,
                  }}
                >
                  {data.authPersonPoiNumber}
                </td>
              </tr>

              <tr>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Current City &amp; State
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "3px 7px",
                    fontFamily: HAND_FONT,
                    fontSize: "11px",
                    lineHeight: 1.2,
                    color: BLUE_INK,
                  }}
                >
                  {data.authPersonCityState}
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: "4px 7px",
                    fontSize: "10px",
                  }}
                >
                  Current Area PIN Code
                </td>
                <td
                  style={{
                    border: LINE_BORDER,
                    padding: 0,
                    verticalAlign: "middle",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(6, 1fr)",
                      height: "32px",
                    }}
                  >
                    {Array.from({ length: 6 }).map((_, idx) => {
                      const d = (data.authPersonPinCode || "")
                        .replace(/\s+/g, "")
                        .charAt(idx);
                      return (
                        <div
                          key={idx}
                          style={{
                            borderRight: idx < 5 ? "1px solid #3A3C40" : "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: HAND_FONT,
                            fontSize: "14px",
                            color: BLUE_INK,
                          }}
                        >
                          {d}
                        </div>
                      );
                    })}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div
            style={{
              fontSize: "8.8px",
              fontStyle: "italic",
              marginTop: "3px",
              color: "#222428",
            }}
          >
            (Aadhaar is not valid Proof of Identity for North-East, Assam &amp;
            Jammu Kashmir)
          </div>
        </div>

        {/* VIDEO CALL AUTHENTICATION DETAIL */}
        <div style={{ marginTop: "12px" }}>
          <div style={{ fontSize: "10.5px", fontWeight: 700 }}>
            Video Call Authentication Detail (WhatsApp / Botim):
          </div>
          <div
            style={{
              fontSize: "9px",
              fontStyle: "italic",
              marginTop: "1px",
              marginBottom: "8px",
            }}
          >
            (Video Call Authentication Timeline: Monday to Saturday in between
            10:00 AM to 07:00 PM IST on Working days)
          </div>

          <div style={{ fontSize: "10.5px", fontWeight: 700, marginBottom: "4px" }}>
            Calling Slots:
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "10px",
              marginBottom: "8px",
            }}
          >
            <span style={{ fontSize: "10px" }}>
              Calling Date: <SlashDate value={data.callingDate} />
            </span>

            <span style={{ fontSize: "10px" }}>Time Slot:</span>
            <HandwrittenCheckbox
              checked={data.timeSlot === "10 AM to 01 PM IST"}
              label="10 AM to 01 PM IST"
            />
            <HandwrittenCheckbox
              checked={data.timeSlot === "01 PM to 04 PM IST"}
              label="01 PM to 04 PM IST"
            />
            <HandwrittenCheckbox
              checked={data.timeSlot === "04 PM to 07 PM IST"}
              label="04 PM to 07 PM IST"
            />
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "21%",
                    border: LINE_BORDER,
                    padding: "5px 8px",
                    fontSize: "10px",
                    lineHeight: 1.25,
                  }}
                >
                  WhatsApp / Botim Mobile Number with ISD code
                </td>
                <td
                  style={{
                    width: "79%",
                    border: LINE_BORDER,
                    padding: "4px 14px",
                    fontFamily: HAND_FONT,
                    fontSize: "15px",
                    color: BLUE_INK,
                    verticalAlign: "middle",
                  }}
                >
                  {data.whatsappBotimMobile}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* CUSTOMER DECLARATION */}
        <div style={{ marginTop: "12px" }}>
          <div
            style={{
              fontSize: "9.5px",
              fontWeight: 700,
              textDecoration: "underline",
              marginBottom: "5px",
            }}
          >
            Customer Declaration
          </div>

          <div
            style={{
              fontSize: "8.9px",
              lineHeight: 1.48,
              color: PRINT_INK,
            }}
          >
            <p style={{ margin: "0 0 6px 0" }}>
              I{" "}
              <span
                style={{
                  display: "inline-block",
                  minWidth: "210px",
                  borderBottom: "1px solid #35373B",
                  padding: "0 8px",
                  fontFamily: HAND_FONT,
                  fontSize: "12px",
                  color: BLUE_INK,
                  lineHeight: 1.05,
                }}
              >
                {data.customerName}
              </span>{" "}
              <span
                style={{
                  textDecoration:
                    data.declarationRelationLabel === "daughter of"
                      ? "line-through"
                      : "none",
                }}
              >
                son of
              </span>{" "}
              /{" "}
              <span
                style={{
                  textDecoration:
                    data.declarationRelationLabel === "son of"
                      ? "line-through"
                      : "none",
                }}
              >
                daughter of
              </span>{" "}
              <span
                style={{
                  display: "inline-block",
                  minWidth: "175px",
                  borderBottom: "1px solid #35373B",
                  padding: "0 8px",
                  fontFamily: HAND_FONT,
                  fontSize: "12px",
                  color: BLUE_INK,
                  lineHeight: 1.05,
                }}
              >
                {guardianName}
              </span>{" "}
              hereby confirm that I have been using the above mentioned mobile
              number.. I am also providing my POI/POA to Reliance Jio Infocomm
              Ltd. and authorise Reliance Jio Infocomm Ltd. to take legal action
              in case the issued SIM is involved in any fraudulent activity.
            </p>
            <p style={{ margin: "0 0 6px 0" }}>
              I hereby confirm my agreement for the physical SIM card for the
              mobile number to be handed over to the person authorized by me. I
              fully understand the consequences of any misuse of the services,
              whether by me or any other person, including the person authorized
              by me to collect the SIM. I take full ownership and will not hold
              RJIL liable for any loss, misconduct, or misuse of services.
            </p>
            <p style={{ margin: "0 0 6px 0" }}>
              I understand that RJIL Services are non-transferable. Any misuse of
              RJIL service by me or any other person is illegal and liable for
              criminal action including disconnection of the services.
            </p>
            <p style={{ margin: 0 }}>
              I further declare and understand that all the information provided
              by me is true and correct in all aspects.
            </p>
          </div>

          {/* Signature & Date Row */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginTop: "14px",
              gap: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", flex: 1 }}>
              <span style={{ fontSize: "10px", flexShrink: 0 }}>
                Customer Signature:
              </span>
              <div
                style={{
                  position: "relative",
                  width: "260px",
                  height: "30px",
                  borderBottom: "1px solid #35373B",
                  display: "flex",
                  alignItems: "flex-end",
                  paddingLeft: "8px",
                  paddingBottom: "2px",
                }}
              >
                {data.customerSignatureCleanUrl && (
                  <img
                    src={data.customerSignatureCleanUrl}
                    alt="Customer signature"
                    style={{
                      maxHeight: `${Math.round(34 * (data.customerSigScale || 1))}px`,
                      maxWidth: `${Math.round(230 * (data.customerSigScale || 1))}px`,
                      objectFit: "contain",
                      display: "block",
                      transform: `translate(${data.customerSigOffsetX || 0}px, ${data.customerSigOffsetY || 0}px)`,
                    }}
                  />
                )}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", gap: "6px" }}>
              <span style={{ fontSize: "10px" }}>Date:</span>
              <SlashDate value={data.declarationDate} />
            </div>
          </div>

          {/* Mandatory Footer */}
          <div
            style={{
              marginTop: "12px",
              fontSize: "11.5px",
              fontWeight: 700,
              color: PRINT_INK,
            }}
          >
            (It is mandatory to fill out all the fields mentioned in the CRF to
            process your SIM request)
          </div>
        </div>
      </div>
    </div>
  );
}
