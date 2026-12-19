import crypto from 'crypto';
import { supabase, isLiveSupabase } from '../config/supabase.js';
import { sanitizeText } from '../utils/sanitizer.js';
import { IncidentService } from './incidentService.js';
import { RadarService } from './radarService.js';
import { EmailService } from './emailService.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeValidEmail(rawEmail, { required = true } = {}) {
  const clean = String(rawEmail || '').trim().toLowerCase();
  if (!clean) {
    if (required) {
      throw Object.assign(new Error('A valid email ID is required for family member alerts.'), { statusCode: 400 });
    }
    return '';
  }
  if (!EMAIL_PATTERN.test(clean)) {
    throw Object.assign(new Error('Please enter a valid email address (e.g., name@example.com).'), { statusCode: 400 });
  }
  return clean.slice(0, 255);
}

export const FAMILY_CHECKLIST_CATALOG = [
  {
    id: 'fam-aadhaar-lock',
    title: 'Lock Aadhaar Biometrics',
    detail: 'Enable Biometric Lock in mAadhaar or myaadhaar.uidai.gov.in to block unauthorized fingerprint/KYC misuse.',
    priority: 'High',
  },
  {
    id: 'fam-upi-limit',
    title: 'Set UPI Daily Transaction Limits',
    detail: 'Lower daily UPI limits (e.g., ₹5,000–₹10,000) on parents’ banking/UPI apps to cap potential fraud loss.',
    priority: 'High',
  },
  {
    id: 'fam-block-apk',
    title: 'Disable Unknown APK & Screen-Share Apps',
    detail: 'Turn off "Install unknown apps" on Android and ensure AnyDesk/TeamViewer/QuickSupport are not installed.',
    priority: 'High',
  },
  {
    id: 'fam-whatsapp-2fa',
    title: 'Enable WhatsApp 2-Step Verification & Silence Unknown Callers',
    detail: 'Turn on Two-Step Verification PIN and "Silence Unknown Callers" in WhatsApp Privacy settings.',
    priority: 'Medium',
  },
  {
    id: 'fam-tafcop-sim',
    title: 'Audit Active SIM Cards on Sanchar Saathi',
    detail: 'Check tafcop.sancharsaathi.gov.in with family mobile numbers to spot and disconnect unknown SIMs.',
    priority: 'Medium',
  },
  {
    id: 'fam-save-1930',
    title: 'Save 1930 & Bank Fraud Helpline in Speed Dial',
    detail: 'Save National Cyber Helpline 1930 and your bank’s official toll-free fraud number in every family phone.',
    priority: 'High',
  },
];

