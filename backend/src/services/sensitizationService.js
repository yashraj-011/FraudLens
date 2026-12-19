import { supabase, isLiveSupabase } from '../config/supabase.js';
import { TRANSLATIONS, SUPPORTED_LANGS } from './sensitizationTranslations.js';

function normalizeLang(lang) {
  return SUPPORTED_LANGS.includes(lang) ? lang : 'en';
}

const TRACKS = [
  {
    id: 'children',
    name: 'Children',
    audience_group: 'Children (with parent/guardian)',
    description: 'Build safe online habits: gaming rewards, unknown contacts, cyberbullying, and password safety.',
    badge: 'Ages 8–14 · Guided',
    safeguard: 'Designed for use with a parent, guardian, or teacher. No public messaging or open uploads.',
  },
  {
    id: 'youth',
    name: 'Youth',
    audience_group: 'Youth & Young Adults',
    description: 'Recognise scams and manipulation: UPI fraud, fake jobs/internships, phishing, and investment traps.',
    badge: 'Ages 15–30 · Practical',
    safeguard: 'Uses fictional scenarios only. Never enter real OTPs, passwords, or bank details.',
  },
  {
    id: 'seniors',
    name: 'Senior Citizens',
    audience_group: 'Senior Citizens',
    description: 'Use digital services confidently: fake bank/KYC calls, OTP & PIN safety, and screen-sharing scams.',
    badge: 'Plain Language · Audio Ready',
    safeguard: 'Step-by-step guidance with adjustable text size and audio read-aloud.',
  },
  {
    id: 'citizens',
    name: 'Normal Citizens',
    audience_group: 'General Public & Everyday Adults',
    description: 'Protect daily digital life: UPI/QR traps, fake electricity & parcel SMS, Digital Arrest calls, and illegal loan apps.',
    badge: 'Everyday Safety · All Adults',
    safeguard: 'Practical real-world scenarios for working professionals, families, and everyday mobile users.',
  },
  {
    id: 'women',
    name: 'Women',
    audience_group: 'Women Safety & Digital Protection',
    description: 'Defend against online harassment, cyberstalking, AI morphed/deepfake images, matrimonial & sextortion traps, and fake WFH jobs.',
    badge: 'Privacy & Rights · 181 / 1930',
    safeguard: 'Includes anonymous reporting guidance for cybercrime.gov.in (Women/Child portal) and NCW 7827-170-170.',
  },
];

