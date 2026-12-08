"use client";

import React from "react";
import { SimSwapFormData } from "@/lib/sim-swap-doc";

interface SimSwapDocumentPreviewProps {
  data: SimSwapFormData;
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

const cellBorder = "1px solid #666666";

function ChecklistBox({
  checked,
  label,
}: {
  checked: boolean;
  label: string;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        marginRight: "14px",
        marginBottom: "4px",
        fontSize: "11px",
        color: "#1a1a1a",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "11px",
          height: "11px",
          border: "1.2px solid #222222",
          backgroundColor: checked ? "#1a1a1a" : "#ffffff",
          color: "#ffffff",
          fontSize: "8px",
          lineHeight: 1,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {checked ? "✓" : ""}
      </span>
      <span>{label}</span>
    </span>
  );
}

export default function SimSwapDocumentPreview({
  data,
  previewRef,
}: SimSwapDocumentPreviewProps) {
  const op = data.operatorName.trim() || "Airtel";

  return (
    <div
      ref={previewRef}
      style={{
        width: "794px",
        minHeight: "1123px",
        padding: "40px 46px",
        backgroundColor: "#ffffff",
        color: "#1a1a1a",
        fontFamily: "Arial, Helvetica, sans-serif",
        boxSizing: "border-box",
      }}
    >
      {/* Document Title */}
      <h1
        style={{
          margin: 0,
          fontSize: "20px",
          fontWeight: 700,
          color: "#1a1a1a",
          letterSpacing: "-0.01em",
          lineHeight: 1.2,
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        {data.formTitle}
      </h1>
      <p
        style={{
          margin: "4px 0 18px 0",
          fontSize: "11px",
          fontWeight: 700,
          color: "#555555",
          letterSpacing: "0.01em",
        }}
      >
        {data.formSubtitle}
      </p>

      {/* Top Split: Section 1 + Photo Box */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "28px",
        }}
      >
        {/* 1. CUSTOMER DETAILS */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              margin: "0 0 6px 0",
              fontSize: "12px",
              fontWeight: 700,
              color: "#C4161C",
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            1. CUSTOMER DETAILS
          </h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#C4161C", color: "#ffffff" }}>
                <th
                  style={{
                    width: "35%",
                    border: cellBorder,
                    padding: "6px 8px",
                    textAlign: "left",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  Particulars
                </th>
                <th
                  style={{
                    width: "65%",
                    border: cellBorder,
                    padding: "6px 8px",
                    textAlign: "left",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  Details
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Customer Name", value: data.customerName },
                { label: `${op} Mobile Number`, value: data.mobileNumber },
                { label: "Circle", value: data.circle },
                { label: "Customer Address", value: data.customerAddress },
              ].map((row) => (
                <tr key={row.label}>
                  <td
                    style={{
                      border: cellBorder,
                      padding: "6px 8px",
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#1a1a1a",
                      verticalAlign: "middle",
                    }}
                  >
                    {row.label}
                  </td>
                  <td
                    style={{
                      border: cellBorder,
                      padding: "6px 8px",
                      fontSize: "11.5px",
                      color: "#222222",
                      verticalAlign: "middle",
                      wordBreak: "break-word",
                      minHeight: "26px",
                    }}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top-Right Photo Box + Cross Sign */}
        <div
          style={{
            width: "146px",
            flexShrink: 0,
            position: "relative",
            marginTop: "6px",
          }}
        >
          <div
            style={{
              width: "146px",
              height: "168px",
              border: "1px solid #888888",
              backgroundColor: "#fafafa",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              overflow: "hidden",
              padding: data.photoDataUrl ? "0" : "10px",
              boxSizing: "border-box",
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
              <>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    color: "#222222",
                    lineHeight: 1.35,
                    marginBottom: "6px",
                  }}
                >
                  PASTE / CAPTURE
                  <br />
                  CUSTOMER
                  <br />
                  PHOTO HERE
                </div>
                <div
                  style={{
                    fontSize: "9.5px",
                    fontStyle: "italic",
                    color: "#444444",
                    lineHeight: 1.25,
                  }}
                >
                  Geo-tagged image
                  <br />
                  with cross sign
                </div>
              </>
            )}
          </div>

          {/* Cross Signature across bottom edge of photo */}
          {data.customerSignatureCleanUrl && data.crossSignOnPhoto && (
            <div
              style={{
                position: "absolute",
                left: `${-26 + (data.crossSignOffsetX || 0)}px`,
                bottom: `${-14 - (data.crossSignOffsetY || 0)}px`,
                width: `${Math.round(176 * (data.crossSignScale || 1))}px`,
                height: `${Math.round(46 * (data.crossSignScale || 1))}px`,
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

      {/* 2. INTERNATIONAL TRAVEL DETAILS */}
      <div style={{ width: "calc(100% - 174px)", marginTop: "18px" }}>
        <h2
          style={{
            margin: "0 0 6px 0",
            fontSize: "12px",
            fontWeight: 700,
            color: "#C4161C",
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
        >
          2. INTERNATIONAL TRAVEL DETAILS
        </h2>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#C4161C", color: "#ffffff" }}>
              <th
                style={{
                  width: "35%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Particulars
              </th>
              <th
                style={{
                  width: "65%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Country
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11.5px",
                }}
              >
                {data.country}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "5px 8px",
                  fontSize: "11px",
                  fontWeight: 700,
                  lineHeight: 1.25,
                }}
              >
                <div>International Roaming Visit Date</div>
                <div style={{ fontSize: "8.5px", fontWeight: 700 }}>
                  (Date customer reached visiting country)
                </div>
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11.5px",
                }}
              >
                {data.roamingVisitDate}
              </td>
            </tr>
            {[
              { label: "Visa Valid Till", value: data.visaValidTill },
              { label: "Passport Number", value: data.passportNumber },
              { label: "Passport Expiry Date", value: data.passportExpiryDate },
              {
                label: "Expected Return Date (if known)",
                value: data.expectedReturnDate,
              },
            ].map((row) => (
              <tr key={row.label}>
                <td
                  style={{
                    border: cellBorder,
                    padding: "6px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {row.label}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: "6px 8px",
                    fontSize: "11.5px",
                  }}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3. AUTHORISED PERSON DETAILS */}
      <div style={{ width: "100%", marginTop: "20px" }}>
        <h2
          style={{
            margin: "0 0 6px 0",
            fontSize: "12px",
            fontWeight: 700,
            color: "#C4161C",
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
        >
          3. AUTHORISED PERSON DETAILS
        </h2>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#C4161C", color: "#ffffff" }}>
              <th
                style={{
                  width: "50%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Particulars
              </th>
              <th
                style={{
                  width: "50%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                label: "Authorised Person Name",
                value: data.authorisedPersonName,
              },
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
                .map((f) => ({
                  label: f.label.trim() || "Additional Detail",
                  value: f.value,
                })),
            ].map((row, idx) => (
              <tr key={`${row.label}-${idx}`}>
                <td
                  style={{
                    border: cellBorder,
                    padding: "6px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {row.label}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: "6px 8px",
                    fontSize: "11.5px",
                  }}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 5. CUSTOMER DECLARATION & AUTHORISATION */}
      <div style={{ width: "100%", marginTop: "22px" }}>
        <h2
          style={{
            margin: "0 0 6px 0",
            fontSize: "12px",
            fontWeight: 700,
            color: "#C4161C",
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
        >
          5. CUSTOMER DECLARATION &amp; AUTHORISATION
        </h2>
        <p
          style={{
            margin: "0 0 10px 0",
            fontSize: "11px",
            lineHeight: 1.45,
            color: "#1f1f1f",
          }}
        >
          I, the customer named in this form, request a SIM swap for my {op}{" "}
          mobile number while on International Roaming, and I hereby declare
          that: (a) the information and documents submitted through this form
          are true, complete and valid to the best of my knowledge; (b) the
          passport and visa details provided relate to me as the customer
          travelling to the visiting country stated in Section 2; and (c) where
          an authorised person is named in Section 3, that person is authorised
          to submit this request and the documents on my behalf, and the
          supporting identity and authorisation documents provided for them are
          genuine. I consent to verification of the information and documents
          for processing this International Roaming SIM swap request, subject to
          applicable law and {op} policy.
        </p>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#C4161C", color: "#ffffff" }}>
              <th
                style={{
                  width: "50%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Sign-off
              </th>
              <th
                style={{
                  width: "50%",
                  border: cellBorder,
                  padding: "6px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Customer Name
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11.5px",
                }}
              >
                {data.customerName}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "8px",
                  fontSize: "11px",
                  fontWeight: 700,
                  verticalAlign: "middle",
                }}
              >
                Customer Signature
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "4px 10px",
                  height: "44px",
                  verticalAlign: "middle",
                }}
              >
                {data.customerSignatureCleanUrl && (
                  <img
                    src={data.customerSignatureCleanUrl}
                    alt="Customer signature"
                    style={{
                      maxHeight: `${Math.round(36 * (data.customerSigScale || 1))}px`,
                      maxWidth: `${Math.round(220 * (data.customerSigScale || 1))}px`,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                )}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "8px",
                  fontSize: "11px",
                  fontWeight: 700,
                  verticalAlign: "middle",
                }}
              >
                Authorised Person Signature
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "4px 10px",
                  height: "44px",
                  verticalAlign: "middle",
                }}
              >
                {data.authorisedSignatureCleanUrl && (
                  <img
                    src={data.authorisedSignatureCleanUrl}
                    alt="Authorised person signature"
                    style={{
                      maxHeight: `${Math.round(36 * (data.authorisedSigScale || 1))}px`,
                      maxWidth: `${Math.round(220 * (data.authorisedSigScale || 1))}px`,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                )}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                Date of Declaration
              </td>
              <td
                style={{
                  border: cellBorder,
                  padding: "6px 8px",
                  fontSize: "11.5px",
                }}
              >
                {data.dateOfDeclaration}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 7. DOCUMENT CHECKLIST */}
      <div style={{ width: "100%", marginTop: "22px" }}>
        <h2
          style={{
            margin: "0 0 8px 0",
            fontSize: "12px",
            fontWeight: 700,
            color: "#C4161C",
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
        >
          7. DOCUMENT CHECKLIST
        </h2>
        <div style={{ lineHeight: 1.5 }}>
          <ChecklistBox
            checked={data.checklist.passportCopy}
            label="Passport copy"
          />
          <ChecklistBox checked={data.checklist.visaCopy} label="Visa copy" />
          <ChecklistBox
            checked={data.checklist.authorisedPersonId}
            label="Authorised person's ID (if applicable)"
          />
          <ChecklistBox
            checked={data.checklist.relationshipProof}
            label="Authorisation / relationship proof (if applicable)"
          />
          <ChecklistBox
            checked={data.checklist.geoTaggedPhoto}
            label="Geo-tagged live photo"
          />
          <ChecklistBox
            checked={data.checklist.consentEvidence}
            label="Customer consent evidence (WhatsApp call and email confirmation)"
          />
        </div>
      </div>
    </div>
  );
}