export const INDIAN_BANK_HELPLINES = [
  { id: 'sbi', name: 'State Bank of India (SBI)', phone: '1800-1234 / 1800-2100' },
  { id: 'hdfc', name: 'HDFC Bank', phone: '1800-1600 / 1800-2600' },
  { id: 'icici', name: 'ICICI Bank', phone: '1800-1080' },
  { id: 'axis', name: 'Axis Bank', phone: '1800-419-5959' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', phone: '1860-266-2666' },
  { id: 'pnb', name: 'Punjab National Bank (PNB)', phone: '1800-180-2222' },
  { id: 'bob', name: 'Bank of Baroda', phone: '1800-5700' },
  { id: 'canara', name: 'Canara Bank', phone: '1800-1030' },
  { id: 'union', name: 'Union Bank of India', phone: '1800-22-2244' },
  { id: 'indusind', name: 'IndusInd Bank', phone: '1860-267-7777' },
  { id: 'other', name: 'Other / Cooperative Bank', phone: 'Check back of your Debit Card' },
];

export const POSTER_CONTENT = {
  en: {
    badge: 'FRAUDLENS FAMILY PROTECTION PACK',
    heading: 'Stay Safe From Online Scams',
    subheading: 'Keep this near your phone or on the fridge. Pause & verify before paying!',
    scamsTitle: 'TOP 5 SCAMS TARGETING FAMILIES RIGHT NOW',
    scams: [
      'Digital Arrest Calls: Fake Police/CBI/TRAI video calls threatening arrest.',
      'UPI Collect / QR Trap: Asking you to scan a QR or enter PIN to "receive" money.',
      'Fake Bank / KYC SMS: Urgent links saying your account or SIM will be blocked today.',
      'Electricity / Parcel Hold: Threatening power cut or fake customs parcel fee.',
      'AI Voice / Emergency Scam: Fake relative voice asking for urgent hospital money.',
    ],
    rulesTitle: '5 GOLDEN RULES TO REMEMBER',
    rules: [
      'Police, CBI & RBI NEVER conduct video-call arrests or ask for "verification" transfers.',
      'UPI PIN is ONLY for sending money — you never enter a PIN to receive money.',
      'Never share OTP, Aadhaar, PAN, or card CVV on phone calls or SMS links.',
      'Never install AnyDesk, TeamViewer, or unknown .apk files from WhatsApp.',
      'If pressured to pay "within 10 minutes", hang up and call a family member first.',
    ],
    helplineLabel: 'NATIONAL CYBER FRAUD HELPLINE (24x7)',
    portalLabel: 'OFFICIAL PORTAL: cybercrime.gov.in',
    bankLabel: 'YOUR BANK FRAUD HELPLINE',
    familyLabel: 'CALL FAMILY FIRST BEFORE PAYING',
  },
  hi: {
    badge: 'FRAUDLENS परिवार सुरक्षा पैक',
    heading: 'ऑनलाइन धोखाधड़ी से सुरक्षित रहें',
    subheading: 'इसे अपने फ़ोन के पास या फ्रिज पर लगाएं। पैसे भेजने से पहले रुकें और जांचें!',
    scamsTitle: 'परिवारों को निशाना बनाने वाले शीर्ष 5 स्कैम',
    scams: [
      'डिजिटल अरेस्ट कॉल: पुलिस/CBI/TRAI बनकर वीडियो कॉल पर गिरफ्तारी की धमकी।',
      'UPI / QR कोड जाल: पैसे "प्राप्त" करने के लिए QR स्कैन या UPI PIN डालने को कहना।',
      'नकली बैंक / KYC SMS: आज ही खाता या सिम बंद होने का डर दिखाकर लिंक भेजना।',
      'बिजली बिल / पार्सल स्कैम: बिजली कटने या कस्टम पार्सल शुल्क की धमकी।',
      'नकली इमरजेंसी कॉल: रिश्तेदार की आवाज में अस्पताल के लिए तुरंत पैसे मांगना।',
    ],
    rulesTitle: 'हमेशा याद रखने योग्य 5 सुनहरे नियम',
    rules: [
      'पुलिस, CBI या RBI कभी वीडियो कॉल पर गिरफ्तारी नहीं करते और न ही पैसे मांगते हैं।',
      'UPI PIN केवल पैसे भेजने के लिए होता है — पैसे लेने के लिए कभी PIN न डालें।',
      'फ़ोन कॉल या SMS लिंक पर कभी भी OTP, आधार, पैन या CVV साझा न करें।',
      'किसी के कहने पर AnyDesk, TeamViewer या अनजान .apk ऐप इंस्टॉल न करें।',
      'यदि कोई तुरंत पैसे भेजने का दबाव डाले, तो कॉल काटें और पहले परिवार से पूछें।',
    ],
    helplineLabel: 'राष्ट्रीय साइबर हेल्पलाइन (24x7)',
    portalLabel: 'आधिकारिक पोर्टल: cybercrime.gov.in',
    bankLabel: 'आपके बैंक की फ्रॉड हेल्पलाइन',
    familyLabel: 'पैसे भेजने से पहले परिवार को कॉल करें',
  },
  mr: {
    badge: 'FRAUDLENS कुटुंब सुरक्षा पॅक',
    heading: 'ऑनलाइन फसवणुकीपासून सुरक्षित राहा',
    subheading: 'हे पोस्टर फोनजवळ किंवा फ्रिजवर लावा. पैसे पाठवण्यापूर्वी थांबा आणि तपासा!',
    scamsTitle: 'सध्या कुटुंबांना लक्ष्य करणारे प्रमुख 5 स्कॅम',
    scams: [
      'डिजिटल अरेस्ट कॉल: पोलीस/CBI/TRAI अधिकारी बनून व्हिडिओ कॉलवर अटकेची भीती.',
      'UPI / QR कोड जाळे: पैसे "मिळवण्यासाठी" QR स्कॅन किंवा UPI PIN टाकायला सांगणे.',
      'बनावट बँक / KYC SMS: आजच खाते किंवा सिम बंद होईल अशी भीती दाखवून लिंक पाठवणे.',
      'वीज बिल / पार्सल फसवणूक: वीज कापण्याची किंवा कस्टम शुल्काची खोटी धमकी.',
      'बनावट आणीबाणी कॉल: नातेवाईकाच्या आवाजात तात्काळ पैशांची मागणी करणे.',
    ],
    rulesTitle: 'नेहमी लक्षात ठेवण्याचे 5 सुवर्ण नियम',
    rules: [
      'पोलीस, CBI किंवा RBI कधीही व्हिडिओ कॉलवर अटक करत नाहीत किंवा पैसे मागत नाहीत.',
      'UPI PIN फक्त पैसे पाठवण्यासाठी असतो — पैसे घेण्यासाठी कधीही PIN टाकू नका.',
      'फोन कॉलवर किंवा SMS लिंकवर OTP, आधार, पॅन किंवा CVV कधीही शेअर करू नका.',
      'कोणाच्याही सांगण्यावरून AnyDesk, TeamViewer किंवा अनोळखी .apk अॅप घेऊ नका.',
      'कोणी घाई करत असल्यास फोन ठेवा आणि आधी कुटुंबातील सदस्याशी बोला.',
    ],
    helplineLabel: 'राष्ट्रीय सायबर हेल्पलाइन (24x7)',
    portalLabel: 'अधिकृत पोर्टल: cybercrime.gov.in',
    bankLabel: 'तुमच्या बँकेची फ्रॉड हेल्पलाइन',
    familyLabel: 'पैसे पाठवण्यापूर्वी कुटुंबाला कॉल करा',
  },
};

// In-memory store (synced with Supabase when live)
const localCircles = [];
const localMembers = [];
const localTriage = [];
const localChecklist = new Map(); // key: `${circle_id}::${member_id}` -> Map(item_id -> { completed, updated_by, updated_at })
let lastFamilySync = 0;

async function syncFamilyFromSupabase() {
  if (!isLiveSupabase || !supabase || process.env.NODE_ENV === 'test') return;
  const now = Date.now();
  if (now - lastFamilySync < 15_000) return;
  lastFamilySync = now;

  try {
    const [cRes, mRes, tRes, chRes] = await Promise.allSettled([
      supabase.from('family_circles').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('family_members').select('*').limit(2000),
      supabase.from('family_triage_requests').select('*').order('created_at', { ascending: false }).limit(1000),
      supabase.from('family_checklist_items').select('*').limit(5000),
    ]);

    if (cRes.status === 'fulfilled' && !cRes.value.error && Array.isArray(cRes.value.data)) {
      const existingIds = new Set(localCircles.map((c) => c.id));
      for (const row of cRes.value.data) {
        if (!existingIds.has(row.id)) localCircles.push(row);
      }
    }
    if (mRes.status === 'fulfilled' && !mRes.value.error && Array.isArray(mRes.value.data)) {
      const existingIds = new Set(localMembers.map((m) => m.id));
      for (const row of mRes.value.data) {
        if (!existingIds.has(row.id)) localMembers.push(row);
      }
    }
    if (tRes.status === 'fulfilled' && !tRes.value.error && Array.isArray(tRes.value.data)) {
      const existingIds = new Set(localTriage.map((t) => t.id));
      for (const row of tRes.value.data) {
        if (!existingIds.has(row.id)) localTriage.push(row);
      }
    }
    if (chRes.status === 'fulfilled' && !chRes.value.error && Array.isArray(chRes.value.data)) {
      for (const row of chRes.value.data) {
        const key = `${row.circle_id}::${row.member_id}`;
        if (!localChecklist.has(key)) localChecklist.set(key, new Map());
        const mMap = localChecklist.get(key);
        if (!mMap.has(row.item_id)) {
          mMap.set(row.item_id, {
            completed: Boolean(row.completed),
            updated_by: row.updated_by,
            updated_at: row.updated_at,
          });
        }
      }
    }
  } catch {
    // Gracefully stay in hybrid in-memory mode if migration 009 hasn't been applied yet
  }
}

function matchesCaller(member, tokensSet, callerEmail = '') {
  if (tokensSet.has(member.member_token)) return true;
  if (callerEmail && member.email && member.email.toLowerCase() === callerEmail.toLowerCase()) {
    return true;
  }
  return false;
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FAM-${code}`;
}

export function analyzeSuspiciousMessage(messageText = '', identifier = '') {
  const text = `${messageText} ${identifier}`.toLowerCase();
  const findings = [];
  let score = 0;
  let category = 'Suspicious Message';

  if (/digital arrest|cbi|ncb|trai|customs|narcotics|police.*video|arrest warrant|money laundering/.test(text)) {
    findings.push('Impersonates Police / CBI / TRAI / Customs ("Digital Arrest" pattern)');
    category = 'Digital Arrest / KYC';
    score += 55;
  }
  if (/(upi pin|enter pin|scan qr|collect request|receive.*money|cashback|refund.*qr)/.test(text)) {
    findings.push('Asks to scan QR or enter UPI PIN to "receive" money (UPI Collect trap)');
    if (category === 'Suspicious Message') category = 'UPI or Payment Fraud';
    score += 50;
  }
  if (/(kyc|account.*block|sim.*block|pan.*update|electricity.*disconnect|bill.*overdue|suspend)/.test(text)) {
    findings.push('Creates fake urgency around KYC / account / utility disconnection');
    if (category === 'Suspicious Message') category = 'Phishing or Malicious Link';
    score += 40;
  }
  if (/(anydesk|teamviewer|quicksupport|rustdesk|screen share|\.apk\b)/.test(text)) {
    findings.push('Requests remote screen-sharing app or unknown APK installation');
    category = 'Identity Theft';
    score += 55;
  }
  if (/(part.?time|like.*video|telegram.*task|vip task|daily.*\d{3,5}|guaranteed return|ipo.*allotment)/.test(text)) {
    findings.push('Promises easy daily earnings or guaranteed trading/task returns');
    if (category === 'Suspicious Message') category = 'Job Scam';
    score += 45;
  }
  if (/(bit\.ly|tinyurl|t\.co|cutt\.ly|shorturl|http:\/\/)/.test(text)) {
    findings.push('Contains shortened or unencrypted external link');
    score += 25;
  }
  if (/(immediately|within 2 hours|urgent|last warning|expire today|pay now)/.test(text)) {
    findings.push('Uses high-pressure urgency to prevent verification');
    score += 20;
  }

  const riskLevel = score >= 50 ? 'High' : score >= 25 ? 'Medium' : 'Low';
  if (findings.length === 0) {
    findings.push('No known scam keyword matched automatically — still verify with family before paying or clicking.');
  }

  return {
    riskLevel,
    category,
    findings,
  };
}

export class FamilyService {
  static getCatalogs() {
    return {
      checklist: FAMILY_CHECKLIST_CATALOG,
      banks: INDIAN_BANK_HELPLINES,
      posterContent: POSTER_CONTENT,
    };
  }

  static async syncFromSupabase() {
    await syncFamilyFromSupabase();
  }

  static getUserCircles(callerTokens = [], callerEmail = '') {
    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const myCircleIds = new Set(
      localMembers.filter((m) => matchesCaller(m, tokens, callerEmail)).map((m) => m.circle_id)
    );
    return localCircles
      .filter((c) => myCircleIds.has(c.id) || tokens.has(c.owner_token))
      .map((c) => ({
        ...c,
        memberCount: localMembers.filter((m) => m.circle_id === c.id).length,
      }));
  }

  static async createCircle({ name, ownerName, ownerEmail = '', relation = 'Organizer', city = '', callerToken }) {
    const cleanName = String(name || '').trim();
    const cleanOwner = String(ownerName || 'Family Organizer').trim();
    const cleanEmail = normalizeValidEmail(ownerEmail, { required: false });
    if (!cleanName || cleanName.length < 2) {
      throw Object.assign(new Error('Family circle name must be at least 2 characters.'), { statusCode: 400 });
    }
    if (!callerToken) {
      throw Object.assign(new Error('Session token is required to create a family circle.'), { statusCode: 400 });
    }

    const circle = {
      id: crypto.randomUUID(),
      name: cleanName.slice(0, 120),
      invite_code: generateInviteCode(),
      owner_token: callerToken,
      owner_name: cleanOwner.slice(0, 100),
      created_at: new Date().toISOString(),
    };

    const organizerMember = {
      id: crypto.randomUUID(),
      circle_id: circle.id,
      member_token: callerToken,
      display_name: cleanOwner.slice(0, 100),
      email: cleanEmail,
      relation: String(relation || 'Organizer').trim().slice(0, 60),
      role: 'organizer',
      city: city ? String(city).trim().slice(0, 100) : '',
      consent_share_checks: true,
      consent_share_reports: true,
      consent_receive_alerts: true,
      joined_at: new Date().toISOString(),
    };

    localCircles.unshift(circle);
    localMembers.push(organizerMember);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_circles').insert([circle]);
        await supabase.from('family_members').insert([organizerMember]);
      } catch {
        // Hybrid in-memory mode remains active
      }
    }

    return { circle, member: organizerMember };
  }

  static async joinCircle({
    inviteCode,
    displayName,
    email,
    relation = 'Family Member',
    city = '',
    consent_share_checks = true,
    consent_share_reports = false,
    consent_receive_alerts = true,
    consentConfirmed = false,
    callerToken,
  }) {
    await syncFamilyFromSupabase();
    const code = String(inviteCode || '').trim().toUpperCase();
    const circle = localCircles.find((c) => c.invite_code.toUpperCase() === code);
    if (!circle) {
      throw Object.assign(new Error('Invalid family invite code. Please check with your family organizer.'), {
        statusCode: 404,
      });
    }
    if (!consentConfirmed) {
      throw Object.assign(new Error('Explicit consent is required to join a family protection circle.'), {
        statusCode: 400,
      });
    }
    const cleanName = String(displayName || '').trim();
    if (!cleanName || cleanName.length < 2) {
      throw Object.assign(new Error('Please enter your display name (at least 2 characters).'), { statusCode: 400 });
    }
    const cleanEmail = normalizeValidEmail(email, { required: true });

    const existing = localMembers.find((m) => m.circle_id === circle.id && m.member_token === callerToken);
    if (existing) {
      return { circle, member: existing, alreadyMember: true };
    }

    const member = {
      id: crypto.randomUUID(),
      circle_id: circle.id,
      member_token: callerToken,
      display_name: cleanName.slice(0, 100),
      email: cleanEmail,
      relation: String(relation || 'Family Member').trim().slice(0, 60),
      role: 'member',
      city: city ? String(city).trim().slice(0, 100) : '',
      consent_share_checks: Boolean(consent_share_checks),
      consent_share_reports: Boolean(consent_share_reports),
      consent_receive_alerts: Boolean(consent_receive_alerts),
      joined_at: new Date().toISOString(),
    };

    localMembers.push(member);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_members').insert([member]);
      } catch {
        // Hybrid fallback
      }
    }

    return { circle, member, alreadyMember: false };
  }

  static async addManagedMember(circleId, callerTokens, payload) {
    const circle = localCircles.find((c) => c.id === circleId);
    if (!circle) throw Object.assign(new Error('Family circle not found.'), { statusCode: 404 });

    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    if (!callerMember) {
      throw Object.assign(new Error('You must belong to this family circle to add a member.'), { statusCode: 403 });
    }

    if (!payload.consent_confirmed) {
      throw Object.assign(
        new Error('You must confirm that your family member gave permission before adding them.'),
        { statusCode: 400 }
      );
    }

    const cleanName = String(payload.display_name || '').trim();
    if (!cleanName || cleanName.length < 2) {
      throw Object.assign(new Error('Member name must be at least 2 characters.'), { statusCode: 400 });
    }
    const cleanEmail = normalizeValidEmail(payload.email, { required: true });

    const member = {
      id: crypto.randomUUID(),
      circle_id: circle.id,
      member_token: `managed_${crypto.randomUUID().slice(0, 12)}`,
      display_name: cleanName.slice(0, 100),
      email: cleanEmail,
      relation: String(payload.relation || 'Parent').trim().slice(0, 60),
      role: 'member',
      city: payload.city ? String(payload.city).trim().slice(0, 100) : '',
      consent_share_checks: payload.consent_share_checks !== false,
      consent_share_reports: Boolean(payload.consent_share_reports),
      consent_receive_alerts: payload.consent_receive_alerts !== false,
      joined_at: new Date().toISOString(),
    };

    localMembers.push(member);
    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_members').insert([member]);
      } catch {
        // Hybrid fallback
      }
    }
    return member;
  }

  static async updateCircle(circleId, callerTokens, { name }) {
    const circle = localCircles.find((c) => c.id === circleId);
    if (!circle) throw Object.assign(new Error('Family circle not found.'), { statusCode: 404 });

    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    if (!tokens.has(circle.owner_token) && callerMember?.role !== 'organizer') {
      throw Object.assign(new Error('Only the family organizer can rename this family group.'), { statusCode: 403 });
    }

    const cleanName = String(name || '').trim();
    if (!cleanName || cleanName.length < 2) {
      throw Object.assign(new Error('Family group name must be at least 2 characters.'), { statusCode: 400 });
    }
    circle.name = cleanName.slice(0, 120);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_circles').update({ name: circle.name }).eq('id', circle.id);
      } catch {
        // Hybrid fallback
      }
    }
    return circle;
  }

  static async deleteCircle(circleId, callerTokens) {
    const idx = localCircles.findIndex((c) => c.id === circleId);
    if (idx === -1) throw Object.assign(new Error('Family circle not found.'), { statusCode: 404 });

    const circle = localCircles[idx];
    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    if (!tokens.has(circle.owner_token) && callerMember?.role !== 'organizer') {
      throw Object.assign(new Error('Only the family organizer can delete this family group.'), { statusCode: 403 });
    }

    localCircles.splice(idx, 1);

    for (let i = localMembers.length - 1; i >= 0; i--) {
      if (localMembers[i].circle_id === circleId) {
        localChecklist.delete(`${circleId}::${localMembers[i].id}`);
        localMembers.splice(i, 1);
      }
    }
    for (let i = localTriage.length - 1; i >= 0; i--) {
      if (localTriage[i].circle_id === circleId) {
        localTriage.splice(i, 1);
      }
    }

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_circles').delete().eq('id', circleId);
      } catch {
        // Hybrid fallback
      }
    }
    return circle;
  }

  static async updateMember(circleId, memberId, callerTokens, updates) {
    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const member = localMembers.find((m) => m.id === memberId && m.circle_id === circleId);
    if (!member) throw Object.assign(new Error('Family member not found.'), { statusCode: 404 });

    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    const isSelf = tokens.has(member.member_token);
    const isOrganizer = callerMember?.role === 'organizer';
    if (!isSelf && !isOrganizer) {
      throw Object.assign(new Error('Not authorized to edit this family member.'), { statusCode: 403 });
    }

    if (typeof updates.display_name === 'string') {
      const cleanName = updates.display_name.trim();
      if (cleanName.length < 2) {
        throw Object.assign(new Error('Member name must be at least 2 characters.'), { statusCode: 400 });
      }
      member.display_name = cleanName.slice(0, 100);
    }
    if (typeof updates.relation === 'string' && updates.relation.trim()) {
      member.relation = updates.relation.trim().slice(0, 60);
    }
    if (typeof updates.city === 'string') {
      member.city = updates.city.trim().slice(0, 100);
    }
    if (typeof updates.email === 'string') {
      member.email = normalizeValidEmail(updates.email, { required: true });
    }

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase
          .from('family_members')
          .update({
            display_name: member.display_name,
            email: member.email,
            relation: member.relation,
            city: member.city,
          })
          .eq('id', member.id);
      } catch {
        // Hybrid fallback
      }
    }
    return member;
  }

  static async updateMemberConsent(circleId, memberId, callerTokens, updates) {
    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const member = localMembers.find((m) => m.id === memberId && m.circle_id === circleId);
    if (!member) throw Object.assign(new Error('Family member not found.'), { statusCode: 404 });

    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    const isSelf = tokens.has(member.member_token);
    const isOrganizerManaged = callerMember?.role === 'organizer' && member.member_token.startsWith('managed_');

    if (!isSelf && !isOrganizerManaged) {
      throw Object.assign(new Error('You can only update your own consent preferences.'), { statusCode: 403 });
    }

    if (typeof updates.consent_share_checks === 'boolean') member.consent_share_checks = updates.consent_share_checks;
    if (typeof updates.consent_share_reports === 'boolean') member.consent_share_reports = updates.consent_share_reports;
    if (typeof updates.consent_receive_alerts === 'boolean') member.consent_receive_alerts = updates.consent_receive_alerts;
    if (typeof updates.city === 'string') member.city = updates.city.trim().slice(0, 100);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase
          .from('family_members')
          .update({
            consent_share_checks: member.consent_share_checks,
            consent_share_reports: member.consent_share_reports,
            consent_receive_alerts: member.consent_receive_alerts,
            city: member.city,
          })
          .eq('id', member.id);
      } catch {
        // Hybrid fallback
      }
    }
    return member;
  }

  static async removeOrLeaveMember(circleId, memberId, callerTokens) {
    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const idx = localMembers.findIndex((m) => m.id === memberId && m.circle_id === circleId);
    if (idx === -1) throw Object.assign(new Error('Family member not found.'), { statusCode: 404 });

    const target = localMembers[idx];
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.has(m.member_token));
    const isSelf = tokens.has(target.member_token);
    const isOrganizer = callerMember?.role === 'organizer';
    if (!isSelf && !isOrganizer) {
      throw Object.assign(new Error('Not authorized to remove this member.'), { statusCode: 403 });
    }

    localMembers.splice(idx, 1);
    localChecklist.delete(`${circleId}::${target.id}`);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_members').delete().eq('id', target.id);
      } catch {
        // Hybrid fallback
      }
    }
    return target;
  }

  static async createTriageRequest(circleId, callerTokens, payload) {
    const circle = localCircles.find((c) => c.id === circleId);
    if (!circle) throw Object.assign(new Error('Family circle not found.'), { statusCode: 404 });

    const tokens = (Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean);
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.includes(m.member_token));
    if (!callerMember) {
      throw Object.assign(new Error('You must belong to this family circle to send a check request.'), { statusCode: 403 });
    }

    const rawMessage = String(payload.message_text || '').trim();
    if (rawMessage.length < 5) {
      throw Object.assign(new Error('Please describe or paste the suspicious message (at least 5 characters).'), {
        statusCode: 400,
      });
    }

    const sanitizedMsg = sanitizeText(rawMessage);
    const identifier = String(payload.identifier || '').trim().slice(0, 180);
    const analysis = analyzeSuspiciousMessage(rawMessage, identifier);

    let identifierMatchCount = 0;
    if (identifier.length >= 3) {
      const idCheck = await IncidentService.checkIdentifier(identifier);
      identifierMatchCount = idCheck.matchCount || 0;
      if (identifierMatchCount > 0) {
        analysis.findings.unshift(
          `Identifier "${identifier}" matched ${identifierMatchCount} existing FraudLens report(s)`
        );
        if (analysis.riskLevel === 'Low') analysis.riskLevel = 'High';
      }
    }

    const requestRecord = {
      id: crypto.randomUUID(),
      circle_id: circle.id,
      requester_token: callerMember.member_token,
      requester_name: payload.on_behalf_of ? String(payload.on_behalf_of).trim().slice(0, 100) : callerMember.display_name,
      message_text: sanitizedMsg,
      identifier,
      channel: String(payload.channel || 'WhatsApp').trim().slice(0, 60),
      amount_requested: String(payload.amount_requested || '').trim().slice(0, 60),
      auto_risk_level: analysis.riskLevel,
      auto_category: analysis.category,
      auto_findings: analysis.findings,
      status: 'pending',
      advisor_name: null,
      advisor_note: null,
      resolved_at: null,
      created_at: new Date().toISOString(),
    };

    localTriage.unshift(requestRecord);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_triage_requests').insert([requestRecord]);
      } catch {
        // Hybrid fallback
      }
    }

    // Notify other consenting family members via email so they can verify even if offline from the app
    const recipients = localMembers.filter(
      (m) =>
        m.circle_id === circle.id &&
        m.member_token !== callerMember.member_token &&
        m.consent_receive_alerts !== false &&
        Boolean(m.email)
    );
    const emailResult = await EmailService.sendFamilyTriageAlertEmail(recipients, circle, requestRecord);

    return {
      ...requestRecord,
      notified_emails_count: emailResult.count || recipients.length,
      email_alert_sent: Boolean(emailResult.sent),
    };
  }

  static async resolveTriageRequest(circleId, requestId, callerTokens, { status, advisor_note }) {
    const tokens = (Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean);
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.includes(m.member_token));
    if (!callerMember) {
      throw Object.assign(new Error('You must belong to this family circle to advise on requests.'), { statusCode: 403 });
    }

    const reqItem = localTriage.find((r) => r.id === requestId && r.circle_id === circleId);
    if (!reqItem) throw Object.assign(new Error('Verification request not found.'), { statusCode: 404 });

    const allowed = ['pending', 'safe', 'suspicious', 'scam_confirmed'];
    if (!allowed.includes(status)) {
      throw Object.assign(new Error('Invalid verification status.'), { statusCode: 400 });
    }

    reqItem.status = status;
    reqItem.advisor_name = callerMember.display_name;
    reqItem.advisor_note = String(advisor_note || '').trim().slice(0, 600);
    reqItem.resolved_at = new Date().toISOString();

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase
          .from('family_triage_requests')
          .update({
            status: reqItem.status,
            advisor_name: reqItem.advisor_name,
            advisor_note: reqItem.advisor_note,
            resolved_at: reqItem.resolved_at,
          })
          .eq('id', reqItem.id);
      } catch {
        // Hybrid fallback
      }
    }

    return reqItem;
  }

  static async toggleChecklistItem(circleId, memberId, itemId, completed, callerTokens) {
    const tokens = (Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean);
    const callerMember = localMembers.find((m) => m.circle_id === circleId && tokens.includes(m.member_token));
    if (!callerMember) {
      throw Object.assign(new Error('You must belong to this family circle to update its checklist.'), { statusCode: 403 });
    }

    const targetMember = localMembers.find((m) => m.id === memberId && m.circle_id === circleId);
    if (!targetMember) throw Object.assign(new Error('Family member not found.'), { statusCode: 404 });
    if (!FAMILY_CHECKLIST_CATALOG.some((i) => i.id === itemId)) {
      throw Object.assign(new Error('Checklist item not found.'), { statusCode: 404 });
    }

    const key = `${circleId}::${memberId}`;
    if (!localChecklist.has(key)) localChecklist.set(key, new Map());
    const memberMap = localChecklist.get(key);
    const record = {
      completed: Boolean(completed),
      updated_by: callerMember.display_name,
      updated_at: new Date().toISOString(),
    };
    memberMap.set(itemId, record);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('family_checklist_items').upsert(
          {
            circle_id: circleId,
            member_id: memberId,
            item_id: itemId,
            completed: record.completed,
            updated_by: record.updated_by,
            updated_at: record.updated_at,
          },
          { onConflict: 'circle_id,member_id,item_id' }
        );
      } catch {
        // Hybrid fallback
      }
    }

    return { member_id: memberId, item_id: itemId, ...record };
  }

  static async getCircleDashboard(circleId, callerTokens = [], callerEmail = '') {
    await syncFamilyFromSupabase();
    const circle = localCircles.find((c) => c.id === circleId);
    if (!circle) throw Object.assign(new Error('Family circle not found.'), { statusCode: 404 });

    const tokens = new Set((Array.isArray(callerTokens) ? callerTokens : [callerTokens]).filter(Boolean));
    const members = localMembers.filter((m) => m.circle_id === circleId);
    const callerMember = members.find((m) => matchesCaller(m, tokens, callerEmail));
    if (!callerMember) {
      throw Object.assign(new Error('Access denied: you are not a member of this family circle.'), { statusCode: 403 });
    }

    // 1. Triage requests (only from members who allow sharing checks, or caller's own)
    const allowedCheckTokens = new Set(
      members.filter((m) => m.consent_share_checks).map((m) => m.member_token)
    );
    const triageRequests = localTriage.filter(
      (r) => r.circle_id === circleId && (allowedCheckTokens.has(r.requester_token) || tokens.has(r.requester_token))
    );

    // 2. Consent-gated shared scam reports
    const consentedReportMembers = members.filter((m) => m.consent_share_reports);
    const consentedTokens = new Set(consentedReportMembers.map((m) => m.member_token));
    const tokenToMember = new Map(consentedReportMembers.map((m) => [m.member_token, m]));
    const allIncidents = await IncidentService.getAllForStats();
    const sharedReports = allIncidents
      .filter((inc) => inc.session_token && consentedTokens.has(inc.session_token))
      .slice(0, 20)
      .map((inc) => ({
        public_reference: inc.public_reference,
        title: inc.title,
        fraud_category: inc.fraud_category,
        platform: inc.platform,
        loss_range: inc.loss_range || 'None',
        incident_date: inc.incident_date,
        publication_status: inc.publication_status,
        sanitized_description: inc.sanitized_description,
        memberName: tokenToMember.get(inc.session_token)?.display_name || 'Family Member',
      }));

    // 3. Family Cyber Safety Checklist matrix
    const checklistProgress = members.map((m) => {
      const mMap = localChecklist.get(`${circleId}::${m.id}`) || new Map();
      const completedIds = FAMILY_CHECKLIST_CATALOG.filter((item) => mMap.get(item.id)?.completed).map((i) => i.id);
      return {
        memberId: m.id,
        displayName: m.display_name,
        relation: m.relation,
        completedIds,
        completedCount: completedIds.length,
        totalCount: FAMILY_CHECKLIST_CATALOG.length,
        percentage: Math.round((completedIds.length / FAMILY_CHECKLIST_CATALOG.length) * 100),
      };
    });

    const totalPossible = members.length * FAMILY_CHECKLIST_CATALOG.length;
    const totalDone = checklistProgress.reduce((s, p) => s + p.completedCount, 0);
    const readinessScore = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

    // 4. City-Specific Scam Alerts + Emerging Fraud Trends (only for members consenting to alerts)
    const alertCities = [...new Set(members.filter((m) => m.consent_receive_alerts && m.city).map((m) => m.city))];
    let cityAlerts = [];
    if (alertCities.length > 0) {
      const radar = await RadarService.getRadarSummary({ range: '30d' });
      cityAlerts = alertCities.map((cityName) => {
        const match = (radar.cities || []).find((c) => c.city.toLowerCase() === cityName.toLowerCase());
        const affectedMembers = members
          .filter((m) => m.consent_receive_alerts && m.city?.toLowerCase() === cityName.toLowerCase())
          .map((m) => m.display_name);
        return {
          city: match?.city || cityName,
          state: match?.state || 'India',
          riskLevel: match?.riskLevel || 'Watch',
          totalSignals: match?.totalSignals || 0,
          topScam: match?.topScam || 'General Phishing & UPI',
          safetyTip: match?.safetyTip || 'Never share OTPs, UPI PINs, or click unknown KYC links.',
          affectedMembers,
        };
      });
    }

    const surgeAlerts = IncidentService.getAlerts();

    return {
      circle,
      currentMember: callerMember,
      members,
      triageRequests,
      sharedReports,
      checklist: {
        catalog: FAMILY_CHECKLIST_CATALOG,
        byMember: checklistProgress,
        readinessScore,
      },
      cityAlerts,
      surgeAlerts,
    };
  }
}