const LESSONS = [
  // ─── CHILDREN ────────────────────────────────────────────────
  {
    id: 'ch-gaming-rewards',
    track_id: 'children',
    topic: 'Online Gaming Rewards',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Free Coins & Skin Giveaways in Games',
    objective: 'Recognise fake game-reward links that ask for your account password or parent’s payment card.',
    content:
      'In many online games, strangers or pop-up messages promise "free coins", "rare skins", or "instant level-ups" if you click a link or share your game login. Real game companies never ask for your password or a parent’s bank OTP to give rewards.',
    warning_signs: [
      'A stranger in game chat sends an external website link.',
      'The site asks for your game password, email, or a parent’s card/OTP.',
      'The offer says "Only 2 minutes left!" to rush you.',
    ],
    recommended_action: 'Close the message, do not click the link, and tell a parent, guardian, or teacher.',
    source: 'FraudLens Editorial / DSCI Meri Digital Suraksha',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional game chat message: "Congrats! You won 5,000 FREE Game Coins. Claim in 60 seconds at bit.ly/free-coins-now by entering your username & password!"',
      options: [
        { id: 'c1', text: 'Promises 5,000 free coins from an unknown chat message', isClue: true },
        { id: 'c2', text: 'Creates urgency ("Claim in 60 seconds")', isClue: true },
        { id: 'c3', text: 'Asks for your game password on an external link', isClue: true },
        { id: 'c4', text: 'Uses the word "Congrats"', isClue: false },
      ],
      explanation:
        'Real game rewards never come from random chat links asking for your password or rushing you with a 60-second timer.',
    },
    quiz: {
      question: 'What should you do if a player sends you a link for free game coins?',
      options: [
        'Enter your password quickly before the timer ends',
        'Ask your friend to try it first',
        'Close it without clicking and inform a parent or guardian',
      ],
      correct_answer: 'Close it without clicking and inform a parent or guardian',
      explanation: 'Never share your password or click unknown reward links. Always check with a trusted adult.',
    },
  },
  {
    id: 'ch-unknown-contacts',
    track_id: 'children',
    topic: 'Unknown Contacts & Privacy',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Handling Unknown Messages & Personal Info',
    objective: 'Understand what personal details must stay private online.',
    content:
      'People online are not always who they claim to be. Even if someone says they are your age or a classmate, never share your school name, home address, phone number, or photos with people you only know online.',
    warning_signs: [
      'Someone you do not know in real life asks for your photo or address.',
      'They ask you to keep the chat a secret from your parents.',
      'They offer gifts or praise to make you feel pressured.',
    ],
    recommended_action: 'Stop replying, block/report the account, and show the message to a parent or teacher.',
    source: 'FraudLens Editorial / CERT-In Awareness',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional message: "Hey! I’m new at your school. Send me a selfie and your home address so we can hang out, but don’t tell your parents!"',
      options: [
        { id: 'c1', text: 'Asks for a selfie and home address', isClue: true },
        { id: 'c2', text: 'Tells you "don’t tell your parents"', isClue: true },
        { id: 'c3', text: 'Says "Hey! I’m new"', isClue: false },
      ],
      explanation:
        'Any stranger asking for personal photos, your address, or telling you to keep secrets from parents is a major safety red flag.',
    },
    quiz: {
      question: 'Which information is safe to share with an online-only friend?',
      options: [
        'Your home address',
        'Your school name and phone number',
        'None of these — keep personal details private',
      ],
      correct_answer: 'None of these — keep personal details private',
      explanation: 'Personal details like your address, school, and phone number should never be shared with strangers online.',
    },
  },

  // ─── YOUTH ───────────────────────────────────────────────────
  {
    id: 'yo-upi-collect',
    track_id: 'youth',
    topic: 'UPI & Payment Fraud',
    difficulty: 'Beginner',
    duration: '4 min',
    title: 'UPI PIN Is Only for Sending Money — Never Receiving',
    objective: 'Spot fake "receive money" UPI requests and QR codes.',
    content:
      'A common trick on marketplaces and social media is sending a UPI Collect Request or QR code and claiming you need to scan it or enter your UPI PIN to "receive" a refund or payment. In reality, entering your UPI PIN ALWAYS deducts money from your account.',
    warning_signs: [
      'A buyer asks you to scan a QR code to receive payment.',
      'You receive a UPI notification saying "Pay ₹5,000" when you expected to receive money.',
      'The caller stays on the phone rushing you to enter your PIN.',
    ],
    recommended_action: 'Decline the collect request immediately. Never enter your UPI PIN to receive money.',
    source: 'FraudLens Editorial / NPCI & 1930 Guidance',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional marketplace chat: "I have sent ₹4,500 for your old phone. Scan this QR code and enter your UPI PIN to accept the money into your bank."',
      options: [
        { id: 'c1', text: 'Asks you to scan a QR code to receive money', isClue: true },
        { id: 'c2', text: 'Asks you to enter your UPI PIN to "accept" funds', isClue: true },
        { id: 'c3', text: 'Mentions buying your old phone', isClue: false },
      ],
      explanation:
        'You never need to scan a QR code or enter a UPI PIN to receive money. Doing so sends money out of your account.',
    },
    quiz: {
      question: 'When do you need to enter your UPI PIN?',
      options: [
        'To receive a refund from a seller',
        'Only when you are sending money out of your account',
        'To verify your bank account is active',
      ],
      correct_answer: 'Only when you are sending money out of your account',
      explanation: 'UPI PIN is strictly for authorizing outgoing payments, never for receiving funds.',
    },
  },
  {
    id: 'yo-fake-jobs',
    track_id: 'youth',
    topic: 'Fake Jobs & Task Scams',
    difficulty: 'Intermediate',
    duration: '4 min',
    title: 'Part-Time "Like & Subscribe" / Internship Scams',
    objective: 'Identify advance-fee job scams that pay small amounts first to build trust.',
    content:
      'Scammers message young people on WhatsApp or Telegram offering easy daily income for liking videos or rating hotels. They may pay ₹150–₹300 initially to gain trust, then demand "prepaid task deposits" of ₹5,000+ before blocking withdrawals.',
    warning_signs: [
      'Unsolicited job offer on WhatsApp/Telegram with unusually high daily pay.',
      'Small initial payout followed by a requirement to deposit your own money.',
      'Communication happens only on Telegram groups with fake "profit" screenshots.',
    ],
    recommended_action: 'Legitimate employers never ask you to pay money to unlock salary or tasks. Stop and block.',
    source: 'FraudLens Editorial / MHA Cybercrime Advisory',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional Telegram message: "Earn ₹3,000/day liking YouTube videos! You received ₹200 bonus. Now deposit ₹2,000 into our VIP task pool to unlock ₹8,000."',
      options: [
        { id: 'c1', text: 'Unrealistic pay (₹3,000/day) for simple likes', isClue: true },
        { id: 'c2', text: 'Small ₹200 bonus used to build false trust', isClue: true },
        { id: 'c3', text: 'Requires you to deposit ₹2,000 to unlock earnings', isClue: true },
        { id: 'c4', text: 'Mentions YouTube', isClue: false },
      ],
      explanation:
        'Paying a small bonus first is a classic hook. No real job asks you to deposit your own money to earn wages.',
    },
    quiz: {
      question: 'What is the biggest sign of a task-based job scam?',
      options: [
        'They ask for your resume',
        'They ask you to deposit money to unlock higher-paying tasks',
        'They schedule a video interview',
      ],
      correct_answer: 'They ask you to deposit money to unlock higher-paying tasks',
      explanation: 'Any job or internship requiring a deposit or "VIP task fee" is a scam.',
    },
  },

  // ─── SENIOR CITIZENS ─────────────────────────────────────────
  {
    id: 'sr-kyc-calls',
    track_id: 'seniors',
    topic: 'Fake Bank & KYC Calls',
    difficulty: 'Beginner',
    duration: '4 min',
    title: 'Spot the Scam: Fake Bank & KYC Blocking Messages',
    objective: 'Recognise urgent KYC/account-blocking threats and verify safely.',
    content:
      'Scammers send SMS or WhatsApp messages claiming your bank account, SIM card, or electricity connection will be blocked today unless you click a link or call a number. Real banks never ask for your OTP, PIN, or CVV over phone or SMS links.',
    warning_signs: [
      'Threatens immediate account blocking ("today" or "within 2 hours").',
      'Contains a shortened or unfamiliar link for KYC.',
      'Asks you to read out an OTP or install an app.',
    ],
    recommended_action: 'Do not click the link. Call your bank using the official number printed on the back of your debit card.',
    source: 'FraudLens Editorial / RBI Kehta Hai',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional SMS: "Your bank account will be blocked today. Click this link immediately to complete KYC verification: http://kyc-update-now.in"',
      options: [
        { id: 'c1', text: 'Threatens immediate account blocking ("today")', isClue: true },
        { id: 'c2', text: 'Pressures you to act "immediately"', isClue: true },
        { id: 'c3', text: 'Includes an unverified external link for KYC', isClue: true },
        { id: 'c4', text: 'Mentions the word "bank"', isClue: false },
      ],
      explanation:
        'Urgent threats and unexpected links are used to panic people. Always contact your bank through its official app or card number.',
    },
    quiz: {
      question: 'If you get an SMS saying your bank KYC is expired, what is the safest step?',
      options: [
        'Click the SMS link and enter your OTP',
        'Call the mobile number written inside the SMS',
        'Ignore the link and check with your bank’s official app or branch',
      ],
      correct_answer: 'Ignore the link and check with your bank’s official app or branch',
      explanation: 'Always verify independently through official bank channels, never through links or numbers in an unexpected SMS.',
    },
  },
  {
    id: 'sr-screen-share',
    track_id: 'seniors',
    topic: 'Remote-Access & Screen-Sharing',
    difficulty: 'Beginner',
    duration: '4 min',
    title: 'Never Install Screen-Sharing Apps for "Support"',
    objective: 'Understand why remote-access apps let scammers see your OTPs and bank apps.',
    content:
      'Fake customer-care agents often ask you to download apps like AnyDesk, TeamViewer, or QuickSupport to "fix a refund" or "update KYC". Once installed, they can watch your screen, read your OTPs, and transfer money.',
    warning_signs: [
      'A caller asks you to install AnyDesk, TeamViewer, or a screen-sharing app.',
      'They ask you to open your banking or UPI app while sharing your screen.',
      'They ask for the 9-digit code shown on the remote app.',
    ],
    recommended_action: 'Hang up immediately. Never install remote-access apps on the instruction of an unknown caller.',
    source: 'FraudLens Editorial / CERT-In',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional call transcript: "Sir, to process your ₹2,000 refund, please download QuickSupport from Play Store and tell me the 9-digit code on your screen."',
      options: [
        { id: 'c1', text: 'Asks you to download QuickSupport / remote-access app', isClue: true },
        { id: 'c2', text: 'Asks for the 9-digit remote-access code', isClue: true },
        { id: 'c3', text: 'Promises a ₹2,000 refund over the phone', isClue: true },
        { id: 'c4', text: 'Uses polite language ("Sir")', isClue: false },
      ],
      explanation:
        'Giving someone remote access to your phone lets them see your screen and steal OTPs or banking credentials.',
    },
    quiz: {
      question: 'Should a bank or customer-care agent ever ask you to install a screen-sharing app?',
      options: [
        'Yes, for faster refunds',
        'No — never install screen-sharing apps for unknown callers',
        'Only if they sound polite',
      ],
      correct_answer: 'No — never install screen-sharing apps for unknown callers',
      explanation: 'Legitimate banks and support teams never need remote control of your phone.',
    },
  },
  {
    id: 'ch-strong-passwords',
    track_id: 'children',
    topic: 'Passwords & Account Safety',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Creating Strong Passwords & Keeping Logins Private',
    objective: 'Learn how to make a strong password and why you should never share it with friends.',
    content:
      'A strong password is like a secret key to your room. Avoid using your name, birthday, or "123456". Use a mix of letters, numbers, and symbols, and never share your password even with close friends.',
    warning_signs: [
      'A friend or classmate asks for your game or school account password.',
      'You use the same simple password (like your birthday) everywhere.',
    ],
    recommended_action: 'Use unique passphrases and ask a parent to help enable two-step verification where available.',
    source: 'FraudLens Editorial / DSCI',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional chat: "Bro, give me your game password for 5 minutes, I will help you win the match and give it back!"',
      options: [
        { id: 'c1', text: 'Asks for your private account password', isClue: true },
        { id: 'c2', text: 'Promises to give it back in 5 minutes', isClue: true },
        { id: 'c3', text: 'Talks about winning a match', isClue: false },
      ],
      explanation: 'Never share your password with anyone, even friends. Once shared, your account can be taken over.',
    },
    quiz: {
      question: 'Which password is the safest?',
      options: [
        'rahul2014',
        '12345678',
        'BlueTiger!84#Sky',
      ],
      correct_answer: 'BlueTiger!84#Sky',
      explanation: 'A long passphrase mixing uppercase, lowercase, numbers, and symbols is much harder to guess.',
    },
  },
  {
    id: 'yo-investment-deepfake',
    track_id: 'youth',
    topic: 'Investment & Deepfake Scams',
    difficulty: 'Intermediate',
    duration: '4 min',
    title: 'Guaranteed-Return Crypto & Celebrity Deepfake Ads',
    objective: 'Spot fake trading dashboards and AI-generated celebrity endorsement videos.',
    content:
      'Scammers run social media ads using AI-cloned voices/videos of celebrities or finance influencers promising "double money in 7 days". Their trading app shows fake profits, but blocks withdrawals when you try to cash out.',
    warning_signs: [
      'Promises guaranteed or fixed high returns with zero risk.',
      'Requires downloading an APK or unknown app outside official app stores.',
      'Asks for "tax" or "release fees" before allowing withdrawal.',
    ],
    recommended_action: 'Verify if the platform is registered with SEBI/RBI before investing. Never pay a fee to withdraw your own money.',
    source: 'FraudLens Editorial / SEBI & CERT-In',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional ad: "Watch this viral video of a famous CEO! Invest ₹5,000 today and withdraw ₹25,000 guaranteed in 48 hours. Download our VIP Trading APK!"',
      options: [
        { id: 'c1', text: 'Promises guaranteed 5x returns in 48 hours', isClue: true },
        { id: 'c2', text: 'Asks you to install an unverified APK file', isClue: true },
        { id: 'c3', text: 'Uses a "viral celebrity video" to build instant trust', isClue: true },
        { id: 'c4', text: 'Mentions ₹5,000', isClue: false },
      ],
      explanation: 'Guaranteed high returns and APK downloads outside official stores are classic investment scam indicators.',
    },
    quiz: {
      question: 'If a trading app asks you to pay an 18% "release fee" to withdraw your profits, what should you do?',
      options: [
        'Pay the fee quickly to get your profits',
        'Stop sending money immediately — it is a withdrawal-block scam',
        'Borrow money to pay the fee',
      ],
      correct_answer: 'Stop sending money immediately — it is a withdrawal-block scam',
      explanation: 'Legitimate platforms deduct applicable fees from your balance; they never ask you to deposit extra money to unlock withdrawals.',
    },
  },
  {
    id: 'sr-safe-payments',
    track_id: 'seniors',
    topic: 'Safe Digital Payments',
    difficulty: 'Beginner',
    duration: '4 min',
    title: 'Checking Before You Pay: Safe UPI & Card Habits',
    objective: 'Learn simple habits to verify recipients and protect your PIN.',
    content:
      'Digital payments are safe when you follow three simple rules: always check the receiver’s verified name before entering your UPI PIN, never share your PIN or OTP on a call, and keep daily transaction limits reasonable.',
    warning_signs: [
      'Someone pressures you to pay immediately without letting you check the receiver name.',
      'A caller asks you to read out the 6-digit OTP sent to your phone.',
    ],
    recommended_action: 'Take your time, verify the recipient name on screen, and call a trusted family member if anything feels rushed.',
    source: 'FraudLens Editorial / RBI Kehta Hai',
    reviewed_at: '2026-12-01',
    scenario: {
      prompt:
        'Fictional call: "Uncle, I am your nephew’s friend. He needs ₹10,000 urgently for hospital. Don’t call him, just send it to this UPI ID right now!"',
      options: [
        { id: 'c1', text: 'Tells you "Don’t call him" to stop you from verifying', isClue: true },
        { id: 'c2', text: 'Creates a medical emergency to rush you', isClue: true },
        { id: 'c3', text: 'Asks for money to an unfamiliar UPI ID', isClue: true },
        { id: 'c4', text: 'Calls you "Uncle"', isClue: false },
      ],
      explanation: 'Impersonation scammers create fake emergencies and tell you not to call the real person so you cannot verify.',
    },
    quiz: {
      question: 'What should you do if someone calls claiming a family member needs urgent money?',
      options: [
        'Send the money immediately without checking',
        'Hang up and call your family member directly on their known number',
        'Share your debit card number',
      ],
      correct_answer: 'Hang up and call your family member directly on their known number',
      explanation: 'Always pause and verify directly with your family member on their saved phone number.',
    },
  },

  // ─── NORMAL CITIZENS ─────────────────────────────────────────
  {
    id: 'ct-upi-qr-safety',
    track_id: 'citizens',
    topic: 'UPI & QR Code Safety',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Spotting UPI Collect & Fake QR Payment Traps',
    objective: 'Understand why scanning a QR code or entering a UPI PIN can only debit money, never credit it.',
    content:
      'Many everyday citizens lose money on classifieds (OLX/Facebook Marketplace) or fake refund calls when a stranger sends a QR code or UPI Collect request claiming it is needed to "receive" payment. In India’s UPI system, receiving money never requires scanning a QR code or entering your UPI PIN.',
    warning_signs: [
      'A buyer or customer-care agent sends a QR code for you to "receive" a refund or advance.',
      'The UPI app screen shows "Pay" or asks for your UPI PIN when you expect incoming money.',
      'They send ₹1 or ₹10 first to gain trust, then send a large collect request.',
    ],
    recommended_action: 'Decline the collect request immediately, never scan a QR code to receive money, and block the sender.',
    source: 'FraudLens Editorial / NPCI UPI Safety Guidelines',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional chat: "Sir, I am buying your old dining table for ₹12,000. I am sending a QR code from our office account — scan it and enter your UPI PIN to RECEIVE ₹12,000!"',
      options: [
        { id: 'c1', text: 'Asks you to scan a QR code to receive money', isClue: true },
        { id: 'c2', text: 'Tells you to enter your UPI PIN for an incoming payment', isClue: true },
        { id: 'c3', text: 'Mentions buying a dining table', isClue: false },
      ],
      explanation: 'Scanning a QR code and entering your UPI PIN always sends money OUT of your bank account.',
    },
    quiz: {
      question: 'When do you need to enter your UPI PIN?',
      options: [
        'To receive a refund or cashback from a buyer',
        'Only when YOU are sending money out of your account',
        'Whenever a stranger sends you a QR code on WhatsApp',
      ],
      correct_answer: 'Only when YOU are sending money out of your account',
      explanation: 'UPI PIN is strictly for authorizing outgoing payments—never for receiving funds.',
    },
  },
  {
    id: 'ct-utility-parcel-sms',
    track_id: 'citizens',
    topic: 'Utility, Parcel & e-Challan SMS',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Fake Electricity Bill, Courier & Traffic e-Challan Links',
    objective: 'Recognise urgent SMS/WhatsApp messages using fake domains or .apk files to steal banking credentials.',
    content:
      'Fraudsters send mass SMS and WhatsApp messages claiming your electricity will be cut tonight, a parcel is held at customs, or a traffic e-Challan is unpaid. These messages include unofficial links (.xyz, .top, bit.ly) or malicious Android .apk files that silently read your SMS OTPs.',
    warning_signs: [
      'Threatens electricity disconnection "tonight at 9:30 PM" from a personal mobile number.',
      'Asks you to install a .apk file (like eChallan.apk or BankKYC.apk) from WhatsApp.',
      'Uses unofficial domains instead of .gov.in or your official utility app.',
    ],
    recommended_action: 'Do not click the link or install any .apk file. Verify directly on official apps or echallan.parivahan.gov.in.',
    source: 'FraudLens Editorial / CERT-In Citizen Advisory',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional SMS from +91 88XXX-XXXXX: "Your traffic e-Challan of ₹2,000 is pending. Install Parivahan_Challan.apk within 2 hours or your license will be suspended!"',
      options: [
        { id: 'c1', text: 'Sent from an unknown personal mobile number', isClue: true },
        { id: 'c2', text: 'Asks you to install a .apk file', isClue: true },
        { id: 'c3', text: 'Uses a 2-hour license suspension threat', isClue: true },
        { id: 'c4', text: 'Mentions ₹2,000', isClue: false },
      ],
      explanation: 'Government departments never send .apk files or threats from personal mobile numbers.',
    },
    quiz: {
      question: 'What is the safest way to check if a traffic e-Challan or electricity alert is real?',
      options: [
        'Download the .apk file attached in WhatsApp',
        'Call the mobile number written inside the SMS',
        'Check directly on the official government/utility app or .gov.in website',
      ],
      correct_answer: 'Check directly on the official government/utility app or .gov.in website',
      explanation: 'Always verify utility bills and traffic fines directly on official portals, never via SMS links or APKs.',
    },
  },
  {
    id: 'ct-digital-arrest-loan',
    track_id: 'citizens',
    topic: 'Digital Arrest & Illegal Loan Apps',
    difficulty: 'Intermediate',
    duration: '4 min',
    title: 'Handling Digital Arrest Calls & Predatory Loan Apps',
    objective: 'Know that "Digital Arrest" does not exist under Indian law and spot illegal instant-loan apps.',
    content:
      'Scammers impersonate Police, CBI, Customs, or TRAI on video calls claiming your Aadhaar or parcel is linked to a crime and demand "verification transfers" while keeping you on camera. Separately, illegal loan apps outside RBI regulation demand Contacts/Gallery permissions and harass borrowers.',
    warning_signs: [
      'A caller in police uniform tells you not to disconnect a video call or speak to family.',
      'Demands immediate RTGS/UPI transfer to a "safe RBI/court account" to clear your name.',
      'An instant loan app asks for full Contacts and Photo Gallery permissions.',
    ],
    recommended_action: 'Hang up immediately—no Indian agency conducts video-call arrests. Only use RBI-registered lenders and dial 1930 to report.',
    source: 'FraudLens Editorial / MHA I4C Cyber Dost',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional video call: "You are under Digital Arrest by CBI. Do not tell anyone and transfer ₹75,000 for account verification right now to avoid police arrival!"',
      options: [
        { id: 'c1', text: 'Claims you are under "Digital Arrest" on a video call', isClue: true },
        { id: 'c2', text: 'Orders you not to tell anyone and transfer ₹75,000', isClue: true },
        { id: 'c3', text: 'Mentions CBI', isClue: false },
      ],
      explanation: 'Indian police and CBI never place citizens under "Digital Arrest" or ask for verification money transfers.',
    },
    quiz: {
      question: 'Does Indian law allow Police or CBI to conduct a "Digital Arrest" over WhatsApp/Skype video call?',
      options: [
        'Yes, if they show a police uniform on camera',
        'No — "Digital Arrest" is 100% a scam; hang up and dial 1930',
        'Yes, if you transfer a small verification fee',
      ],
      correct_answer: 'No — "Digital Arrest" is 100% a scam; hang up and dial 1930',
      explanation: 'There is no legal concept of "Digital Arrest" in India. Disconnect immediately and report on 1930 or cybercrime.gov.in.',
    },
  },

  // ─── WOMEN ───────────────────────────────────────────────────
  {
    id: 'wm-cyberstalking-morphed',
    track_id: 'women',
    topic: 'Online Harassment & Deepfakes',
    difficulty: 'Beginner',
    duration: '4 min',
    title: 'Protecting Against Cyberstalking, Doxxing & Morphed Images',
    objective: 'Lock down social media privacy and know your fast, confidential legal takedown rights in India.',
    content:
      'Women frequently face cyberstalking, fake impersonation profiles, or AI-morphed/deepfake images used for harassment. Keeping personal accounts private, turning off location tagging on live posts, and knowing how to preserve screenshots/URLs helps you get abusive content removed quickly under India’s IT Rules 2021 (24-hour takedown mandate for non-consensual intimate/morphed imagery).',
    warning_signs: [
      'Repeated messages or follow requests from newly created anonymous accounts after blocking.',
      'Someone threatens to edit or circulate your public photos unless you reply or pay.',
      'A fake profile uses your name and photos to message your friends or colleagues.',
    ],
    recommended_action: 'Do not engage or pay. Capture screenshots + profile URLs, report to the platform, and file a confidential complaint on cybercrime.gov.in (Report Women/Child Related Crime) or call 181 / NCW 7827-170-170.',
    source: 'FraudLens Editorial / MHA Cyber Crime Women Portal & NCW',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional DM from fake account: "I downloaded your Instagram photos and edited them. Pay ₹15,000 within 1 hour or I will send them to your family and workplace!"',
      options: [
        { id: 'c1', text: 'Threatens to share edited/morphed photos unless you pay', isClue: true },
        { id: 'c2', text: 'Uses a 1-hour panic deadline to stop you from thinking', isClue: true },
        { id: 'c3', text: 'Demands money via an anonymous account', isClue: true },
        { id: 'c4', text: 'Mentions Instagram', isClue: false },
      ],
      explanation: 'Paying blackmailers never stops them—they always demand more. Save evidence, block, and use the anonymous Women/Child reporting option on cybercrime.gov.in.',
    },
    quiz: {
      question: 'If someone threatens you with morphed/AI-edited images online, what should you do first?',
      options: [
        'Pay the demanded amount quickly so they delete the files',
        'Delete all evidence and stay silent',
        'Do NOT pay — save screenshots/URLs, lock account privacy, and report confidentially on cybercrime.gov.in or 181',
      ],
      correct_answer: 'Do NOT pay — save screenshots/URLs, lock account privacy, and report confidentially on cybercrime.gov.in or 181',
      explanation: 'Never pay extortionists. Preserve screenshots and profile links, and file an anonymous/confidential complaint on cybercrime.gov.in.',
    },
  },
  {
    id: 'wm-romance-matrimonial',
    track_id: 'women',
    topic: 'Matrimonial & Romance Scams',
    difficulty: 'Intermediate',
    duration: '4 min',
    title: 'Spotting Matrimonial, Romance & Customs-Gift Traps',
    objective: 'Recognise fake NRI/overseas profiles on matrimonial and dating apps that fabricate emergencies or customs fees.',
    content:
      'Scammers create polished profiles on matrimonial and social platforms posing as overseas doctors, engineers, or NRIs. After weeks of emotional bonding, they claim to have sent expensive gifts/jewelry stuck at "Delhi/Mumbai Airport Customs" or face a sudden medical/business crisis requiring urgent UPI/bank transfers.',
    warning_signs: [
      'Moves quickly from a matrimonial/dating app to private WhatsApp and professes strong affection early.',
      'Avoids real-time unscripted video calls or meeting family in person.',
      'Claims an expensive gift parcel is stuck at airport customs and asks you to pay "clearance fees".',
    ],
    recommended_action: 'Never transfer money or customs fees for an online match. Reverse-search profile photos, verify independently, and report the profile.',
    source: 'FraudLens Editorial / India Cyber Crime Awareness',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional WhatsApp: "My dear, I sent you a surprise iPhone & gold bracelet from London! Airport Customs just called—please pay ₹32,000 clearance fee to this UPI ID today so they release it."',
      options: [
        { id: 'c1', text: 'Claims an expensive overseas gift is stuck at Airport Customs', isClue: true },
        { id: 'c2', text: 'Asks you to pay a ₹32,000 clearance fee to a UPI ID', isClue: true },
        { id: 'c3', text: 'Mentions London', isClue: false },
      ],
      explanation: 'Indian Customs never collects clearance fees via personal UPI IDs or WhatsApp calls. This is a classic matrimonial/romance scam.',
    },
    quiz: {
      question: 'An online matrimonial match says a gift parcel for you is held at Airport Customs and needs a ₹25,000 UPI transfer. What is this?',
      options: [
        'A genuine customs rule for international gifts',
        'A classic romance/customs scam — do not pay and block/report the profile',
        'Safe to pay if a "customs officer" also calls you on WhatsApp',
      ],
      correct_answer: 'A classic romance/customs scam — do not pay and block/report the profile',
      explanation: 'Both the "overseas match" and the "customs officer" are the same scam ring. Never pay.',
    },
  },
  {
    id: 'wm-wfh-shopping-safety',
    track_id: 'women',
    topic: 'Work-From-Home & Boutique Scams',
    difficulty: 'Beginner',
    duration: '3 min',
    title: 'Fake Work-From-Home Jobs & Instagram Boutique Frauds',
    objective: 'Avoid prepaid home-based task scams and fake Instagram saree/fashion pages with no Cash on Delivery.',
    content:
      'Homemakers, students, and working women are heavily targeted by two scams: (1) "Earn ₹2,000/day from home" packaging/typing/review jobs that demand registration fees or prepaid deposits, and (2) fake Instagram boutique/saree pages offering 80% off with comments disabled and prepaid UPI-only checkout.',
    warning_signs: [
      'A work-from-home job asks for a "registration fee", "ID card fee", or prepaid task recharge.',
      'An Instagram boutique has comments turned off, no verified address/phone, and refuses Cash on Delivery.',
      'Sellers insist on personal UPI transfers and stop replying once paid.',
    ],
    recommended_action: 'Never pay to get a job. For social media shopping, check tagged reviews, verify the store domain on FraudLens Scam Checker, and prefer COD for unfamiliar boutiques.',
    source: 'FraudLens Editorial / Consumer & Cyber Safety Guide',
    reviewed_at: '2026-12-19',
    scenario: {
      prompt:
        'Fictional Instagram Ad: "Designer Silk Sarees ₹499 ONLY! Comments OFF. No COD — pay ₹499 via WhatsApp UPI QR right now for free delivery!"',
      options: [
        { id: 'c1', text: 'Unrealistic ₹499 price for designer silk sarees', isClue: true },
        { id: 'c2', text: 'Comments are turned off so past buyers cannot warn others', isClue: true },
        { id: 'c3', text: 'Refuses COD and demands prepaid WhatsApp UPI transfer', isClue: true },
        { id: 'c4', text: 'Offers free delivery', isClue: false },
      ],
      explanation: 'Fake social media boutiques disable comments so victims cannot post warnings, and disappear right after receiving UPI payment.',
    },
    quiz: {
      question: 'What is the safest rule for work-from-home offers and unknown Instagram boutiques?',
      options: [
        'Pay the small ₹500 registration fee first to unlock daily earnings',
        'Never pay fees for a job, and avoid prepaid-only unknown social media pages with comments disabled',
        'Trust any Instagram page that has lots of followers',
      ],
      correct_answer: 'Never pay fees for a job, and avoid prepaid-only unknown social media pages with comments disabled',
      explanation: 'Followers can be bought easily. Real employers never charge fees, and trustworthy shops allow buyer reviews and safe payment options.',
    },
  },
];

