import * as React from "react"

// Mail programs know neither classes nor flexbox. That is why everything here is a table with inline styles.
const ink = "#17191d", soft = "#4f535b", quiet = "#676b73", line = "#e4e6e9", ground = "#f5f6f7", dark = "#25282e"
const font = '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
const body: React.CSSProperties = { margin: 0, fontFamily: font, fontSize: 16, lineHeight: "24px", color: soft }
const plain = { role: "presentation", cellPadding: 0, cellSpacing: 0, border: 0 } as const

type EmailProps = {
  /** Shows after the subject in the list of mails. */
  preview?: string
  /** Your name, or an <img> with fixed width and height and an absolute address. */
  brand?: React.ReactNode
  /** Who writes and why. Add a link to unsubscribe to mails people did not ask for. */
  footer?: React.ReactNode
  language?: string
  children: React.ReactNode
}

/** The frame of a mail. Turn it into text with renderToStaticMarkup from react-dom/server and hand it to your mail service. */
function Email({ preview, brand, footer, language = "en", children }: EmailProps) {
  return (
    <html lang={language}>
      <head>
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: ground }}><EmailFrame preview={preview} brand={brand} footer={footer}>{children}</EmailFrame></body>
    </html>
  )
}

/** The same without html and body, to look at a mail inside a page. */
function EmailFrame({ preview, brand, footer, children }: Omit<EmailProps, "language">) {
  return (
    <table {...plain} width="100%" style={{ backgroundColor: ground, borderCollapse: "collapse" }}>
      <tbody>
        <tr>
          <td align="center" style={{ padding: "32px 12px" }}>
            {preview ? <div style={{ display: "none", maxHeight: 0, overflow: "hidden", fontSize: 1, lineHeight: "1px", color: ground }}>{preview}</div> : null}
            <table {...plain} width="100%" style={{ maxWidth: 600, borderCollapse: "separate" }}>
              <tbody>
                <tr>
                  <td style={{ padding: "32px 32px 36px", backgroundColor: "#ffffff", border: `1px solid ${line}`, borderRadius: 20, textAlign: "left" }}>
                    {brand ? <div style={{ ...body, paddingBottom: 28, fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", color: ink }}>{brand}</div> : null}
                    {children}
                  </td>
                </tr>
                {footer ? <tr><td align="center" style={{ ...body, padding: "18px 24px 0", fontSize: 13, lineHeight: "18px", color: quiet }}>{footer}</td></tr> : null}
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  )
}

const EmailTitle = ({ children }: { children: React.ReactNode }) => <h1 style={{ ...body, paddingBottom: 14, fontSize: 28, lineHeight: "35px", fontWeight: 600, letterSpacing: "-0.02em", color: ink }}>{children}</h1>
const EmailText = ({ children, small }: { children: React.ReactNode; small?: boolean }) => <p style={{ ...body, paddingBottom: 20, ...(small && { fontSize: 14, lineHeight: "20px" }) }}>{children}</p>

/** One per mail. The label names what happens next. */
function EmailButton({ href, children }: { href: string; children: React.ReactNode }) {
  return <table {...plain} style={{ margin: "4px 0 20px" }}><tbody><tr><td style={{ borderRadius: 12, backgroundColor: dark }}><a href={href} style={{ display: "inline-block", padding: "12px 20px", fontFamily: font, fontSize: 16, lineHeight: "22px", fontWeight: 600, color: "#ffffff", textDecoration: "none" }}>{children}</a></td></tr></tbody></table>
}

/** A code to type in. */
const EmailCode = ({ children }: { children: React.ReactNode }) => <div style={{ ...body, margin: "4px 0 22px", padding: "22px 12px", borderRadius: 14, backgroundColor: ground, textAlign: "center", fontSize: 36, lineHeight: "42px", fontWeight: 600, letterSpacing: "0.12em", color: ink }}>{children}</div>

/** The picture above the title. src has to be an absolute address, png or jpg. */
const EmailImage = ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} width={534} style={{ display: "block", width: "100%", height: "auto", marginBottom: 26, borderRadius: 14 }} />

/** What someone does next, in order. */
function EmailSteps({ steps }: { steps: { title: string; text?: string }[] }) {
  return (
    <table {...plain} width="100%" style={{ marginBottom: 14 }}>
      <tbody>
        {steps.map((step, index) => (
          <tr key={step.title}>
            <td width="42" valign="top" style={{ paddingBottom: 14 }}><div style={{ ...body, width: 28, height: 28, borderRadius: 14, backgroundColor: ground, textAlign: "center", fontSize: 14, lineHeight: "28px", fontWeight: 600, color: ink }}>{index + 1}</div></td>
            <td valign="top" style={{ ...body, paddingBottom: 14, lineHeight: "26px" }}><strong style={{ fontWeight: 600, color: ink }}>{step.title}</strong>{step.text ? <><br />{step.text}</> : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type EmailLine = { title: string; text?: string; price: string; image?: string }

/** What was ordered and what it costs. */
function EmailLines({ lines, sums = [], total, totalLabel = "Total" }: { lines: EmailLine[]; sums?: { title: string; price: string }[]; total?: string; totalLabel?: string }) {
  const cell: React.CSSProperties = { ...body, padding: "12px 0", borderTop: `1px solid ${line}`, color: ink }
  const sum: React.CSSProperties = { ...body, paddingTop: 6 }
  return (
    <table {...plain} width="100%" style={{ marginBottom: 24, borderCollapse: "collapse" }}>
      <tbody>
        {lines.map((entry) => (
          <tr key={entry.title}>
            {entry.image ? <td width="90" style={cell}><img src={entry.image} alt="" width={76} height={57} style={{ display: "block", borderRadius: 12 }} /></td> : null}
            <td colSpan={entry.image ? 1 : 2} style={cell}><strong style={{ fontWeight: 600 }}>{entry.title}</strong>{entry.text ? <><br /><span style={{ fontSize: 14, color: soft }}>{entry.text}</span></> : null}</td>
            <td align="right" style={{ ...cell, whiteSpace: "nowrap" }}>{entry.price}</td>
          </tr>
        ))}
        <tr><td colSpan={3} style={{ borderTop: `1px solid ${line}`, height: 8, fontSize: 1, lineHeight: "8px" }}>&nbsp;</td></tr>
        {sums.map((entry) => <tr key={entry.title}><td colSpan={2} style={sum}>{entry.title}</td><td align="right" style={{ ...sum, whiteSpace: "nowrap" }}>{entry.price}</td></tr>)}
        {total ? <tr><td colSpan={2} style={{ ...sum, fontWeight: 600, color: ink }}>{totalLabel}</td><td align="right" style={{ ...sum, fontWeight: 600, whiteSpace: "nowrap", color: ink }}>{total}</td></tr> : null}
      </tbody>
    </table>
  )
}

export { Email, EmailButton, EmailCode, EmailFrame, EmailImage, EmailLines, EmailSteps, EmailText, EmailTitle }
export type { EmailLine, EmailProps }
