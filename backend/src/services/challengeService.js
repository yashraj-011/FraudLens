import crypto from 'crypto';
import { supabase, isLiveSupabase } from '../config/supabase.js';

// 15-Question Indian 2026 Scam Bank — each attempt draws 5 randomized questions with shuffled options
export const SCAM_CHALLENGE_QUESTIONS = [
  {
    id: 'q1-upi-collect',
    mockType: 'upi',
    category: 'UPI or Payment Fraud',
    badge: 'UPI App Notification',
    sender: 'Cashback_Rewards_Official@ybl',
    headline: 'Request of ₹4,500.00',
    mockLines: [
      'Message: "Congratulations! Approve & enter your UPI PIN to RECEIVE ₹4,500 festive cashback instantly."',
      'Action button shown: [ Pay ₹4,500 ]',
    ],
    prompt: 'You won a cashback contest and get this UPI popup. What is the truth?',
    options: [
      { id: 'a', label: 'Safe — entering UPI PIN verifies my bank account to receive cashback' },
      { id: 'b', label: 'SCAM — You NEVER enter a UPI PIN to receive money; approving deducts ₹4,500' },
      { id: 'c', label: 'Safe if the UPI handle ends with @ybl or @okaxis' },
    ],
    correctOptionId: 'b',
    explanation: 'Entering your UPI PIN ONLY sends money out of your account. Genuine refunds or cashbacks never require a PIN or QR scan.',
  },
  {
    id: 'q2-digital-arrest',
    mockType: 'videocall',
    category: 'Digital Arrest / KYC',
    badge: 'Incoming Video Call',
    sender: '+91 98XXX XXXXX • "Inspector Rajesh, Mumbai Cyber Crime"',
    headline: 'DIGITAL ARREST WARRANT — DO NOT DISCONNECT',
    mockLines: [
      'Caller in police uniform shows a fake CBI letterhead with your name.',
      'Says: "A FedEx parcel with drugs was linked to your Aadhaar. Stay on video call & transfer ₹85,000 to RBI Safe Account for verification."',
    ],
    prompt: 'What should you do immediately on this video call?',
    options: [
      { id: 'a', label: 'Stay on video call and transfer the verification amount so the warrant is cancelled' },
      { id: 'b', label: 'Share your Aadhaar photo to prove your innocence first' },
      { id: 'c', label: 'SCAM — Hang up immediately. Police/CBI NEVER do "Digital Arrests" or demand transfers over video calls' },
    ],
    correctOptionId: 'c',
    explanation: '"Digital Arrest" does not exist under Indian law. Real police never interrogate or ask for money transfers over WhatsApp/Skype video calls. Hang up and dial 1930.',
  },
  {
    id: 'q3-courier-sms',
    mockType: 'sms',
    category: 'Phishing or Malicious Link',
    badge: 'SMS Alert • AD-INFOSMS',
    sender: 'VM-DELVRY',
    headline: 'IndiaPost: Package held at warehouse',
    mockLines: [
      '"Your parcel could not be delivered due to incomplete address. Update within 2 hours or parcel returns: http://indiapost-track-in.xyz/pay?id=92"',
      '"Pay ₹10 redelivery fee using debit/credit card."',
    ],
    prompt: 'Which red flag proves this SMS is a phishing trap?',
    options: [
      { id: 'a', label: 'Unofficial .xyz domain + 2-hour urgency + asking for card details for a ₹10 fee' },
      { id: 'b', label: 'It is genuine because ₹10 is a small amount and mentions IndiaPost' },
      { id: 'c', label: 'Safe to open the link as long as you do not share your email' },
    ],
    correctOptionId: 'a',
    explanation: 'Official Indian government sites use .gov.in. Scammers use fake .xyz/.top links and tiny ₹10 fees to steal your card number, CVV, and OTP.',
  },
  {
    id: 'q4-whatsapp-trading',
    mockType: 'whatsapp',
    category: 'Investment Scam',
    badge: 'WhatsApp Group • 248 Members',
    sender: 'Admin: "SEBI Institutional VIP Stock Tips"',
    headline: '🔥 Today’s Guaranteed 35% Upper-Circuit IPO Pick!',
    mockLines: [
      '10+ group members post screenshots: "Thank you Sir! Made ₹1.4 Lakh profit today!"',
      'Admin: "Download our institutional trading APK app & deposit ₹25,000 to unlock VIP allotment."',
    ],
    prompt: 'Why are dozens of people posting profit screenshots in this group?',
    options: [
      { id: 'a', label: 'Proof that the trading app is genuinely profitable' },
      { id: 'b', label: 'SCAM — Most members are fake bots/accomplices; the APK shows fake profits and blocks withdrawals' },
      { id: 'c', label: 'Safe if you test with ₹25,000 first and withdraw tomorrow' },
    ],
    correctOptionId: 'b',
    explanation: 'Pig-butchering investment groups fill chats with fake accounts posting edited profit screenshots. Once you deposit larger sums into their fake app, withdrawals are permanently blocked.',
  },
  {
    id: 'q5-kyc-apk',
    mockType: 'kyc',
    category: 'Identity Theft',
    badge: 'WhatsApp Message',
    sender: 'Unknown Number • Bank Logo DP',
    headline: '⚠️ Urgent: Your Bank Account Will Be Blocked Tonight',
    mockLines: [
      '"Dear Customer, your PAN KYC is expired. Install attached file: Bank_KYC_Update_2026.apk to avoid account freeze at 11:59 PM."',
      'Attachment: Bank_KYC_Update_2026.apk (4.2 MB)',
    ],
    prompt: 'What happens if you install this .apk file on your Android phone?',
    options: [
      { id: 'a', label: 'It quickly updates your bank KYC without visiting the branch' },
      { id: 'b', label: 'Nothing harmful as long as you have antivirus installed' },
      { id: 'c', label: 'SCAM — It is spyware that silently reads your SMS OTPs and drains your bank account' },
    ],
    correctOptionId: 'c',
    explanation: 'Banks NEVER send .apk files on WhatsApp. Malicious APKs hijack SMS permissions to steal OTPs and take over your banking apps.',
  },
  {
    id: 'q6-job-task-deposit',
    mockType: 'whatsapp',
    category: 'Job Scam',
    badge: 'Telegram / WhatsApp Offer',
    sender: 'HR Priya • "Remote Hotel Review Agency"',
    headline: 'Earn ₹3,000–₹8,000 Daily Liking YouTube Videos!',
    mockLines: [
      'They actually pay you ₹150 for the first 3 tasks to build trust.',
      'Next: "Upgrade to Prepaid Merchant Task — deposit ₹5,000 to receive ₹6,800 back in 10 minutes!"',
    ],
    prompt: 'Since they already paid you ₹150 earlier, should you deposit ₹5,000?',
    options: [
      { id: 'a', label: 'Yes, receiving ₹150 proves the company is legitimate' },
      { id: 'b', label: 'SCAM — Paying ₹150 is bait; once you deposit ₹5,000+, they lock your funds behind larger "VIP tasks"' },
      { id: 'c', label: 'Safe if you only deposit ₹5,000 once and stop' },
    ],
    correctOptionId: 'b',
    explanation: 'Task-scam syndicates pay tiny initial payouts (₹150–₹300) as bait. Once you transfer larger sums, they demand ₹20,000–₹1,00,000 to "unfreeze" your balance.',
  },
  {
    id: 'q7-electricity-bill',
    mockType: 'sms',
    category: 'Phishing or Malicious Link',
    badge: 'SMS • Unknown Mobile Number',
    sender: '+91 84XXX XXXXX',
    headline: 'Electricity Power Disconnection Tonight at 9:30 PM',
    mockLines: [
      '"Dear consumer your electricity power will be disconnected tonight at 9.30 pm because your previous month bill was not updated."',
      '"Please immediately call Electricity Officer 84XXX-XXXXX."',
    ],
    prompt: 'You already paid your bill, but this SMS warns of disconnection in 2 hours. What do you do?',
    options: [
      { id: 'a', label: 'Call the mobile number immediately and install AnyDesk so they can update your bill' },
      { id: 'b', label: 'SCAM — Ignore/block the number and check your bill only on the official state electricity app or website' },
      { id: 'c', label: 'Pay ₹10 via the link they send on WhatsApp to keep electricity on' },
    ],
    correctOptionId: 'b',
    explanation: 'Electricity boards never send disconnection threats from personal 10-digit mobile numbers or ask you to install screen-sharing apps.',
  },
  {
    id: 'q8-olx-qr-army',
    mockType: 'upi',
    category: 'UPI or Payment Fraud',
    badge: 'OLX / Marketplace Buyer',
    sender: '"Capt. Vikram Singh (Army)" • WhatsApp',
    headline: 'Sending ₹18,000 Advance — Scan This QR Code',
    mockLines: [
      'Buyer agrees to buy your sofa without seeing it and sends a fake Army ID photo.',
      'Sends a QR code: "Scan this & enter PIN to RECEIVE ₹18,000 from our Army canteen account."',
    ],
    prompt: 'Why is the buyer asking you to scan a QR code to receive payment?',
    options: [
      { id: 'a', label: 'Army accounts require sellers to scan a QR code to receive money' },
      { id: 'b', label: 'SCAM — Scanning a QR code and entering your UPI PIN ALWAYS sends money FROM your account' },
      { id: 'c', label: 'Safe if they send ₹1 first as a test' },
    ],
    correctOptionId: 'b',
    explanation: 'The "Army/CISF Officer" marketplace scam is one of India’s most common UPI frauds. You never scan a QR code to receive money.',
  },
  {
    id: 'q9-echallan-apk',
    mockType: 'kyc',
    category: 'Phishing or Malicious Link',
    badge: 'WhatsApp / SMS Alert',
    sender: 'RTO-VAHAN-ALERT',
    headline: 'Traffic e-Challan Pending: ₹2,000 Fine',
    mockLines: [
      '"Your vehicle was caught overspeeding. View photo & pay fine immediately to avoid court summons."',
      'Attachment: Parivahan_eChallan_Receipt.apk',
    ],
    prompt: 'How should you verify a traffic e-Challan in India?',
    options: [
      { id: 'a', label: 'Install the attached .apk file to view the camera photo' },
      { id: 'b', label: 'SCAM — Delete the APK and check directly on echallan.parivahan.gov.in' },
      { id: 'c', label: 'Forward it to a friend to open on their phone first' },
    ],
    correctOptionId: 'b',
    explanation: 'Traffic police never distribute .apk files. Always verify fines directly on the official echallan.parivahan.gov.in portal.',
  },
  {
    id: 'q10-anydesk-support',
    mockType: 'videocall',
    category: 'Identity Theft',
    badge: 'Customer Care Call',
    sender: 'Google Search "Helpline" Number',
    headline: 'Refund Processing — Share Your 9-Digit AnyDesk Code',
    mockLines: [
      'You googled a flight/bank customer care number and called the first result.',
      'Agent says: "Download AnyDesk / QuickSupport from Play Store and read the 9-digit code so I can credit your refund."',
    ],
    prompt: 'What happens if you share the 9-digit remote-access code?',
    options: [
      { id: 'a', label: 'The agent can safely deposit the refund into your bank' },
      { id: 'b', label: 'SCAM — They get live full control of your screen, see your OTPs/PINs, and drain your accounts' },
      { id: 'c', label: 'Safe as long as you do not tell them your ATM PIN' },
    ],
    correctOptionId: 'b',
    explanation: 'Scammers plant fake customer-care numbers on Google Maps & search ads. Never install remote-access apps (AnyDesk, TeamViewer, RustDesk) for any refund.',
  },
  {
    id: 'q11-ai-voice-clone',
    mockType: 'videocall',
    category: 'Sextortion or Online Blackmail',
    badge: 'Emergency Phone Call',
    sender: 'Unknown Number • Sounds Exactly Like Your Relative',
    headline: '"I Met With an Accident — Send ₹40,000 Urgent!"',
    mockLines: [
      'Panicked voice sounding just like your cousin/parent says their phone broke and hospital needs ₹40,000 on a stranger’s UPI immediately.',
      'Caller begs: "Please don’t call anyone else, just send it now!"',
    ],
    prompt: 'What is the smartest 10-second verification step?',
    options: [
      { id: 'a', label: 'Transfer ₹40,000 immediately because the voice sounds 100% real' },
      { id: 'b', label: 'Hang up and call your relative directly on their saved number (or ask a personal family question only they know)' },
      { id: 'c', label: 'Send ₹10,000 first to check if it reaches the hospital' },
    ],
    correctOptionId: 'b',
    explanation: 'AI voice cloning can mimic someone’s voice from just 5 seconds of an Instagram Reel or WhatsApp audio. Always hang up and verify on their real number.',
  },
  {
    id: 'q12-instagram-store',
    mockType: 'sms',
    category: 'Online Shopping Fraud',
    badge: 'Instagram Sponsored Ad',
    sender: '@mega_iphone_factory_deals_in',
    headline: 'iPhone 16 Pro Max — ₹19,999 Only! (2 Hours Left)',
    mockLines: [
      'Website: mega-deals-india-offer.shop (created 4 days ago, comments turned OFF).',
      'Checkout says: "No Cash on Delivery. Pay full ₹19,999 via UPI QR only."',
    ],
    prompt: 'Which combination of clues confirms this is a fake shopping store?',
    options: [
      { id: 'a', label: 'Unrealistic 85% discount + comments disabled + newly created .shop domain + UPI-only (no COD)' },
      { id: 'b', label: 'It must be real because Instagram approved the sponsored ad' },
      { id: 'c', label: 'Safe if the page has 50,000 followers' },
    ],
    correctOptionId: 'a',
    explanation: 'Scammers buy fake followers and run paid Instagram ads. Unrealistic prices, disabled comments, and prepaid-only UPI checkouts are classic shopping-fraud red flags.',
  },
  {
    id: 'q13-sim-swap',
    mockType: 'sms',
    category: 'Identity Theft',
    badge: 'Telecom Call • eSIM Upgrade',
    sender: '"Jio / Airtel Executive"',
    headline: 'Your SIM Will Stop in 1 Hour — Forward This SMS to 121',
    mockLines: [
      'Caller says your 4G SIM must be upgraded to 5G eSIM right now.',
      'Asks you to forward an incoming SMS containing a 20-digit SIM number or approve a SIM-change request.',
    ],
    prompt: 'Why is the caller desperate for you to forward that SMS?',
    options: [
      { id: 'a', label: 'To activate free 5G speed on your phone' },
      { id: 'b', label: 'SCAM — It triggers a SIM Swap that disconnects your SIM and sends all your bank OTPs to the scammer’s phone' },
      { id: 'c', label: 'Safe because 121 is a real telecom number' },
    ],
    correctOptionId: 'b',
    explanation: 'Forwarding a SIM-swap confirmation to 121/199 transfers your mobile number to the fraudster’s SIM, letting them hijack every OTP and bank account.',
  },
  {
    id: 'q14-sextortion-video',
    mockType: 'videocall',
    category: 'Sextortion or Online Blackmail',
    badge: 'Unknown WhatsApp Video Call',
    sender: 'Unknown Profile • 11:45 PM',
    headline: 'Screen-Recorded Call — Pay ₹25,000 or We Send to Contacts',
    mockLines: [
      'A stranger video-calls you, plays an explicit clip for 3 seconds, records your face beside it, and threatens to send it to your family/Instagram followers.',
      'Demands ₹25,000 via UPI right now to "delete the video".',
    ],
    prompt: 'What is the right response if targeted by online blackmail/sextortion?',
    options: [
      { id: 'a', label: 'Pay ₹25,000 quickly so they delete the recording' },
      { id: 'b', label: 'NEVER pay — paying leads to endless demands. Block them, lock social privacy, save screenshots, and report on cybercrime.gov.in' },
      { id: 'c', label: 'Keep chatting with them to negotiate a smaller amount' },
    ],
    correctOptionId: 'b',
    explanation: 'Sextortionists NEVER delete videos after payment—they immediately demand more money. Stop all contact, save evidence, make your Instagram/Facebook private, and file a confidential report on cybercrime.gov.in.',
  },
  {
    id: 'q15-loan-app-trap',
    mockType: 'kyc',
    category: 'Online Shopping Fraud',
    badge: 'Instant Loan Ad',
    sender: '"FastCash 5-Min Loan App"',
    headline: '₹50,000 Loan Approved — Zero CIBIL, Just Allow Contacts & Gallery!',
    mockLines: [
      'App is NOT on Google Play Store (downloaded via link) and asks for full access to your Contacts, Photos, and SMS.',
      'Disburses ₹3,200 instead of ₹5,000 and demands ₹6,500 back in 7 days.',
    ],
    prompt: 'Why do illegal loan apps demand Contacts and Gallery permissions?',
    options: [
      { id: 'a', label: 'To check if you have enough friends for a referral bonus' },
      { id: 'b', label: 'SCAM — They harvest your contacts & photos to harass your family with morphed images if you refuse their illegal interest' },
      { id: 'c', label: 'Normal RBI requirement for instant loans' },
    ],
    correctOptionId: 'b',
    explanation: 'RBI-registered lenders NEVER ask for Contacts/Gallery permissions or threaten your relatives. Only borrow from RBI-registered banks/NBFCs on official app stores.',
  },
];