const OFFICIAL_RESOURCES = [
  { title: 'National Cybercrime Reporting Portal', url: 'https://cybercrime.gov.in', owner: 'Ministry of Home Affairs' },
  { title: 'CERT-In Cyber Awareness Booklets', url: 'https://www.cert-in.org.in/AwarenessBooklets.jsp', owner: 'CERT-In' },
  { title: 'DSCI Meri Digital Suraksha', url: 'https://www.dsci.in/content/meri-digital-suraksha', owner: 'Data Security Council of India' },
];

// Stable ids let a user's ticks survive language changes. Order must match TRANSLATIONS[lang].checklist.
const SAFETY_CHECKLIST = [
  { id: 'pause', text: 'Pause before acting on urgent threats or "limited-time" offers.' },
  { id: 'no-sharing', text: 'Never share OTPs, UPI PINs, passwords, or CVV with anyone.' },
  { id: 'verify', text: 'Verify unexpected bank/KYC messages through official apps or card numbers.' },
  { id: 'no-remote', text: 'Never install screen-sharing apps (AnyDesk/TeamViewer) for callers.' },
  { id: 'report', text: 'If money is lost in India, call 1930 immediately or visit cybercrime.gov.in.' },
];

// In-memory checklist fallback: Map<userId, Set<itemId>>
const memoryChecklist = new Map();

