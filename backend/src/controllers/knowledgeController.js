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
    const isBlackmail = category.toLowerCase().includes('blackmail') || category.toLowerCase().includes('sextortion');

    const steps = isBlackmail
      ? [
          { order: 1, title: 'Do not send money under pressure', detail: 'A payment does not guarantee that threats or demands will stop.' },
          { order: 2, title: 'Preserve relevant records', detail: 'Keep messages, usernames, profile links, and threat details without sharing intimate media.' },
          { order: 3, title: 'Secure your accounts', detail: 'Change compromised passwords, enable two-factor authentication, and review privacy settings.' },
          { order: 4, title: 'Report and seek support', detail: 'Report abusive accounts to the platform and contact appropriate cybercrime authorities.' },
        ]
      : [
          { order: 1, title: 'Contact your bank or payment provider', detail: 'Ask whether the payment can be paused, recalled, or flagged. Use official contact channels.', note: 'Have your transaction reference and approximate time ready—never share an OTP.' },
          { order: 2, title: 'Preserve relevant records', detail: 'Keep transaction IDs, dates, messages, profile links, and screenshots that do not expose credentials.' },
          { order: 3, title: 'Secure affected accounts', detail: 'Change passwords from a trusted device and enable two-factor authentication where available.' },
          { order: 4, title: 'Report through official channels', detail: 'In India, call cyber helpline 1930 or submit details on the National Cyber Crime Reporting Portal (cybercrime.gov.in).' },
        ];

    const officialChannels = [
      { name: 'Financial Cyber Fraud Helpline', contact: '1930', type: 'phone', isPrimary: true, description: 'Consider calling promptly for recent financial fraud incidents.' },
      { name: 'National Cyber Crime Reporting Portal', contact: 'cybercrime.gov.in', type: 'portal', isPrimary: false, description: 'Official Government of India reporting repository.' },
      { name: 'Report the Abusive Account', contact: 'In-app platform reporting', type: 'platform', isPrimary: false, description: 'Use the platform’s official in-app reporting flow.' },
    ];

    res.json({
      success: true,
      data: {
        category,
        steps,
        officialChannels,
      },
    });
  }
}

