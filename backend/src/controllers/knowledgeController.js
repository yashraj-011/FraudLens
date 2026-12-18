import { IncidentService } from '../services/incidentService.js';

const JOURNEY_TEMPLATES = {
  investment: {
    category: 'Investment Scam',
    title: 'From unsolicited trading tip to blocked withdrawal',
    stages: [
      { stageNumber: 1, name: 'Unexpected contact', description: 'An unknown person adds you to a WhatsApp/Telegram trading group or runs a social ad.', warningSign: 'Unsolicited stock/crypto advice', action: 'Leave unknown investment groups immediately.' },
      { stageNumber: 2, name: 'Investment offered', description: 'An exclusive, high-return IPO, stock, or crypto pooling opportunity is pitched.', warningSign: 'Guaranteed or unusually high daily returns', action: 'Check SEBI/RBI registration before investing.' },
      { stageNumber: 3, name: 'Initial profits shown', description: 'A fake trading app or small initial payout makes the scheme appear legitimate.', warningSign: 'Profits only visible on an unverified app', action: 'Never install sideloaded trading APKs.' },
      { stageNumber: 4, name: 'More funds encouraged', description: 'You are urged to deposit larger amounts into personal/mule bank accounts.', warningSign: 'Deposits asked into unrelated personal UPI/bank accounts', action: 'Legitimate brokers never collect funds in personal accounts.' },
      { stageNumber: 5, name: 'Withdrawal blocked', description: 'Cash-out is frozen unless you pay an extra 15–30% "tax" or "release fee".', warningSign: 'Upfront fee required to release your own money', action: 'Stop paying immediately—this is the trap.' },
      { stageNumber: 6, name: 'Contact stops', description: 'Once you refuse to pay more, the group removes you and disappears.', warningSign: 'Sudden blocking or deleted accounts', action: 'Call 1930 immediately with all UTR numbers.' },
    ],
  },
  upi: {
    category: 'UPI or Payment Fraud',
    title: 'From fake refund or collect request to instant debit',
    stages: [
      { stageNumber: 1, name: 'Pretext created', description: 'A buyer, seller, or fake customer-care caller offers a refund or instant payment.', warningSign: 'Caller insists on staying on the line to "guide" you', action: 'Never follow payment instructions from strangers on a call.' },
      { stageNumber: 2, name: 'Collect request / QR sent', description: 'Scammer sends a UPI Collect Request or QR code claiming it is to receive money.', warningSign: 'Asked to scan a QR or tap "Pay" to receive funds', action: 'Remember: QR and UPI PIN are ONLY for sending money.' },
      { stageNumber: 3, name: 'Urgency applied', description: 'Scammer rushes you with a "link expiring in 2 minutes" excuse.', warningSign: 'Artificial urgency preventing you from reading the screen', action: 'Pause and read the UPI prompt carefully.' },
      { stageNumber: 4, name: 'UPI PIN entered', description: 'Entering the PIN authorizes an outgoing transfer to a mule account.', warningSign: 'Money debited instead of credited', action: 'Call 1930 within the Golden Hour (under 2 hours).' },
      { stageNumber: 5, name: 'Fake reversal attempt', description: 'Scammer claims it was a "glitch" and asks you to repeat the step to reverse it.', warningSign: 'Asking for a second transaction to refund the first', action: 'Hang up immediately and raise a bank/NPCI dispute.' },
    ],
  },
  phishing: {
    category: 'Phishing',
    title: 'From spoofed SMS/link to credential compromise',
    stages: [
      { stageNumber: 1, name: 'Spoofed alert received', description: 'An SMS, WhatsApp, or email claims your KYC, bank account, or parcel is blocked.', warningSign: 'Shortened or misspelled domain link', action: 'Never click links in unexpected bank/courier alerts.' },
      { stageNumber: 2, name: 'Fake portal opened', description: 'The link opens a lookalike bank, courier, or government login page.', warningSign: 'URL does not match the official bank domain', action: 'Close the tab immediately.' },
      { stageNumber: 3, name: 'Credentials / OTP entered', description: 'The fake form collects your login, card details, or OTP in real time.', warningSign: 'Asking for card CVV, PIN, or OTP for "KYC"', action: 'Change passwords from a clean device immediately.' },
      { stageNumber: 4, name: 'Account takeover', description: 'Attacker logs into your banking, email, or WhatsApp account.', warningSign: 'Unrecognized login alerts or linked devices', action: 'Log out all active sessions and enable 2FA.' },
      { stageNumber: 5, name: 'Unauthorized transfer', description: 'Funds are drained or contacts are messaged from your compromised account.', warningSign: 'Unexpected debit SMS or friends reporting odd messages', action: 'Freeze cards, call 1930, and warn contacts.' },
    ],
  },
  shopping: {
    category: 'Online Shopping Fraud',
    title: 'From too-good-to-be-true listing to non-delivery',
    stages: [
      { stageNumber: 1, name: 'Heavy discount ad', description: 'A social media ad or fake website offers branded electronics/clothes at 70–90% off.', warningSign: 'Unrealistic discounts with no COD or verified reviews', action: 'Verify the store domain age and independent reviews.' },
      { stageNumber: 2, name: 'Off-platform payment', description: 'Seller asks for advance UPI payment instead of marketplace checkout.', warningSign: 'Payment requested to a personal UPI ID', action: 'Avoid paying strangers directly outside protected checkouts.' },
      { stageNumber: 3, name: 'Fake tracking / extra fee', description: 'A fake courier receipt is sent, followed by demands for "GST" or "delivery insurance".', warningSign: 'Extra fees demanded after full payment', action: 'Do not pay additional release charges.' },
      { stageNumber: 4, name: 'Item never arrives', description: 'Order is never delivered or a worthless empty/brick parcel arrives.', warningSign: 'Tracking stops updating or phone goes unreachable', action: 'Dispute payment with bank/UPI app and report on 1930 / 1915.' },
      { stageNumber: 5, name: 'Seller blocks buyer', description: 'The Instagram page or WhatsApp number blocks you.', warningSign: 'Profile disappears or comments are disabled', action: 'Preserve listing screenshots and file on cybercrime.gov.in.' },
    ],
  },
  job: {
    category: 'Job Fraud',
    title: 'From easy part-time offer to prepaid task trap',
    stages: [
      { stageNumber: 1, name: 'Unsolicited job message', description: 'A recruiter messages on WhatsApp/Telegram offering ₹2,000–₹5,000/day for simple likes/reviews.', warningSign: 'High daily pay for zero-skill tasks', action: 'Ignore unsolicited WhatsApp/Telegram job offers.' },
      { stageNumber: 2, name: 'Small initial payout', description: 'Scammer pays ₹150–₹300 for the first 2–3 tasks to build trust.', warningSign: 'Tiny instant payout used as a psychological hook', action: 'Recognise the hook—do not proceed to paid tasks.' },
      { stageNumber: 3, name: 'Prepaid "VIP task" demanded', description: 'You are added to a Telegram group and told to deposit ₹2,000+ to unlock higher commissions.', warningSign: 'Paying money to earn salary or tasks', action: 'Legitimate jobs never ask you to deposit money.' },
      { stageNumber: 4, name: 'Escalating "error" penalties', description: 'When you try to withdraw, they claim you made a "mistake" and must deposit ₹20,000+ to unfreeze.', warningSign: 'Repeated deposits demanded to recover earlier deposits', action: 'Stop paying immediately—sunk costs cannot be recovered by paying more.' },
      { stageNumber: 5, name: 'Account frozen & removed', description: 'Admins kick you from the group and freeze the fake wallet.', warningSign: 'Sudden removal from Telegram group', action: 'Report all mule UPI IDs and UTRs to 1930.' },
    ],
  },
  blackmail: {
    category: 'Sextortion / Online Blackmail',
    title: 'From unexpected contact to repeated threats',
    stages: [
      { stageNumber: 1, name: 'Unexpected contact', description: 'An unknown profile initiates a friendly chat or sudden video call.', warningSign: 'Unfamiliar account pushing quickly for a video call', action: 'Do not answer video calls from unknown numbers.' },
      { stageNumber: 2, name: 'Recording alleged', description: 'The caller claims to have recorded or morphed compromising footage.', warningSign: 'Unverified claims designed to trigger panic', action: 'Stay calm and do not engage in negotiation.' },
      { stageNumber: 3, name: 'Exposure threatened', description: 'Scammer threatens to send the clip to your family or social media followers.', warningSign: 'Urgency and reputational fear', action: 'Lock your social profiles to Private and hide friend lists.' },
      { stageNumber: 4, name: 'Money demanded', description: 'Immediate UPI transfer is demanded to "delete" the alleged video.', warningSign: 'Payment never guarantees deletion', action: 'Do NOT pay—paying leads to repeat demands.' },
      { stageNumber: 5, name: 'Report & protect', description: 'Cutting contact, hashing imagery via StopNCII, and filing on cybercrime.gov.in stops escalation.', warningSign: 'Repeated calls from new numbers', action: 'Block all numbers and report on cybercrime.gov.in.' },
    ],
  },
  identity: {
    category: 'Identity Theft',
    title: 'From leaked KYC document to unauthorized SIM or loan',
    stages: [
      { stageNumber: 1, name: 'ID details exposed', description: 'Aadhaar, PAN, or KYC selfie is shared on a fake job/loan/verification form.', warningSign: 'Unverified site asking for full Aadhaar/PAN & selfie', action: 'Use masked Aadhaar only on verified portals.' },
      { stageNumber: 2, name: 'Unauthorized SIM / KYC', description: 'Fraudster attempts to issue a SIM card or open a wallet/loan using your ID.', warningSign: 'Unexpected KYC or SIM activation SMS', action: 'Check active SIMs on Sanchar Saathi (TAFCOP).' },
      { stageNumber: 3, name: 'Biometric / OTP probe', description: 'Scammer tries biometric authentication or calls pretending to be telecom/bank staff.', warningSign: 'Unrequested OTPs arriving on your phone', action: 'Lock Aadhaar biometrics in mAadhaar.' },
      { stageNumber: 4, name: 'Credit / account misuse', description: 'Unauthorized instant loans or impersonated social accounts appear in your name.', warningSign: 'Unknown loan enquiries on CIBIL report', action: 'Dispute with the lender and file on cybercrime.gov.in.' },
    ],
  },
};