// In-memory progress fallback: Map<userId, Map<lessonId, { completion_status, best_score, updated_at }>>
const memoryProgress = new Map();

export class SensitizationService {
  static getTracksAndLessons(rawLang = 'en') {
    const lang = normalizeLang(rawLang);
    const tr = TRANSLATIONS[lang];
    const publishedLessons = LESSONS.filter((l) => (l.status || 'published') === 'published');
    return {
      language: lang,
      tracks: TRACKS.map((t) => ({ ...t, ...(tr?.tracks?.[t.id] || {}) })),
      lessons: publishedLessons.map(({ id, track_id, topic, difficulty, duration, title, objective }) => {
        const x = tr?.lessons?.[id];
        return {
          id,
          track_id,
          topic: x?.topic ?? topic,
          difficulty,
          duration,
          title: x?.title ?? title,
          objective: x?.objective ?? objective,
        };
      }),
      checklist: SAFETY_CHECKLIST.map((item, i) => ({
        id: item.id,
        text: tr?.checklist?.[i] ?? item.text,
      })),
      resources: OFFICIAL_RESOURCES,
    };
  }

  static getLessonById(lessonId, rawLang = 'en') {
    const base = LESSONS.find((l) => l.id === lessonId);
    if (!base) return null;

    const lang = normalizeLang(rawLang);
    const x = TRANSLATIONS[lang]?.lessons?.[lessonId];
    if (!x) return { ...base, language: 'en' };

    // isClue flags always come from the English base so answers cannot drift between languages.
    const scenario = {
      prompt: x.scenario.prompt,
      options: base.scenario.options.map((o, i) => ({ ...o, text: x.scenario.options[i] ?? o.text })),
      explanation: x.scenario.explanation,
    };
    const quiz = {
      question: x.quiz.question,
      options: x.quiz.options,
      correct_answer: x.quiz.options[x.quiz.correct_index],
      explanation: x.quiz.explanation,
    };

    return {
      ...base,
      language: lang,
      topic: x.topic,
      title: x.title,
      objective: x.objective,
      content: x.content,
      warning_signs: x.warning_signs,
      recommended_action: x.recommended_action,
      scenario,
      quiz,
    };
  }

