import type { LanguageCode } from '../types';

export interface LessonLocalized {
  title: string;
  duration: string;
  summary: string;
  takeaways: string[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LiteracyLesson {
  id: string;
  topic: string;
  content: Record<LanguageCode, LessonLocalized>;
}

export const LITERACY_LESSONS: LiteracyLesson[] = [
  {
    id: 'lesson_50_30_20',
    topic: 'Budgeting',
    content: {
      en: {
        title: 'The 50-30-20 Cashflow Rule',
        duration: '3 min',
        summary: 'A simple framework to divide take-home pay between essentials, lifestyle choices, and future security.',
        takeaways: [
          '50% Needs: Rent, groceries, utilities, transit, and core healthcare.',
          '30% Wants: Dining out, streaming, hobbies, and discretionary shopping.',
          '20% Savings & Debt Paydown: Emergency fund, SIPs, and goal contributions.',
        ],
        question: 'If your monthly take-home income is 50,000, how much should ideally go toward savings & goals under 50-30-20?',
        options: ['5,000 (10%)', '10,000 (20%)', '25,000 (50%)'],
        correctIndex: 1,
        explanation: '20% of 50,000 equals 10,000 dedicated to emergency savings, debt reduction, or investments.',
      },
      kn: {
        title: '50-30-20 ಆದಾಯ ಹಂಚಿಕೆ ನಿಯಮ',
        duration: '3 ನಿಮಿಷ',
        summary: 'ನಿಮ್ಮ ತಿಂಗಳ ಆದಾಯವನ್ನು ಅಗತ್ಯಗಳು, ಜೀವನಶೈಲಿ ಮತ್ತು ಭವಿಷ್ಯದ ಉಳಿತಾಯದ ನಡುವೆ ಹಂಚುವ ಸರಳ ವಿಧಾನ.',
        takeaways: [
          '50% ಅಗತ್ಯಗಳು: ಮನೆ ಬಾಡಿಗೆ, ದಿನಸಿ, ವಿದ್ಯುತ್/ನೀರು ಬಿಲ್, ಪ್ರಯಾಣ ಮತ್ತು ಆರೋಗ್ಯ.',
          '30% ಆಸೆಗಳು: ಹೋಟೆಲ್ ಊಟ, ಮನರಂಜನೆ, ಹವ್ಯಾಸಗಳು ಮತ್ತು ಶಾಪಿಂಗ್.',
          '20% ಉಳಿತಾಯ ಮತ್ತು ಸಾಲ ತೀರುವಳಿ: ತುರ್ತು ನಿಧಿ, SIP ಮತ್ತು ಗುರಿಗಳಿಗೆ ಹಣ.',
        ],
        question: 'ನಿಮ್ಮ ತಿಂಗಳ ಆದಾಯ 50,000 ಆಗಿದ್ದರೆ, 50-30-20 ನಿಯಮದ ಪ್ರಕಾರ ಉಳಿತಾಯಕ್ಕೆ ಎಷ್ಟು ಮೀಸಲಿಡಬೇಕು?',
        options: ['5,000 (10%)', '10,000 (20%)', '25,000 (50%)'],
        correctIndex: 1,
        explanation: '50,000 ರ 20% ಎಂದರೆ 10,000 ರೂ.ಗಳನ್ನು ತುರ್ತು ನಿಧಿ ಅಥವಾ ಹೂಡಿಕೆಗೆ ಮೀಸಲಿಡಬೇಕು.',
      },
      hi: {
        title: '50-30-20 बजट नियम',
        duration: '3 मिनट',
        summary: 'अपनी मासिक आय को जरूरतों, शौक और भविष्य की बचत में बांटने का आसान तरीका।',
        takeaways: [
          '50% जरूरतें: किराया, राशन, बिजली-पानी के बिल, आवागमन और स्वास्थ्य।',
          '30% इच्छाएं: बाहर खाना, मनोरंजन, शौक और अतिरिक्त खरीदारी।',
          '20% बचत और निवेश: इमरजेंसी फंड, SIP और बचत लक्ष्य।',
        ],
        question: 'यदि आपकी मासिक आय 50,000 है, तो 50-30-20 नियम के तहत बचत में कितना जाना चाहिए?',
        options: ['5,000 (10%)', '10,000 (20%)', '25,000 (50%)'],
        correctIndex: 1,
        explanation: '50,000 का 20% यानी 10,000 इमरजेंसी फंड, निवेश या लक्ष्य के लिए रखना चाहिए।',
      },
    },
  },
  {
    id: 'lesson_emergency_fund',
    topic: 'Resilience',
    content: {
      en: {
        title: 'Building an Emergency Buffer',
        duration: '4 min',
        summary: 'Protect yourself from unexpected medical bills or income pauses without relying on high-interest credit.',
        takeaways: [
          'Start with a starter cushion equal to 1 month of essential expenses.',
          'Gradually build toward 3 to 6 months of core living costs in an accessible account.',
          'Keep emergency money separate from daily spending wallets so it is not spent accidentally.',
        ],
        question: 'Where should an emergency fund be stored?',
        options: [
          'In a locked-in volatile investment you cannot withdraw quickly',
          'In a liquid savings account or sweep-in deposit accessible within 24 hours',
          'In cash inside your everyday shopping wallet',
        ],
        correctIndex: 1,
        explanation: 'Emergency funds need high liquidity and stability so they are immediately available without loss.',
      },
      kn: {
        title: 'ತುರ್ತು ನಿಧಿ (Emergency Fund) ನಿರ್ಮಾಣ',
        duration: '4 ನಿಮಿಷ',
        summary: 'ಅನಿರೀಕ್ಷಿತ ವೈದ್ಯಕೀಯ ವೆಚ್ಚ ಅಥವಾ ಆದಾಯದ ಕೊರತೆಯ ಸಮಯದಲ್ಲಿ ಸಾಲ ಮಾಡದೆ ನಿಭಾಯಿಸುವ ರಕ್ಷಣೆ.',
        takeaways: [
          'ಮೊದಲು 1 ತಿಂಗಳ ಅಗತ್ಯ ಖರ್ಚಿಗೆ ಸಮನಾದ ಆರಂಭಿಕ ನಿಧಿಯನ್ನು ಉಳಿಸಿ.',
          'ಕ್ರಮೇಣ 3 ರಿಂದ 6 ತಿಂಗಳ ಜೀವನ ವೆಚ್ಚಕ್ಕೆ ಸಮನಾದ ಹಣವನ್ನು ಪ್ರತ್ಯೇಕ ಖಾತೆಯಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.',
          'ತುರ್ತು ಹಣವನ್ನು ದೈನಂದಿನ ಖರ್ಚಿನ ವ್ಯಾಲೆಟ್‌ನಿಂದ ದೂರವಿಡಿ.',
        ],
        question: 'ತುರ್ತು ನಿಧಿಯನ್ನು ಎಲ್ಲಿ ಇಡುವುದು ಉತ್ತಮ?',
        options: [
          'ತ್ವರಿತವಾಗಿ ತೆಗೆಯಲಾಗದ ಅಪಾಯಕಾರಿ ಹೂಡಿಕೆಯಲ್ಲಿ',
          '24 ಗಂಟೆಯೊಳಗೆ ತೆಗೆಯಬಹುದಾದ ಲಿಕ್ವಿಡ್ ಉಳಿತಾಯ ಖಾತೆಯಲ್ಲಿ',
          'ದೈನಂದಿನ ಶಾಪಿಂಗ್ ವ್ಯಾಲೆಟ್‌ನಲ್ಲಿ ನಗದಾಗಿ',
        ],
        correctIndex: 1,
        explanation: 'ತುರ್ತು ನಿಧಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಸುಲಭವಾಗಿ ಮತ್ತು ನಷ್ಟವಿಲ್ಲದೆ ಸಿಗುವಂತಿರಬೇಕು.',
      },
      hi: {
        title: 'इमरजेंसी फंड कैसे बनाएं',
        duration: '4 मिनट',
        summary: 'अचानक आने वाले मेडिकल खर्च या आय रुकने पर बिना महंगे कर्ज के सुरक्षित रहें।',
        takeaways: [
          'शुरुआत कम से कम 1 महीने के जरूरी खर्च के बराबर बचत से करें।',
          'धीरे-धीरे 3 से 6 महीने के खर्च के बराबर राशि अलग खाते में जोड़ें।',
          'इमरजेंसी फंड को रोज़मर्रा के खर्च वाले वॉलेट से अलग रखें।',
        ],
        question: 'इमरजेंसी फंड कहाँ रखना सबसे बेहतर होता है?',
        options: [
          'किसी जोखिम भरे निवेश में जिसे तुरंत निकालना मुश्किल हो',
          'लिक्विड बचत खाते में जो 24 घंटे में आसानी से मिल सके',
          'रोज़ के शॉपिंग वॉलेट में',
        ],
        correctIndex: 1,
        explanation: 'इमरजेंसी फंड सुरक्षित और तुरंत उपलब्ध (लिक्विड) होना चाहिए।',
      },
    },
  },
  {
    id: 'lesson_upi_safety',
    topic: 'Security',
    content: {
      en: {
        title: 'UPI & Digital Payment Safety',
        duration: '3 min',
        summary: 'Recognize common collect-request traps, fake KYC SMS messages, and QR scams before approving.',
        takeaways: [
          'You NEVER enter your UPI PIN to receive money — PIN is strictly for sending money out.',
          'Never install screen-sharing apps when someone calls claiming to be bank support or a buyer.',
          'Always verify the receiver name and amount on your payment screen before typing your PIN.',
        ],
        question: 'A buyer online sends you a QR code and asks you to enter your UPI PIN to receive a refund. What should you do?',
        options: [
          'Enter the PIN quickly so the refund arrives',
          'Decline immediately — receiving money never requires a UPI PIN',
          'Share your OTP instead',
        ],
        correctIndex: 1,
        explanation: 'Entering a UPI PIN or scanning a payment QR only debits your account; it never credits money.',
      },
      kn: {
        title: 'UPI ಮತ್ತು ಡಿಜಿಟಲ್ ಪಾವತಿ ಸುರಕ್ಷತೆ',
        duration: '3 ನಿಮಿಷ',
        summary: 'ಹಣ ಪಾವತಿ ಮಾಡುವ ಮೊದಲು ನಕಲಿ KYC SMS, QR ಕೋಡ್ ಮತ್ತು ಕಲೆಕ್ಟ್ ವಿನಂತಿ ವಂಚನೆಗಳನ್ನು ಗುರುತಿಸಿ.',
        takeaways: [
          'ಹಣ ಸ್ವೀಕರಿಸಲು ಎಂದಿಗೂ UPI PIN ನಮೂದಿಸಬೇಕಾಗಿಲ್ಲ — PIN ಕೇವಲ ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ.',
          'ಬ್ಯಾಂಕ್ ಅಥವಾ ಗ್ರಾಹಕ ಸೇವೆಯ ಹೆಸರಿನಲ್ಲಿ ಯಾರಾದರೂ ಸ್ಕ್ರೀನ್-ಶೇರ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳಿದರೆ ತಿರಸ್ಕರಿಸಿ.',
          'PIN ಹಾಕುವ ಮೊದಲು ಪರದೆಯ ಮೇಲೆ ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು ಮತ್ತು ಮೊತ್ತವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
        ],
        question: 'ಆನ್‌ಲೈನ್ ಖರೀದಿದಾರರು ನಿಮಗೆ ಹಣ ಕಳುಹಿಸಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UPI PIN ಹಾಕಲು ಹೇಳಿದರೆ ಏನು ಮಾಡಬೇಕು?',
        options: [
          'ಹಣ ಬರಲು ತಕ್ಷಣ PIN ನಮೂದಿಸಿ',
          'ತಕ್ಷಣ ತಿರಸ್ಕರಿಸಿ — ಹಣ ಪಡೆಯಲು UPI PIN ಅಗತ್ಯವಿಲ್ಲ',
          'ಅದರ ಬದಲು OTP ಹಂಚಿಕೊಳ್ಳಿ',
        ],
        correctIndex: 1,
        explanation: 'UPI PIN ನಮೂದಿಸುವುದರಿಂದ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ, ಹಣ ಜಮೆಯಾಗುವುದಿಲ್ಲ.',
      },
      hi: {
        title: 'UPI और डिजिटल भुगतान सुरक्षा',
        duration: '3 मिनट',
        summary: 'भुगतान करने से पहले नकली KYC SMS, कलेक्ट रिक्वेस्ट और QR कोड ठगी को पहचानें।',
        takeaways: [
          'पैसे प्राप्त करने के लिए कभी भी UPI PIN नहीं डालना होता — PIN केवल पैसे भेजने के लिए होता है।',
          'बैंक सहायता के नाम पर स्क्रीन-शेयरिंग ऐप डाउनलोड करने को कहे तो तुरंत मना करें।',
          'PIN डालने से पहले स्क्रीन पर प्राप्तकर्ता का नाम और राशि ध्यान से जांचें।',
        ],
        question: 'कोई व्यक्ति रिफंड देने के लिए आपको QR कोड भेजकर UPI PIN डालने को कहे तो क्या करें?',
        options: [
          'जल्दी से PIN डाल दें ताकि पैसा आ जाए',
          'तुरंत मना करें — पैसे पाने के लिए कभी PIN की जरूरत नहीं होती',
          'अपना OTP बता दें',
        ],
        correctIndex: 1,
        explanation: 'UPI PIN डालने या पेमेंट QR स्कैन करने से पैसे कटते हैं, खाते में आते नहीं हैं।',
      },
    },
  },
  {
    id: 'lesson_compounding',
    topic: 'Growth',
    content: {
      en: {
        title: 'Compounding & Consistent Investing',
        duration: '4 min',
        summary: 'Why starting small and staying consistent beats waiting to invest large amounts later.',
        takeaways: [
          'Compounding earns returns not just on your principal, but on past returns too.',
          'Automated monthly transfers (SIPs) remove guesswork and build discipline.',
          'Time in the market matters more than trying to predict short-term swings.',
        ],
        question: 'What drives the steepest growth in compound interest over long periods?',
        options: [
          'Frequent withdrawals every few months',
          'Time and regular reinvestment of returns',
          'Waiting until the final year to deposit everything',
        ],
        correctIndex: 1,
        explanation: 'Compounding accelerates exponentially when returns stay invested over more years.',
      },
      kn: {
        title: 'ಚಕ್ರಬಡ್ಡಿ (Compounding) ಮತ್ತು ನಿಯಮಿತ ಹೂಡಿಕೆ',
        duration: '4 ನಿಮಿಷ',
        summary: 'ದೊಡ್ಡ ಮೊತ್ತಕ್ಕಾಗಿ ಕಾಯುವುದಕ್ಕಿಂತ ಚಿಕ್ಕ ಮೊತ್ತದೊಂದಿಗೆ ನಿಯಮಿತವಾಗಿ ಪ್ರಾರಂಭಿಸುವುದು ಏಕೆ ಹೆಚ್ಚು ಲಾಭದಾಯಕ.',
        takeaways: [
          'ಚಕ್ರಬಡ್ಡಿಯು ನಿಮ್ಮ ಮೂಲ ಹಣದ ಮೇಲೆ ಮಾತ್ರವಲ್ಲ, ಹಿಂದಿನ ಲಾಭದ ಮೇಲೂ ಲಾಭವನ್ನು ತರುತ್ತದೆ.',
          'ತಿಂಗಳ ಸ್ವಯಂಚಾಲಿತ SIP ಹೂಡಿಕೆಯು ಶಿಸ್ತನ್ನು ಬೆಳೆಸುತ್ತದೆ.',
          'ಮಾರುಕಟ್ಟೆಯ ಅಲ್ಪಾವಧಿ ಏರಿಳಿತಕ್ಕಿಂತ ಹೂಡಿಕೆಯ ಸಮಯಾವಧಿ ಮುಖ್ಯ.',
        ],
        question: 'ದೀರ್ಘಾವಧಿಯಲ್ಲಿ ಚಕ್ರಬಡ್ಡಿಯ ಬೆಳವಣಿಗೆಯನ್ನು ಯಾವುದು ವೇಗಗೊಳಿಸುತ್ತದೆ?',
        options: [
          'ಪ್ರತಿ ಕೆಲವು ತಿಂಗಳಿಗೊಮ್ಮೆ ಹಣ ತೆಗೆಯುವುದು',
          'ಸಮಯ ಮತ್ತು ಲಾಭವನ್ನು ನಿರಂತರವಾಗಿ ಮರುಹೂಡಿಕೆ ಮಾಡುವುದು',
          'ಕೊನೆಯ ವರ್ಷದವರೆಗೆ ಕಾಯುವುದು',
        ],
        correctIndex: 1,
        explanation: 'ಹೂಡಿಕೆ ಹೆಚ್ಚು ವರ್ಷಗಳ ಕಾಲ ಉಳಿದಷ್ಟೂ ಚಕ್ರಬಡ್ಡಿಯ ಶಕ್ತಿ ವೇಗವಾಗಿ ಹೆಚ್ಚುತ್ತದೆ.',
      },
      hi: {
        title: 'चक्रवृद्धि ब्याज (Compounding) की शक्ति',
        duration: '4 मिनट',
        summary: 'बड़ी रकम का इंतजार करने के बजाय छोटी राशि से नियमित शुरुआत क्यों अधिक प्रभावी होती है।',
        takeaways: [
          'कंपाउंडिंग में आपको मूलधन के साथ-साथ पिछले मुनाफे पर भी रिटर्न मिलता है।',
          'हर महीने नियमित निवेश (SIP) अनुशासन बनाता है और जोखिम कम करता है।',
          'कम समय में बाजार का अंदाज़ा लगाने से ज्यादा जरूरी निवेश का समय है।',
        ],
        question: 'लंबे समय में कंपाउंडिंग को सबसे तेज़ क्या बढ़ाता है?',
        options: [
          'हर कुछ महीनों में पैसे निकाल लेना',
          'समय और रिटर्न को लगातार निवेशित रखना',
          'अंतिम साल तक इंतजार करना',
        ],
        correctIndex: 1,
        explanation: 'जितने अधिक वर्षों तक रिटर्न निवेशित रहता है, कंपाउंडिंग उतनी ही तेज़ी से बढ़ती है।',
      },
    },
  },
  {
    id: 'lesson_credit_trap',
    topic: 'Debt',
    content: {
      en: {
        title: 'Credit Cards & Minimum-Due Traps',
        duration: '3 min',
        summary: 'Understand how paying only the minimum due multiplies interest costs and how to keep credit healthy.',
        takeaways: [
          'Always pay the full statement balance on time to pay 0% interest.',
          'Paying only the minimum due triggers high monthly interest on the entire remaining balance.',
          'Keep credit utilization below 30% of your total limit to protect your credit score.',
        ],
        question: 'If you pay only the "Minimum Amount Due" on a credit card statement, what happens?',
        options: [
          'Remaining balance is interest-free until next year',
          'You avoid late fees, but steep interest accrues on the unpaid balance',
          'Your credit limit doubles automatically',
        ],
        correctIndex: 1,
        explanation: 'Minimum due only prevents a late penalty; revolving balances accrue high annualized interest.',
      },
      kn: {
        title: 'ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಮತ್ತು ಕನಿಷ್ಠ ಪಾವತಿ ಬಲೆ',
        duration: '3 ನಿಮಿಷ',
        summary: 'ಕೇವಲ ಕನಿಷ್ಠ ಮೊತ್ತ (Minimum Due) ಪಾವತಿಸುವುದರಿಂದ ಬಡ್ಡಿ ಹೇಗೆ ಹೆಚ್ಚಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
        takeaways: [
          'ಶೂನ್ಯ ಬಡ್ಡಿಗಾಗಿ ಯಾವಾಗಲೂ ಪೂರ್ಣ ಬಿಲ್ ಮೊತ್ತವನ್ನು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಪಾವತಿಸಿ.',
          'ಕನಿಷ್ಠ ಮೊತ್ತ ಪಾವತಿಸಿದರೆ ಉಳಿದ ಮೊತ್ತದ ಮೇಲೆ ಭಾರಿ ಬಡ್ಡಿ ವಿಧಿಸಲಾಗುತ್ತದೆ.',
          'ಉತ್ತಮ ಕ್ರೆಡಿಟ್ ಸ್ಕೋರ್‌ಗಾಗಿ ಕಾರ್ಡ್ ಮಿತಿಯ 30% ಕ್ಕಿಂತ ಕಡಿಮೆ ಬಳಸಿ.',
        ],
        question: 'ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಕೇವಲ "Minimum Amount Due" ಪಾವತಿಸಿದರೆ ಏನಾಗುತ್ತದೆ?',
        options: [
          'ಉಳಿದ ಮೊತ್ತಕ್ಕೆ ಯಾವುದೇ ಬಡ್ಡಿ ಇರುವುದಿಲ್ಲ',
          'ದಂಡ ತಪ್ಪುತ್ತದೆ, ಆದರೆ ಬಾಕಿ ಮೊತ್ತಕ್ಕೆ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಸೇರುತ್ತದೆ',
          'ಕ್ರೆಡಿಟ್ ಮಿತಿ ದ್ವಿಗುಣಗೊಳ್ಳುತ್ತದೆ',
        ],
        correctIndex: 1,
        explanation: 'ಕನಿಷ್ಠ ಪಾವತಿಯು ಕೇವಲ ಲೇಟ್ ಫೀ ತಪ್ಪಿಸುತ್ತದೆ; ಬಾಕಿ ಹಣದ ಮೇಲೆ ಬಡ್ಡಿ ಬೆಳೆಯುತ್ತಲೇ ಇರುತ್ತದೆ.',
      },
      hi: {
        title: 'क्रेडिट कार्ड और मिनिमम ड्यू का जाल',
        duration: '3 मिनट',
        summary: 'समझें कि केवल न्यूनतम राशि चुकाने पर ब्याज कैसे बढ़ता है और क्रेडिट स्कोर कैसे सुरक्षित रखें।',
        takeaways: [
          'शून्य ब्याज के लिए हमेशा समय पर पूरा स्टेटमेंट बिल चुकाएं।',
          'केवल मिनिमम ड्यू भरने से बची हुई राशि पर भारी ब्याज लगता है।',
          'अच्छे क्रेडिट स्कोर के लिए कार्ड लिमिट का 30% से कम उपयोग करें।',
        ],
        question: 'क्रेडिट कार्ड बिल में केवल "Minimum Amount Due" भरने पर क्या होता है?',
        options: [
          'बचे हुए पैसे पर कोई ब्याज नहीं लगता',
          'लेट फीस बचती है, लेकिन बकाया राशि पर भारी ब्याज जुड़ता रहता है',
          'क्रेडिट लिमिट अपने आप दोगुनी हो जाती है',
        ],
        correctIndex: 1,
        explanation: 'मिनिमम ड्यू केवल लेट पेनल्टी से बचाता है, ब्याज से नहीं।',
      },
    },
  },
];