function pickJourneyTemplate(category = '') {
  const c = category.toLowerCase();
  if (c.includes('blackmail') || c.includes('sextortion')) return JOURNEY_TEMPLATES.blackmail;
  if (c.includes('upi') || c.includes('payment')) return JOURNEY_TEMPLATES.upi;
  if (c.includes('phish') || c.includes('link')) return JOURNEY_TEMPLATES.phishing;
  if (c.includes('shop')) return JOURNEY_TEMPLATES.shopping;
  if (c.includes('job') || c.includes('task')) return JOURNEY_TEMPLATES.job;
  if (c.includes('identity')) return JOURNEY_TEMPLATES.identity;
  return JOURNEY_TEMPLATES.investment;
}

export class KnowledgeController {
  static getFraudCategories(req, res) {
    const categories = [
      { name: 'UPI or Payment Fraud', icon: 'wallet', count: '284 sample reports', description: 'Payment request or transfer' },
      { name: 'Investment Scam', icon: 'chart', count: '196 sample reports', description: 'Trading, crypto, or returns' },
      { name: 'Phishing or Malicious Link', icon: 'link', count: '167 sample reports', description: 'Fake site or credential request' },
      { name: 'Online Shopping Fraud', icon: 'shopping', count: '124 sample reports', description: 'Fake store or undelivered goods' },
      { name: 'Job Scam', icon: 'briefcase', count: '98 sample reports', description: 'Work-from-home or deposit tasks' },
      { name: 'Sextortion or Online Blackmail', icon: 'phone', count: '76 sample reports', description: 'Video calls or exposure threats' },
      { name: 'Identity Theft', icon: 'user', count: '63 sample reports', description: 'Account takeover or SIM swap' },
      { name: 'Other Online Fraud', icon: 'alert', count: '45 sample reports', description: 'Reported online incident' },
    ];
    res.json({ success: true, data: categories });
  }