  static async getChecklist(userId) {
    const key = userId || 'guest';
    if (isLiveSupabase && supabase && userId) {
      try {
        const { data, error } = await supabase
          .from('user_checklist_progress')
          .select('item_id')
          .eq('user_id', userId);
        if (!error && data) {
          return data.map((r) => r.item_id);
        }
      } catch {
        // Fall back to memory
      }
    }
    return Array.from(memoryChecklist.get(key) || []);
  }

  static async setChecklistItem(userId, itemId, checked) {
    if (!SAFETY_CHECKLIST.some((i) => i.id === itemId)) return null;
    const key = userId || 'guest';
    if (!memoryChecklist.has(key)) memoryChecklist.set(key, new Set());
    const set = memoryChecklist.get(key);
    if (checked) set.add(itemId);
    else set.delete(itemId);

    if (isLiveSupabase && supabase && userId) {
      try {
        if (checked) {
          await supabase
            .from('user_checklist_progress')
            .upsert({ user_id: userId, item_id: itemId, updated_at: new Date().toISOString() }, { onConflict: 'user_id,item_id' });
        } else {
          await supabase.from('user_checklist_progress').delete().eq('user_id', userId).eq('item_id', itemId);
        }
      } catch {
        // Memory copy is already updated
      }
    }
    return { item_id: itemId, checked: Boolean(checked) };
  }

