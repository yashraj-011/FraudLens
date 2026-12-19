import React, { useMemo, useState } from 'react';
import Button from '../common/Button';
import Icon from '../common/Icon';

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(' ');
  let line = '';
  let currentY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export default function FamilyPosterGenerator({ banks = [], posterContent = {} }) {
  const [posterLang, setPosterLang] = useState('en');
  const [selectedBankId, setSelectedBankId] = useState('sbi');
  const [customBankName, setCustomBankName] = useState('');
  const [customBankPhone, setCustomBankPhone] = useState('');
  const [familyContact1, setFamilyContact1] = useState('');
  const [familyContact2, setFamilyContact2] = useState('');
  const [cityLabel, setCityLabel] = useState('');

  const content = posterContent[posterLang] || posterContent.en || {
    badge: 'FRAUDLENS FAMILY PROTECTION PACK',
    heading: 'Stay Safe From Online Scams',
    subheading: 'Keep this near your phone or on the fridge. Pause & verify before paying!',
    scamsTitle: 'TOP 5 SCAMS TARGETING FAMILIES RIGHT NOW',
    scams: [],
    rulesTitle: '5 GOLDEN RULES TO REMEMBER',
    rules: [],
    helplineLabel: 'NATIONAL CYBER FRAUD HELPLINE (24x7)',
    portalLabel: 'OFFICIAL PORTAL: cybercrime.gov.in',
    bankLabel: 'YOUR BANK FRAUD HELPLINE',
    familyLabel: 'CALL FAMILY FIRST BEFORE PAYING',
  };

  const bankInfo = useMemo(() => {
    if (selectedBankId === 'other') {
      return {
        name: customBankName.trim() || 'Your Bank',
        phone: customBankPhone.trim() || 'Check back of your Debit Card',
      };
    }
    return banks.find((b) => b.id === selectedBankId) || banks[0] || { name: 'State Bank of India (SBI)', phone: '1800-1234' };
  }, [banks, selectedBankId, customBankName, customBankPhone]);

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 1080, 1440);
    grad.addColorStop(0, '#071426');
    grad.addColorStop(1, '#0f294a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1440);

    // Top accent bar
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 1080, 18);

    // Badge
    ctx.fillStyle = 'rgba(22, 200, 216, 0.16)';
    ctx.beginPath();
    ctx.roundRect(64, 52, 520, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 21px system-ui, -apple-system, sans-serif';
    ctx.fillText(content.badge, 90, 84);

    if (cityLabel.trim()) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 21px system-ui, -apple-system, sans-serif';
      ctx.fillText(`📍 ${cityLabel.trim()}`, 620, 84);
    }

    // Heading
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px system-ui, -apple-system, sans-serif';
    let y = wrapCanvasText(ctx, content.heading, 64, 162, 952, 58);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    y = wrapCanvasText(ctx, content.subheading, 64, y + 6, 952, 34);

    // Top 5 Scams Box
    y += 18;
    const scamsBoxTop = y;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(64, scamsBoxTop, 952, 380, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fca5a5';
    ctx.font = '800 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`⚠ ${content.scamsTitle}`, 92, scamsBoxTop + 44);

    let sy = scamsBoxTop + 86;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    content.scams.slice(0, 5).forEach((item, idx) => {
      sy = wrapCanvasText(ctx, `${idx + 1}. ${item}`, 92, sy, 896, 30) + 10;
    });

    // Golden Rules Box
    const rulesBoxTop = scamsBoxTop + 404;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.beginPath();
    ctx.roundRect(64, rulesBoxTop, 952, 380, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`🛡 ${content.rulesTitle}`, 92, rulesBoxTop + 44);

    let ry = rulesBoxTop + 86;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    content.rules.slice(0, 5).forEach((rule, idx) => {
      ry = wrapCanvasText(ctx, `${idx + 1}. ${rule}`, 92, ry, 896, 30) + 10;
    });

    // Emergency Footer Box
    const footTop = rulesBoxTop + 404;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(64, footTop, 952, 260, 20);
    ctx.fill();

    // Left: 1930
    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(content.helplineLabel, 96, footTop + 44);
    ctx.font = '900 72px system-ui, -apple-system, sans-serif';
    ctx.fillText('1930', 96, footTop + 122);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(content.portalLabel, 96, footTop + 165);

    // Right: Bank & Family
    ctx.fillStyle = '#0369a1';
    ctx.font = '800 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(content.bankLabel, 540, footTop + 44);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(bankInfo.name, 540, footTop + 80);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '800 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(bankInfo.phone, 540, footTop + 116);

    ctx.fillStyle = '#0f766e';
    ctx.font = '800 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(content.familyLabel, 540, footTop + 164);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    const famLine = [familyContact1.trim(), familyContact2.trim()].filter(Boolean).join('  |  ') || 'Add family phone above';
    ctx.fillText(famLine, 540, footTop + 198);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('Generated via FraudLens Family Protection Hub', 96, footTop + 236);

    const link = document.createElement('a');
    link.download = `FraudLens-Family-Safety-Poster-${posterLang.toUpperCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handlePrintPdf = () => {
    const famLine = [familyContact1.trim(), familyContact2.trim()].filter(Boolean).join(' | ') || 'Not specified';
    const win = window.open('', '_blank', 'width=900,height=1000');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>FraudLens Family Safety Poster (${posterLang.toUpperCase()})</title>
        <style>
          @page { size: A4; margin: 12mm; }
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; padding: 16px; }
          .poster { border: 3px solid #0f294a; border-radius: 14px; padding: 20px 24px; }
          .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #dc2626; padding-bottom: 10px; margin-bottom: 12px; }
          .badge { background: #0f294a; color: #38bdf8; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: 0.04em; }
          h1 { margin: 6px 0 4px; font-size: 26px; color: #0f172a; }
          .sub { margin: 0 0 14px; font-size: 13px; color: #475569; }
          .box { border-radius: 10px; padding: 12px 16px; margin-bottom: 12px; }
          .scams { background: #fef2f2; border: 1px solid #fecaca; }
          .rules { background: #ecfdf5; border: 1px solid #a7f3d0; }
          .box h2 { margin: 0 0 8px; font-size: 13px; letter-spacing: 0.03em; }
          .scams h2 { color: #b91c1c; }
          .rules h2 { color: #047857; }
          ol { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.5; }
          li { margin-bottom: 4px; }
          .footer { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; }
          .big-1930 { font-size: 40px; font-weight: 900; color: #dc2626; line-height: 1; margin: 4px 0; }
          .label { font-size: 11px; font-weight: 800; color: #475569; text-transform: uppercase; }
          .val { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
        </style>
      </head>
      <body>
        <div class="poster">
          <div class="top">
            <span class="badge">${content.badge}</span>
            ${cityLabel ? `<strong>📍 ${cityLabel}</strong>` : ''}
          </div>
          <h1>${content.heading}</h1>
          <p class="sub">${content.subheading}</p>
          <div class="box scams">
            <h2>⚠ ${content.scamsTitle}</h2>
            <ol>${content.scams.map((s) => `<li>${s}</li>`).join('')}</ol>
          </div>
          <div class="box rules">
            <h2>🛡 ${content.rulesTitle}</h2>
            <ol>${content.rules.map((r) => `<li>${r}</li>`).join('')}</ol>
          </div>
          <div class="footer">
            <div>
              <div class="label">${content.helplineLabel}</div>
              <div class="big-1930">1930</div>
              <div class="val">${content.portalLabel}</div>
            </div>
            <div>
              <div class="label">${content.bankLabel}</div>
              <div class="val">${bankInfo.name}: <span style="color:#1d4ed8">${bankInfo.phone}</span></div>
              <div class="label" style="margin-top:10px">${content.familyLabel}</div>
              <div class="val">${famLine}</div>
            </div>
          </div>
        </div>
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 360px) 1fr', gap: 20, alignItems: 'start' }}>
      {/* Controls */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>Customize Fridge Poster</h3>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--muted)' }}>
          Generate a 1-page printable PDF or WhatsApp-ready image for your parents and family group.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <span>Poster Language</span>
            <select value={posterLang} onChange={(e) => setPosterLang(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </label>

          <label className="field">
            <span>Parents&apos; Primary Bank</span>
            <select value={selectedBankId} onChange={(e) => setSelectedBankId(e.target.value)}>
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.phone})
                </option>
              ))}
            </select>
          </label>

          {selectedBankId === 'other' && (
            <>
              <label className="field">
                <span>Custom Bank Name</span>
                <input
                  value={customBankName}
                  onChange={(e) => setCustomBankName(e.target.value)}
                  placeholder="e.g., Saraswat Bank"
                />
              </label>
              <label className="field">
                <span>Bank Fraud Helpline</span>
                <input
                  value={customBankPhone}
                  onChange={(e) => setCustomBankPhone(e.target.value)}
                  placeholder="e.g., 1800-22-9999"
                />
              </label>
            </>
          )}

          <label className="field">
            <span>Family Contact 1 (Name &amp; Phone)</span>
            <input
              value={familyContact1}
              onChange={(e) => setFamilyContact1(e.target.value)}
              placeholder="e.g., Rahul (Son): 98XXX-XXXXX"
            />
          </label>

          <label className="field">
            <span>Family Contact 2 (Optional)</span>
            <input
              value={familyContact2}
              onChange={(e) => setFamilyContact2(e.target.value)}
              placeholder="e.g., Priya (Daughter): 97XXX-XXXXX"
            />
          </label>

          <label className="field">
            <span>City Label (Optional)</span>
            <input
              value={cityLabel}
              onChange={(e) => setCityLabel(e.target.value)}
              placeholder="e.g., Nashik / Pune"
            />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            <Button variant="primary" onClick={handleDownloadPng}>
              <Icon name="share" size={16} />
              Download WhatsApp Poster (PNG)
            </Button>
            <Button variant="secondary" onClick={handlePrintPdf}>
              <Icon name="file" size={16} />
              Print / Save 1-Page PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div
        className="card"
        style={{
          padding: 24,
          background: 'linear-gradient(155deg, #071426 0%, #0f294a 100%)',
          color: '#f8fafc',
          border: '1px solid #1e3a5f',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              background: 'rgba(22, 200, 216, 0.16)',
              color: '#38bdf8',
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            {content.badge}
          </span>
          {cityLabel.trim() && (
            <span style={{ color: '#fbbf24', fontSize: 12, fontWeight: 700 }}>📍 {cityLabel.trim()}</span>
          )}
        </div>

        <h2 style={{ margin: '14px 0 6px', fontSize: 24, color: '#ffffff' }}>{content.heading}</h2>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#cbd5e1' }}>{content.subheading}</p>

        <div
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 12,
            padding: '14px 16px',
            marginBottom: 14,
          }}
        >
          <div style={{ color: '#fca5a5', fontSize: 12, fontWeight: 800, marginBottom: 8 }}>
            ⚠ {content.scamsTitle}
          </div>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.55, color: '#f8fafc' }}>
            {content.scams.map((s, idx) => (
              <li key={idx} style={{ marginBottom: 4 }}>{s}</li>
            ))}
          </ol>
        </div>

        <div
          style={{
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: 12,
            padding: '14px 16px',
            marginBottom: 16,
          }}
        >
          <div style={{ color: '#6ee7b7', fontSize: 12, fontWeight: 800, marginBottom: 8 }}>
            🛡 {content.rulesTitle}
          </div>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.55, color: '#f8fafc' }}>
            {content.rules.map((r, idx) => (
              <li key={idx} style={{ marginBottom: 4 }}>{r}</li>
            ))}
          </ol>
        </div>

        <div
          style={{
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: 12,
            padding: '16px 18px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#b91c1c' }}>{content.helplineLabel}</div>
            <div style={{ fontSize: 38, fontWeight: 900, color: '#dc2626', lineHeight: 1.1 }}>1930</div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a', marginTop: 4 }}>{content.portalLabel}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#0369a1' }}>{content.bankLabel}</div>
            <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{bankInfo.name}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1d4ed8' }}>{bankInfo.phone}</div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#0f766e', marginTop: 10 }}>{content.familyLabel}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              {[familyContact1.trim(), familyContact2.trim()].filter(Boolean).join(' · ') || 'Add family phone on the left'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