  static async getJourney(req, res, next) {
    try {
      const requestedCategory = req.params.category || 'Investment Scam';
      const template = pickJourneyTemplate(requestedCategory);
      const allIncidents = await IncidentService.getAllForStats();
      const catLower = template.category.toLowerCase().split(' ')[0];
      const matchingIncidents = allIncidents.filter((inc) =>
        (inc.fraud_category || '').toLowerCase().includes(catLower)
      );
      const totalInCat = matchingIncidents.length;

      const stages = template.stages.map((st, idx) => {
        // Compute live stage count from real matching reports when available
        const stageWord = st.name.toLowerCase().split(' ')[0];
        const stageHits = matchingIncidents.filter((inc) =>
          (inc.fraud_journey_stages || []).some((s) => s.toLowerCase().includes(stageWord)) ||
          (inc.sanitized_description || '').toLowerCase().includes(stageWord)
        ).length;
        const count = stageHits > 0 ? stageHits : Math.max(1, totalInCat - Math.floor(idx / 2));
        return {
          ...st,
          reportsCount: String(totalInCat > 0 ? Math.min(count, totalInCat) : 0),
        };
      });

      const liveQuotes = matchingIncidents
        .filter((inc) => inc.sanitized_description && inc.sanitized_description.length > 25)
        .slice(0, 3)
        .map((inc) => `“${inc.sanitized_description.slice(0, 150).trim()}${inc.sanitized_description.length > 150 ? '…' : ''}”`);

      res.json({
        success: true,
        data: {
          category: requestedCategory,
          title: template.title,
          subtitle:
            totalInCat > 0
              ? `Based on ${totalInCat} reported ${template.category} incident${totalInCat === 1 ? '' : 's'} in FraudLens`
              : `Standard progression model for ${template.category}`,
          totalReports: totalInCat,
          stages,
          quotes: liveQuotes,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static getPatterns(req, res) {
    const patterns = [
      { id: 'pat-1', title: 'Initial-profit investment loop', category: 'Investment Scam', description: 'A small apparent return builds trust before larger deposits and withdrawal barriers.', warnings: ['Initial returns', 'Blocked withdrawal'], icon: 'chart', sampleCount: 28 },
      { id: 'pat-2', title: 'Urgent account verification link', category: 'Phishing', description: 'Messages create urgency and direct people to a lookalike login or payment page.', warnings: ['Urgency', 'External link'], icon: 'link', sampleCount: 25 },
      { id: 'pat-3', title: 'Remote job task deposits', category: 'Job Scam', description: 'Simple paid tasks lead to requests for deposits to unlock higher-value assignments.', warnings: ['Easy earnings', 'Advance fee'], icon: 'briefcase', sampleCount: 22 },
      { id: 'pat-4', title: 'Marketplace seller payment request', category: 'Online Shopping Fraud', description: 'A buyer or seller moves payment outside the marketplace protection flow.', warnings: ['Off-platform contact', 'Payment link'], icon: 'shopping', sampleCount: 19 },
      { id: 'pat-5', title: 'Video-call exposure threat', category: 'Online Blackmail', description: 'An alleged recording is used to demand immediate and repeated payments.', warnings: ['Threats', 'Repeated demand'], icon: 'phone', sampleCount: 16 },
      { id: 'pat-6', title: 'Payment app collect request', category: 'UPI or Payment Fraud', description: 'A collect request is described as a way to receive a refund or prize.', warnings: ['Collect request', 'False refund'], icon: 'wallet', sampleCount: 13 },
    ];
    res.json({ success: true, data: patterns });
  }

  static getSafetyGuidance(req, res) {
    const category = req.params.category || 'Investment Scam';
    const cat = category.toLowerCase();

    let playbook;

    if (cat.includes('upi') || cat.includes('payment')) {
      playbook = {
        isFinancial: true,
        steps: [
          { order: 1, title: 'Call 1930 immediately (Golden Hour)', detail: 'Report the fraudulent UPI/bank transfer within the first 1–2 hours so the CFCFRMS banking network can freeze the beneficiary mule account.', note: 'Keep the 12-digit UTR / UPI Reference Number, exact amount, and timestamp ready.' },
          { order: 2, title: 'Raise a dispute in your bank & UPI app', detail: 'Open PhonePe / GPay / Paytm / Bank app → Transaction History → Report Issue / Dispute, and call your bank’s official fraud helpline to place a lien request.' },
          { order: 3, title: 'File an NPCI UPI Dispute', detail: 'If your bank does not respond promptly, lodge an online complaint under "Fraudulent Transaction" on the NPCI portal (npci.org.in).' },
          { order: 4, title: 'Register formal complaint on cybercrime.gov.in', detail: 'Upload the transaction screenshot, UTR number, and suspect UPI ID to receive an official Acknowledgement Number.' },
        ],
        doNot: [
          'Do NOT scan any QR code or enter your UPI PIN to "receive a refund".',
          'Do NOT call "customer care" numbers found in random Google results or SMS.',
          'Do NOT install AnyDesk, TeamViewer, or QuickSupport to reverse a transfer.',
        ],
        evidenceToKeep: ['12-digit UTR / UPI Transaction ID', 'Suspect UPI ID / phone number', 'Bank SMS alert & payment app screenshot', 'Call/chat logs with the fraudster'],
        officialChannels: [
          { name: 'National Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', isPrimary: true, description: '24x7 emergency helpline to freeze fraudulent financial transfers.' },
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'File an official financial cyber fraud complaint.' },
          { name: 'NPCI UPI Dispute Redressal', contact: 'npci.org.in', url: 'https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism', type: 'portal', description: 'Escalate unresolved UPI transaction disputes.' },
        ],
      };
    } else if (cat.includes('investment') || cat.includes('trading') || cat.includes('crypto')) {
      playbook = {
        isFinancial: true,
        steps: [
          { order: 1, title: 'Stop paying "tax" or "withdrawal release" fees', detail: 'Fake trading dashboards show imaginary profits and demand 15–30% release fees. Paying more will never unlock the balance.', note: 'Legitimate brokers deduct charges from your balance; they never ask for separate deposits.' },
          { order: 2, title: 'Call 1930 & freeze beneficiary accounts', detail: 'Report every bank account / UPI ID you transferred money into so mule accounts can be flagged immediately.' },
          { order: 3, title: 'Uninstall any sideloaded trading APK', detail: 'If you installed a trading app outside Play Store / App Store, disconnect from the internet, uninstall it, and change banking passwords from a clean device.' },
          { order: 4, title: 'Report to cybercrime.gov.in & SEBI SCORES', detail: 'File a cybercrime complaint and also report unregistered investment advisors on SEBI SCORES (scores.sebi.gov.in).' },
        ],
        doNot: [
          'Do NOT pay any "income tax", "VIP upgrade", or "conversion fee" to withdraw funds.',
          'Do NOT trust "recovery agents" on social media claiming they can hack your money back.',
          'Do NOT share remote screen access with "account managers".',
        ],
        evidenceToKeep: ['All UTR numbers & bank transfer receipts', 'Screenshots of the fake trading dashboard & WhatsApp/Telegram group', 'Suspect bank account / UPI / crypto wallet addresses', 'APK download link or website URL'],
        officialChannels: [
          { name: 'National Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', isPrimary: true, description: 'Report bank/UPI transfers immediately.' },
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'Submit full transaction trail and evidence.' },
          { name: 'SEBI SCORES Portal', contact: 'scores.sebi.gov.in', url: 'https://scores.sebi.gov.in', type: 'portal', description: 'Report fake stock-tip groups and unregistered trading platforms.' },
        ],
      };
    } else if (cat.includes('phishing') || cat.includes('link')) {
      playbook = {
        isFinancial: false,
        steps: [
          { order: 1, title: 'Disconnect & revoke suspicious access', detail: 'If you clicked a link or downloaded a file/APK, turn off Wi-Fi/mobile data briefly, uninstall unknown apps, and check Android Accessibility / Device Admin permissions.' },
          { order: 2, title: 'Change passwords from a DIFFERENT clean device', detail: 'Immediately reset passwords for your email, banking, and social accounts using a trusted device, and enable 2-Factor Authentication (2FA).' },
          { order: 3, title: 'Log out all active sessions', detail: 'Check "Linked Devices" on WhatsApp and "Active Sessions" in Google/Instagram/banking settings and sign out any unrecognized device.' },
          { order: 4, title: 'Block card & report if credentials were entered', detail: 'If you typed card/OTP/bank details on the fake site, temporarily freeze your card in your bank app and call 1930 if any debit occurs.' },
        ],
        doNot: [
          'Do NOT click the link again to "check" it.',
          'Do NOT forward the phishing link to friends or family groups.',
          'Do NOT reuse the compromised password on any other account.',
        ],
        evidenceToKeep: ['Full phishing URL (copy text without opening)', 'Screenshot of the SMS / email / WhatsApp message', 'Sender phone number or email header'],
        officialChannels: [
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', isPrimary: true, description: 'Report phishing URLs and compromised accounts.' },
          { name: 'Chakshu (Sanchar Saathi)', contact: 'sancharsaathi.gov.in', url: 'https://sancharsaathi.gov.in/sfc/', type: 'portal', description: 'Report suspected fraud SMS, calls, and WhatsApp links.' },
          { name: 'Financial Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', description: 'Call immediately if any unauthorized debit occurred.' },
        ],
      };
    } else if (cat.includes('shopping')) {
      playbook = {
        isFinancial: true,
        steps: [
          { order: 1, title: 'Raise a payment dispute or chargeback', detail: 'Contact your bank / credit card issuer / UPI app immediately to dispute the merchant payment for non-delivery or counterfeit goods.' },
          { order: 2, title: 'Call 1930 if paid to a personal UPI / bank account', detail: 'Fake Instagram stores and classifieds sellers often take payment to personal mule accounts—report the UTR to 1930 promptly.' },
          { order: 3, title: 'Report the fake store or seller profile', detail: 'Report the Instagram page, Facebook Marketplace listing, or website to the platform and preserve the listing URL.' },
          { order: 4, title: 'File on cybercrime.gov.in & Consumer Helpline', detail: 'Submit your order invoice, payment proof, and seller details to cybercrime.gov.in or the National Consumer Helpline (1915).' },
        ],
        doNot: [
          'Do NOT pay extra "customs", "GST", or "delivery insurance" fees to release a stuck parcel.',
          'Do NOT share OTPs with fake "courier refund" callers.',
        ],
        evidenceToKeep: ['Website URL / Instagram handle of the seller', 'Order confirmation, invoice, or fake tracking number', 'Payment receipt & UTR number', 'Chats showing delivery promises or blocking'],
        officialChannels: [
          { name: 'National Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', isPrimary: true, description: 'Report fraudulent online shopping payments.' },
          { name: 'National Consumer Helpline', contact: '1915 / consumerhelpline.gov.in', url: 'https://consumerhelpline.gov.in', type: 'portal', description: 'Dispute e-commerce non-delivery and unfair trade.' },
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'Report fake e-commerce websites and social sellers.' },
        ],
      };
    } else if (cat.includes('job') || cat.includes('task')) {
      playbook = {
        isFinancial: true,
        steps: [
          { order: 1, title: 'Stop depositing "prepaid task" or "registration" money', detail: 'Even if you received a small ₹150–₹300 initial payout, stop sending money—task scams escalate deposits and block withdrawals.' },
          { order: 2, title: 'Call 1930 with all transfer UTRs', detail: 'List every UPI ID and bank account used across all task deposits and report them immediately via 1930.' },
          { order: 3, title: 'Leave the Telegram / WhatsApp group & save evidence', detail: 'Take screenshots of the recruiter’s profile, group messages, and payment demands before exiting and reporting the group.' },
          { order: 4, title: 'Protect shared ID documents', detail: 'If you sent your Aadhaar, PAN, or bank passbook copy, monitor your credit report and lock Aadhaar biometrics via mAadhaar.' },
        ],
        doNot: [
          'Do NOT deposit "one last amount" to unlock your frozen task balance.',
          'Do NOT allow scammers to use your bank account to receive/forward money (mule account risk).',
        ],
        evidenceToKeep: ['Telegram usernames / WhatsApp numbers of recruiters', 'Screenshots of task portal & fake balance', 'All payment receipts & UTR numbers', 'Fake offer letter (if any)'],
        officialChannels: [
          { name: 'National Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', isPrimary: true, description: 'Report task-scam and fake-job deposits immediately.' },
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'Register an official complaint with Telegram/UPI evidence.' },
        ],
      };
    } else if (cat.includes('blackmail') || cat.includes('sextortion')) {
      playbook = {
        isFinancial: false,
        steps: [
          { order: 1, title: 'Do NOT pay money under fear or pressure', detail: 'Paying almost never stops blackmail—scammers typically return with higher demands once they know you will pay.' },
          { order: 2, title: 'Preserve threat records & lock social privacy', detail: 'Take screenshots of threats, usernames, profile URLs, and phone numbers. Set Instagram/Facebook/LinkedIn profiles to Private and hide your friend list.' },
          { order: 3, title: 'Use StopNCII.org for intimate image protection', detail: 'If intimate imagery is threatened, create a secure digital hash on StopNCII.org so participating platforms automatically block uploads—without uploading the photo itself.' },
          { order: 4, title: 'Report on cybercrime.gov.in & cut all contact', detail: 'Block the perpetrator everywhere and file a complaint on cybercrime.gov.in (includes confidential / anonymous reporting options for women and children).' },
        ],
        doNot: [
          'Do NOT send money, gift cards, or additional photos/videos.',
          'Do NOT negotiate or keep replying to threats.',
          'Do NOT delete threat screenshots before filing your report.',
        ],
        evidenceToKeep: ['Screenshots of threat messages & payment demands', 'Suspect phone number, social media URL, and UPI ID', 'Date and time of video call or contact'],
        officialChannels: [
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', isPrimary: true, description: 'Includes confidential reporting for online harassment & sextortion.' },
          { name: 'StopNCII.org (Image Protection)', contact: 'stopncii.org', url: 'https://stopncii.org', type: 'portal', description: 'Free tool to prevent non-consensual intimate images from being shared online.' },
          { name: 'Women / Child Emergency Helpline', contact: '181 / 1098', url: 'tel:181', type: 'phone', description: '24x7 support helplines in India.' },
        ],
      };
    } else if (cat.includes('identity')) {
      playbook = {
        isFinancial: false,
        steps: [
          { order: 1, title: 'Lock your Aadhaar biometrics immediately', detail: 'Log in to myaadhaar.uidai.gov.in or the mAadhaar app and enable "Lock Biometrics" to prevent unauthorized Aadhaar-based authentication.' },
          { order: 2, title: 'Check SIM cards issued on your ID (Sanchar Saathi)', detail: 'Visit tafcop.sancharsaathi.gov.in to view all mobile numbers registered in your name and report any unfamiliar SIM immediately.' },
          { order: 3, title: 'Check your CIBIL / Credit Report for fake loans', detail: 'Review your credit report for unauthorized loan enquiries or credit cards opened using your PAN/Aadhaar, and dispute them with the lender.' },
          { order: 4, title: 'File an identity-theft complaint on cybercrime.gov.in', detail: 'Register a formal report so you have an official Acknowledgement Number if forged documents are misused.' },
        ],
        doNot: [
          'Do NOT share unmasked Aadhaar copies on unverified websites or chats.',
          'Do NOT ignore unexpected OTPs or KYC alerts—they indicate active misuse.',
        ],
        evidenceToKeep: ['Screenshots of unauthorized SIMs / loan alerts / impersonated profiles', 'Copies of any suspicious emails or OTP messages', 'Timeline of when/where ID details may have been exposed'],
        officialChannels: [
          { name: 'Sanchar Saathi (TAFCOP)', contact: 'tafcop.sancharsaathi.gov.in', url: 'https://tafcop.sancharsaathi.gov.in', type: 'portal', isPrimary: true, description: 'Check and disconnect unauthorized mobile connections on your ID.' },
          { name: 'UIDAI mAadhaar Portal', contact: 'myaadhaar.uidai.gov.in', url: 'https://myaadhaar.uidai.gov.in', type: 'portal', description: 'Lock Aadhaar biometrics and check authentication history.' },
          { name: 'National Cyber Crime Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'File an official identity theft complaint.' },
        ],
      };
    } else {
      playbook = {
        isFinancial: true,
        steps: [
          { order: 1, title: 'Contact your bank or payment provider', detail: 'Ask whether the payment can be paused, recalled, or flagged using official contact channels.', note: 'Have your transaction reference and time ready—never share an OTP.' },
          { order: 2, title: 'Preserve relevant records', detail: 'Keep transaction IDs, dates, messages, profile links, and screenshots.' },
          { order: 3, title: 'Secure affected accounts', detail: 'Change passwords from a trusted device and enable two-factor authentication.' },
          { order: 4, title: 'Report through official channels', detail: 'Call helpline 1930 or submit details on cybercrime.gov.in.' },
        ],
        doNot: ['Do NOT share OTPs, PINs, or passwords with anyone claiming to help recover funds.'],
        evidenceToKeep: ['Transaction IDs / UTRs', 'Chat screenshots & suspect handles', 'Website links'],
        officialChannels: [
          { name: 'Financial Cyber Fraud Helpline', contact: '1930', url: 'tel:1930', type: 'phone', isPrimary: true, description: 'Call promptly for recent financial fraud incidents.' },
          { name: 'National Cyber Crime Reporting Portal', contact: 'cybercrime.gov.in', url: 'https://cybercrime.gov.in', type: 'portal', description: 'Official Government of India reporting portal.' },
        ],
      };
    }

    res.json({
      success: true,
      data: {
        category,
        ...playbook,
      },
    });
  }
}