  static async getUserProgress(userId) {
    const key = userId || 'guest';
    if (isLiveSupabase && supabase && userId) {
      try {
        const { data, error } = await supabase
          .from('user_learning_progress')
          .select('lesson_id, completion_status, best_score, updated_at')
          .eq('user_id', userId);
        if (!error && data) {
          return data;
        }
      } catch {
        // Fallback to memory
      }
    }
    const userMap = memoryProgress.get(key);
    if (!userMap) return [];
    return Array.from(userMap.entries()).map(([lesson_id, val]) => ({
      lesson_id,
      ...val,
    }));
  }

  static async saveProgress(userId, lessonId, score) {
    const key = userId || 'guest';
    if (!memoryProgress.has(key)) {
      memoryProgress.set(key, new Map());
    }
    const userMap = memoryProgress.get(key);
    const existing = userMap.get(lessonId);
    const best_score = Math.max(existing?.best_score || 0, Number(score) || 0);
    const record = {
      completion_status: 'completed',
      best_score,
      updated_at: new Date().toISOString(),
    };
    userMap.set(lessonId, record);

    if (isLiveSupabase && supabase && userId) {
      try {
        await supabase.from('user_learning_progress').upsert(
          {
            user_id: userId,
            lesson_id: lessonId,
            completion_status: 'completed',
            best_score,
            updated_at: record.updated_at,
          },
          { onConflict: 'user_id,lesson_id' }
        );
      } catch {
        // Keep memory fallback
      }
    }

    return { lesson_id: lessonId, ...record };
  }