// Default open national contest so existing website users always have a live contest to try out
const DEFAULT_PUBLIC_CONTEST = {
  id: '00000000-0000-4000-8000-000000002026',
  code: 'INDIA2026',
  title: 'All-India Cyber Safety Challenge 2026',
  description: 'Open national skill challenge for all FraudLens users and students across India. Score 5/5 in the fastest time to top the leaderboard!',
  institution: 'Open All-India (Website & Community)',
  sponsor_name: 'FraudLens Cyber Awareness Initiative',
  prize_pool: 'Top 3 Featured + Verified Cyber-Smart Certificates',
  entry_fee: 0,
  visibility: 'public',
  status: 'live',
  created_by: 'system',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

let localContests = [DEFAULT_PUBLIC_CONTEST];
let localEntries = [];
let lastSync = 0;
// Active started attempts: `${code}::${email}` -> { startedAt, questions }
const activeAttempts = new Map();

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeCode(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

async function syncFromSupabase() {
  if (!isLiveSupabase || !supabase || process.env.NODE_ENV === 'test') return;
  const now = Date.now();
  if (now - lastSync < 15_000) return;
  lastSync = now;
  try {
    const [cRes, eRes] = await Promise.allSettled([
      supabase.from('scam_contests').select('*').order('created_at', { ascending: false }),
      supabase.from('contest_entries').select('*').order('score', { ascending: false }).order('time_taken_ms', { ascending: true }).limit(1000),
    ]);

    if (cRes.status === 'fulfilled' && !cRes.value.error && Array.isArray(cRes.value.data)) {
      const dbCodes = new Set(cRes.value.data.map((c) => c.code));
      localContests = [
        ...cRes.value.data,
        ...localContests.filter((c) => !dbCodes.has(c.code)),
      ];
    }

    if (eRes.status === 'fulfilled' && !eRes.value.error && Array.isArray(eRes.value.data)) {
      const dbIds = new Set(eRes.value.data.map((e) => e.id));
      localEntries = [
        ...eRes.value.data,
        ...localEntries.filter((e) => !dbIds.has(e.id)),
      ];
    }
  } catch {
    // Gracefully stay in-memory if migration 008 hasn't been applied yet
  }
}

export class ChallengeService {
  static getPublicQuestions(count = 5) {
    // Draw `count` randomized questions with shuffled options so adjacent auditorium students get unique sets
    const picked = shuffleArray(SCAM_CHALLENGE_QUESTIONS).slice(0, Math.min(count, SCAM_CHALLENGE_QUESTIONS.length));
    return picked.map(({ correctOptionId, options, ...rest }) => ({
      ...rest,
      options: shuffleArray(options),
    }));
  }

  static gradeAnswers(answers = {}, questionIds = null) {
    const qMap = new Map(SCAM_CHALLENGE_QUESTIONS.map((q) => [q.id, q]));
    const targetIds = Array.isArray(questionIds) && questionIds.length > 0
      ? questionIds.filter((id) => qMap.has(id))
      : Object.keys(answers || {}).filter((id) => qMap.has(id));

    const evaluatedQuestions =
      targetIds.length > 0
        ? targetIds.map((id) => qMap.get(id))
        : SCAM_CHALLENGE_QUESTIONS.slice(0, 5);

    let score = 0;
    const results = evaluatedQuestions.map((q) => {
      const chosen = String(answers[q.id] || '').trim().toLowerCase();
      const isCorrect = chosen === q.correctOptionId;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        category: q.category,
        chosenOptionId: chosen,
        correctOptionId: q.correctOptionId,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = evaluatedQuestions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const tier =
      percentage === 100
        ? { title: 'Scam-Proof Legend', badge: '🛡️', level: 'elite' }
        : percentage >= 80
          ? { title: 'Scam-Proof Pro', badge: '🛡️', level: 'strong' }
          : percentage >= 60
            ? { title: 'Alert Citizen', badge: '⚡', level: 'moderate' }
            : { title: 'High Risk — Stay Careful!', badge: '⚠️', level: 'risk' };

    const certificateId =
      percentage >= 60
        ? `FL-CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
        : null;

    return { score, total, percentage, tier, certificateId, results };
  }

  static async listPublicContests() {
    await syncFromSupabase();
    return localContests
      .filter((c) => c.visibility === 'public' && c.status !== 'archived')
      .map((c) => ({
        ...c,
        participant_count: localEntries.filter((e) => e.contest_code === c.code).length,
      }));
  }

  static async listAllAdminContests() {
    await syncFromSupabase();
    return localContests.map((c) => ({
      ...c,
      participant_count: localEntries.filter((e) => e.contest_code === c.code).length,
    }));
  }

  static async getContestByCode(code) {
    await syncFromSupabase();
    const norm = normalizeCode(code);
    const contest = localContests.find((c) => c.code === norm);
    if (!contest) {
      const err = new Error(`No contest found with code "${norm || code}". Please check the room code.`);
      err.statusCode = 404;
      throw err;
    }

    const entries = localEntries
      .filter((e) => e.contest_code === norm)
      .sort((a, b) => b.score - a.score || a.time_taken_ms - b.time_taken_ms || new Date(a.created_at) - new Date(b.created_at));

    const leaderboard = entries.slice(0, 25).map((e, idx) => ({
      rank: idx + 1,
      id: e.id,
      participant_name: e.participant_name,
      institution: e.institution || 'Participant',
      score: e.score,
      total_questions: e.total_questions,
      time_taken_ms: e.time_taken_ms,
      created_at: e.created_at,
    }));

    return {
      contest: {
        ...contest,
        participant_count: entries.length,
      },
      leaderboard,
    };
  }

  static async createContest(data, adminEmail) {
    await syncFromSupabase();
    const title = String(data.title || '').trim();
    if (title.length < 3) {
      const err = new Error('Contest title must be at least 3 characters.');
      err.statusCode = 400;
      throw err;
    }

    const code =
      normalizeCode(data.code) ||
      `FL${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    if (localContests.some((c) => c.code === code)) {
      const err = new Error(`Room code "${code}" is already in use. Choose another code.`);
      err.statusCode = 409;
      throw err;
    }

    const entryFee = Math.max(0, Math.round(Number(data.entry_fee) || 0));
    const contest = {
      id: crypto.randomUUID(),
      code,
      title,
      description: String(data.description || '').trim(),
      institution: String(data.institution || 'Open All-India').trim(),
      sponsor_name: String(data.sponsor_name || '').trim(),
      prize_pool: String(data.prize_pool || 'Certificates & Prizes').trim(),
      entry_fee: entryFee,
      visibility: data.visibility === 'private' ? 'private' : 'public',
      status: ['upcoming', 'live', 'ended'].includes(data.status) ? data.status : 'live',
      created_by: adminEmail || 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localContests.unshift(contest);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('scam_contests').insert([contest]);
      } catch {
        // Keep in-memory if migration not yet applied
      }
    }

    return contest;
  }

  static async updateContestStatus(code, status) {
    const norm = normalizeCode(code);
    const contest = localContests.find((c) => c.code === norm);
    if (!contest) {
      const err = new Error('Contest not found.');
      err.statusCode = 404;
      throw err;
    }
    if (!['upcoming', 'live', 'ended'].includes(status)) {
      const err = new Error('Invalid status.');
      err.statusCode = 400;
      throw err;
    }
    contest.status = status;
    contest.updated_at = new Date().toISOString();

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('scam_contests').update({ status, updated_at: contest.updated_at }).eq('code', norm);
      } catch {
        // Ignore DB error if table not migrated
      }
    }

    return contest;
  }

  static async deleteContest(code) {
    const norm = normalizeCode(code);
    const idx = localContests.findIndex((c) => c.code === norm);
    if (idx === -1) {
      const err = new Error('Contest not found.');
      err.statusCode = 404;
      throw err;
    }
    const [removed] = localContests.splice(idx, 1);
    localEntries = localEntries.filter((e) => e.contest_code !== norm);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('scam_contests').delete().eq('code', norm);
      } catch {
        // Ignore if not migrated
      }
    }
    return removed;
  }

  static async startContestAttempt({ code, email, participant_name }) {
    await syncFromSupabase();
    const norm = normalizeCode(code);
    const contest = localContests.find((c) => c.code === norm);
    if (!contest) {
      const err = new Error('Contest not found.');
      err.statusCode = 404;
      throw err;
    }
    if (contest.status !== 'live') {
      const err = new Error(`This contest is currently ${contest.status} and is not accepting entries.`);
      err.statusCode = 400;
      throw err;
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(participant_name || '').trim();
    if (cleanName.length < 2 || !cleanEmail.includes('@')) {
      const err = new Error('Please enter your full name and a valid email address.');
      err.statusCode = 400;
      throw err;
    }

    const alreadySubmitted = localEntries.find(
      (e) => e.contest_code === norm && e.email.toLowerCase() === cleanEmail
    );
    if (alreadySubmitted) {
      const err = new Error('You have already completed this contest with this email.');
      err.statusCode = 409;
      throw err;
    }

    const attemptKey = `${norm}::${cleanEmail}`;
    const existing = activeAttempts.get(attemptKey);
    if (existing) {
      const elapsedSec = Math.floor((Date.now() - existing.startedAt) / 1000);
      const remainingSeconds = Math.max(1, 60 - elapsedSec);
      return {
        resumed: true,
        started_at: existing.startedAt,
        remaining_seconds: remainingSeconds,
        questions: existing.questions,
      };
    }

    const questions = this.getPublicQuestions(5);
    const startedAt = Date.now();
    activeAttempts.set(attemptKey, { startedAt, questions });

    return {
      resumed: false,
      started_at: startedAt,
      remaining_seconds: 60,
      questions,
    };
  }

  static async submitContestEntry({
    code,
    user_id,
    participant_name,
    email,
    phone,
    institution,
    answers,
    question_ids,
    time_taken_ms,
    payment_status,
    razorpay_order_id,
    razorpay_payment_id,
  }) {
    await syncFromSupabase();
    const norm = normalizeCode(code);
    const contest = localContests.find((c) => c.code === norm);
    if (!contest) {
      const err = new Error('Contest not found.');
      err.statusCode = 404;
      throw err;
    }
    if (contest.status !== 'live') {
      const err = new Error(`This contest is currently ${contest.status} and is not accepting submissions.`);
      err.statusCode = 400;
      throw err;
    }

    const cleanName = String(participant_name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    if (cleanName.length < 2 || !cleanEmail.includes('@')) {
      const err = new Error('Please enter your full name and a valid email address.');
      err.statusCode = 400;
      throw err;
    }

    // Enforce 1 attempt per email per contest
    const alreadySubmitted = localEntries.find(
      (e) => e.contest_code === norm && e.email.toLowerCase() === cleanEmail
    );
    if (alreadySubmitted) {
      const err = new Error('You have already submitted an entry for this contest with this email.');
      err.statusCode = 409;
      throw err;
    }

    if (contest.entry_fee > 0 && payment_status !== 'paid' && payment_status !== 'demo_paid') {
      const err = new Error(`This contest requires the ₹${contest.entry_fee} entry fee payment before submitting.`);
      err.statusCode = 402;
      throw err;
    }

    const attemptKey = `${norm}::${cleanEmail}`;
    const activeAttempt = activeAttempts.get(attemptKey);
    const assignedIds = activeAttempt ? activeAttempt.questions.map((q) => q.id) : question_ids;

    const graded = this.gradeAnswers(answers, assignedIds);
    const serverElapsed = activeAttempt ? Date.now() - activeAttempt.startedAt : Number(time_taken_ms) || 60_000;
    const clampedTime = Math.min(180_000, Math.max(2_000, Math.round(serverElapsed)));
    activeAttempts.delete(attemptKey);

    const entry = {
      id: crypto.randomUUID(),
      contest_id: contest.id,
      contest_code: norm,
      user_id: user_id || null,
      participant_name: cleanName.slice(0, 140),
      email: cleanEmail.slice(0, 180),
      phone: cleanPhone.slice(0, 30),
      institution: String(institution || '').trim().slice(0, 160),
      score: graded.score,
      total_questions: graded.total,
      time_taken_ms: clampedTime,
      payment_status: contest.entry_fee > 0 ? (payment_status || 'paid') : 'free',
      razorpay_order_id: razorpay_order_id || null,
      razorpay_payment_id: razorpay_payment_id || null,
      created_at: new Date().toISOString(),
    };

    localEntries.push(entry);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('contest_entries').insert([entry]);
      } catch {
        // Keep in-memory if migration not yet applied
      }
    }

    const { leaderboard } = await this.getContestByCode(norm);
    const rankIndex = leaderboard.findIndex((r) => r.id === entry.id);

    return {
      entry,
      rank: rankIndex >= 0 ? rankIndex + 1 : leaderboard.length + 1,
      graded,
      leaderboard,
    };
  }

  static async getAdminContestEntries(code) {
    await syncFromSupabase();
    const norm = normalizeCode(code);
    return localEntries
      .filter((e) => e.contest_code === norm)
      .sort((a, b) => b.score - a.score || a.time_taken_ms - b.time_taken_ms);
  }
}
