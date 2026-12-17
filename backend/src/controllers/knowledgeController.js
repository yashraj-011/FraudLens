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

  static getJourney(req, res) {
    const { category } = req.params;
    const isBlackmail = category && category.toLowerCase().includes('blackmail') || category.toLowerCase().includes('sextortion');

    if (isBlackmail) {
      return res.json({
        success: true,
        data: {
          category: 'Sextortion / Online Blackmail',
          title: 'From unexpected contact to repeated threats',
          subtitle: 'Based on fictional sample reports with similar stages',
          stages: [
            { stageNumber: 1, name: 'Unexpected contact', description: 'An online contact or video call begins without prior context.', warningSign: 'Unfamiliar account or request', reportsCount: '18' },
            { stageNumber: 2, name: 'Recording alleged', description: 'The contact claims a recording or screenshot was captured.', warningSign: 'Unverified claims used as pressure', reportsCount: '16' },
            { stageNumber: 3, name: 'Exposure threatened', description: 'The target is threatened with distribution to contacts.', warningSign: 'Urgency and reputational fear', reportsCount: '15' },
            { stageNumber: 4, name: 'Money demanded', description: 'Payment is requested in exchange for deleting the alleged material.', warningSign: 'Payment does not ensure threats stop', reportsCount: '14' },
            { stageNumber: 5, name: 'Threats continue', description: 'Further demands may follow even after a payment is made.', warningSign: 'Repeated or escalating demands', reportsCount: '11' },
          ],
        },
      });
    }

    // Default: Investment scam stages
    res.json({
      success: true,
      data: {
        category: 'Investment Scam',
        title: 'From first contact to blocked withdrawal',
        subtitle: 'Based on fictional sample reports with similar stages',
        stages: [
          { stageNumber: 1, name: 'Unexpected contact', description: 'An unknown person starts a conversation through a messaging platform.', warningSign: 'Unsolicited financial advice', reportsCount: '31' },
          { stageNumber: 2, name: 'Investment offered', description: 'An exclusive or time-sensitive trading opportunity is presented.', warningSign: 'Pressure and guaranteed returns', reportsCount: '28' },
          { stageNumber: 3, name: 'Initial profits shown', description: 'A dashboard or small payout appears to demonstrate success.', warningSign: 'Returns may only exist on-screen', reportsCount: '22' },
          { stageNumber: 4, name: 'More funds encouraged', description: 'The target is asked to increase their investment to unlock gains.', warningSign: 'Escalating deposit requests', reportsCount: '25' },
          { stageNumber: 5, name: 'Withdrawal blocked', description: 'Access to funds is delayed unless another fee or tax is paid.', warningSign: 'Payment required to release funds', reportsCount: '19' },
          { stageNumber: 6, name: 'Contact stops', description: 'Messages are ignored or the account disappears after payment.', warningSign: 'Sudden loss of communication', reportsCount: '17' },
        ],
      },
    });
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