  static async getAdminOverview() {
    let allProgress = [];
    if (isLiveSupabase && supabase) {
      try {
        const { data, error } = await supabase
          .from('user_learning_progress')
          .select('user_id, lesson_id, best_score, updated_at');
        if (!error && Array.isArray(data)) {
          allProgress = data;
        }
      } catch {
        // Fallback to memory below
      }
    }
    if (allProgress.length === 0) {
      for (const [uid, map] of memoryProgress.entries()) {
        for (const [lesson_id, rec] of map.entries()) {
          allProgress.push({ user_id: uid, lesson_id, best_score: rec.best_score, updated_at: rec.updated_at });
        }
      }
    }

    const byLesson = {};
    for (const p of allProgress) {
      if (!byLesson[p.lesson_id]) byLesson[p.lesson_id] = { count: 0, totalScore: 0 };
      byLesson[p.lesson_id].count += 1;
      byLesson[p.lesson_id].totalScore += Number(p.best_score) || 0;
    }

    const trackCompletions = { children: 0, youth: 0, seniors: 0, citizens: 0, women: 0 };
    const lessonSummaries = LESSONS.map((l) => {
      const stats = byLesson[l.id] || { count: 0, totalScore: 0 };
      if (trackCompletions[l.track_id] !== undefined) {
        trackCompletions[l.track_id] += stats.count;
      }
      return {
        id: l.id,
        track_id: l.track_id,
        title: l.title,
        topic: l.topic,
        difficulty: l.difficulty,
        duration: l.duration,
        source: l.source,
        reviewed_at: l.reviewed_at,
        status: l.status || 'published',
        completions: stats.count,
        avgScore: stats.count > 0 ? Math.round(stats.totalScore / stats.count) : null,
      };
    });

    const totalCompletions = allProgress.length;
    const avgScore = totalCompletions > 0
      ? Math.round(allProgress.reduce((s, p) => s + (Number(p.best_score) || 0), 0) / totalCompletions)
      : 0;

    return {
      analytics: {
        totalCompletions,
        avgScore,
        publishedCount: lessonSummaries.filter((l) => l.status === 'published').length,
        totalLessons: lessonSummaries.length,
        trackCompletions,
      },
      lessons: lessonSummaries,
    };
  }

  static createLesson(payload) {
    const id = `custom-${Date.now().toString(36)}`;
    const warningList = Array.isArray(payload.warning_signs)
      ? payload.warning_signs
      : String(payload.warning_signs || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

    const quizOptions = [
      payload.quiz_correct || 'Verify independently through official channels',
      payload.quiz_wrong_1 || 'Click the link immediately to avoid penalty',
      payload.quiz_wrong_2 || 'Share your OTP to confirm identity',
    ];

    const newLesson = {
      id,
      track_id: ['children', 'youth', 'seniors', 'citizens', 'women'].includes(payload.track_id) ? payload.track_id : 'youth',
      topic: String(payload.topic || 'Cyber Safety').trim(),
      difficulty: payload.difficulty || 'Beginner',
      duration: payload.duration || '3 min',
      title: String(payload.title || '').trim(),
      objective: String(payload.objective || 'Recognise warning signs and respond safely.').trim(),
      content: String(payload.content || '').trim(),
      warning_signs: warningList.length > 0 ? warningList : ['Unsolicited urgent request', 'Request for OTP, PIN, or advance payment'],
      recommended_action: String(payload.recommended_action || 'Pause, verify through official channels, and report on 1930 / cybercrime.gov.in.').trim(),
      source: String(payload.source || 'FraudLens Admin').trim(),
      reviewed_at: new Date().toISOString().split('T')[0],
      status: 'published',
      scenario: {
        prompt: String(payload.scenario_prompt || `Fictional training example: "${payload.title}" — urgent message asking for immediate payment or OTP.`).trim(),
        options: [
          { id: 'c1', text: 'Creates urgency to make you act without checking', isClue: true },
          { id: 'c2', text: 'Asks for sensitive details or payment via an unverified channel', isClue: true },
          { id: 'c3', text: 'Uses a polite greeting', isClue: false },
        ],
        explanation: String(payload.scenario_explanation || 'Scammers rely on urgency and unverified requests. Always verify independently.').trim(),
      },
      quiz: {
        question: String(payload.quiz_question || 'What is the safest response in this situation?').trim(),
        options: quizOptions,
        correct_answer: quizOptions[0],
        explanation: String(payload.quiz_explanation || 'Always pause and verify through official channels before acting.').trim(),
      },
    };

    LESSONS.push(newLesson);
    return newLesson;
  }

  static updateLessonStatus(lessonId, status) {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return null;
    if (status === 'published' || status === 'archived') {
      lesson.status = status;
    }
    lesson.reviewed_at = new Date().toISOString().split('T')[0];
    return {
      id: lesson.id,
      status: lesson.status,
      reviewed_at: lesson.reviewed_at,
    };
  }
}
