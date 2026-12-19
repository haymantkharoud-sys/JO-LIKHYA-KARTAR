// Jo Likhya Kartar — Hindi and Punjabi wording for the PDF report and the share card.
// Keys are the English words and phrases the app already uses; anything not listed stays in English.

const HI = {
  // grahas
  Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु", Lagna: "लग्न",
  // signs
  Aries: "मेष", Taurus: "वृषभ", Gemini: "मिथुन", Cancer: "कर्क", Leo: "सिंह", Virgo: "कन्या", Libra: "तुला", Scorpio: "वृश्चिक",
  Sagittarius: "धनु", Capricorn: "मकर", Aquarius: "कुंभ", Pisces: "मीन",
  // nakshatras (multi-word names are joined from their parts)
  Ashwini: "अश्विनी", Bharani: "भरणी", Krittika: "कृत्तिका", Rohini: "रोहिणी", Mrigashira: "मृगशिरा", Ardra: "आर्द्रा", Punarvasu: "पुनर्वसु",
  Pushya: "पुष्य", Ashlesha: "आश्लेषा", Magha: "मघा", Purva: "पूर्वा", Uttara: "उत्तरा", Phalguni: "फाल्गुनी", Hasta: "हस्त", Chitra: "चित्रा",
  Swati: "स्वाति", Vishakha: "विशाखा", Anuradha: "अनुराधा", Jyeshtha: "ज्येष्ठा", Mula: "मूल", Ashadha: "आषाढ़ा", Shravana: "श्रवण",
  Dhanishta: "धनिष्ठा", Shatabhisha: "शतभिषा", Bhadrapada: "भाद्रपद", Revati: "रेवती",
  // tithis
  Shukla: "शुक्ल", Krishna: "कृष्ण", Pratipada: "प्रतिपदा", Dwitiya: "द्वितीया", Tritiya: "तृतीया", Chaturthi: "चतुर्थी", Panchami: "पंचमी",
  Shashthi: "षष्ठी", Saptami: "सप्तमी", Ashtami: "अष्टमी", Navami: "नवमी", Dashami: "दशमी", Ekadashi: "एकादशी", Dwadashi: "द्वादशी",
  Trayodashi: "त्रयोदशी", Chaturdashi: "चतुर्दशी", Purnima: "पूर्णिमा", Amavasya: "अमावस्या",
  // nitya yogas
  Vishkambha: "विष्कम्भ", Priti: "प्रीति", Ayushman: "आयुष्मान", Saubhagya: "सौभाग्य", Shobhana: "शोभन", Atiganda: "अतिगण्ड", Sukarma: "सुकर्मा",
  Dhriti: "धृति", Shula: "शूल", Ganda: "गण्ड", Vriddhi: "वृद्धि", Dhruva: "ध्रुव", Vyaghata: "व्याघात", Harshana: "हर्षण", Vajra: "वज्र",
  Siddhi: "सिद्धि", Vyatipata: "व्यतीपात", Variyan: "वरीयान", Parigha: "परिघ", Shiva: "शिव", Siddha: "सिद्ध", Sadhya: "साध्य", Shubha: "शुभ",
  Brahma: "ब्रह्म", Indra: "इन्द्र", Vaidhriti: "वैधृति",
  // karanas
  Bava: "बव", Balava: "बालव", Kaulava: "कौलव", Taitila: "तैतिल", Gara: "गर", Vanija: "वणिज", Vishti: "विष्टि", Shakuni: "शकुनि",
  Chatushpada: "चतुष्पाद", Naga: "नाग", Kimstughna: "किंस्तुघ्न",
  // weekdays, months
  Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार", Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार", Sunday: "रविवार",
  January: "जनवरी", February: "फ़रवरी", March: "मार्च", April: "अप्रैल", May: "मई", June: "जून", July: "जुलाई", August: "अगस्त",
  September: "सितंबर", October: "अक्टूबर", November: "नवंबर", December: "दिसंबर",
  // vargas
  Rasi: "राशि", Hora: "होरा", Drekkana: "द्रेष्काण", Chaturthamsa: "चतुर्थांश", Panchamsa: "पंचमांश", Shashthamsa: "षष्ठांश", Saptamsa: "सप्तांश",
  Ashtamsa: "अष्टमांश", Navamsa: "नवांश", Dasamsa: "दशांश", Dwadasamsa: "द्वादशांश", Shodasamsa: "षोडशांश", Vimsamsa: "विंशांश",
  Siddhamsa: "सिद्धांश", Bhamsa: "भांश", Trimsamsa: "त्रिंशांश", Khavedamsa: "खवेदांश", Akshavedamsa: "अक्षवेदांश", Shashtiamsa: "षष्ट्यंश",
  Navanavamsa: "नवनवांश",
  "Body, general life": "शरीर, सामान्य जीवन", Wealth: "धन", "Siblings, courage": "भाई-बहन, साहस", "Fortune, property": "भाग्य, संपत्ति",
  "Fame, power": "यश, शक्ति", "Health, enemies": "स्वास्थ्य, शत्रु", Children: "संतान", "Longevity, obstacles": "आयु, बाधाएँ",
  "Spouse, dharma": "जीवनसाथी, धर्म", Career: "व्यवसाय", Parents: "माता-पिता", "Vehicles, comforts": "वाहन, सुख", "Spiritual practice": "साधना",
  Education: "शिक्षा", Strengths: "बल", Misfortunes: "कष्ट", "Maternal legacy": "मातृ पक्ष", "Paternal legacy": "पितृ पक्ष",
  "Past-life karma": "पूर्व जन्म कर्म", "Subtle strength": "सूक्ष्म बल",
  // panchanga and cover
  Nakshatra: "नक्षत्र", Tithi: "तिथि", Vara: "वार", Yoga: "योग", Karana: "करण", pada: "पद", Panchanga: "पंचांग",
  "Janam Kundali": "जन्म कुंडली", Prepared: "तैयार", "Prepared by": "द्वारा तैयार",
  "Running dasha": "चालू दशा", Mahadasha: "महादशा", Antardasha: "अंतर्दशा", Pratyantar: "प्रत्यंतर", mahadasha: "महादशा",
  "Outside listed range": "सूची की अवधि से बाहर", "Chara karakas": "चर कारक", "7-planet scheme": "7 ग्रह पद्धति",
  Atmakaraka: "आत्मकारक", Amatyakaraka: "अमात्यकारक", Bhratrikaraka: "भ्रातृकारक", Matrikaraka: "मातृकारक", Putrakaraka: "पुत्रकारक",
  Gnatikaraka: "ज्ञातिकारक", Darakaraka: "दाराकारक", Karaka: "कारक",
  Day: "दिन", Sunrise: "सूर्योदय", Sunset: "सूर्यास्त", "Sunrise / Sunset": "सूर्योदय / सूर्यास्त", "Vara lord": "वार स्वामी",
  "Moon phase": "चंद्र कला", "Moon from Sun": "सूर्य से चंद्र", "from Sun": "सूर्य से", benefic: "शुभ", malefic: "पाप", neutral: "सम",
  "R after a planet = retrograde. Degrees within sign.": "ग्रह के बाद R = वक्री। अंश राशि के भीतर।",
  "Vara counted from sunrise.": "वार की गणना सूर्योदय से।",
  // grahas page
  Grahas: "ग्रह", "Sidereal positions at birth": "जन्म के समय निरयन स्थिति", Graha: "ग्रह", Sign: "राशि", Degree: "अंश",
  "N. lord": "न. स्वामी", House: "भाव", Dignity: "अवस्था", Nature: "स्वभाव", Functional: "कार्यात्मक", Flags: "चिह्न",
  Exalted: "उच्च", Debilitated: "नीच", Moolatrikona: "मूलत्रिकोण", "Own sign": "स्वराशि", Friend: "मित्र", Enemy: "शत्रु", Neutral: "सम",
  Yogakaraka: "योगकारक", "Functional benefic": "कार्यात्मक शुभ", "Functional malefic": "कार्यात्मक पाप", "Acts as malefic": "पाप समान",
  "Yogakaraka (kendra + trikona lord)": "योगकारक (केंद्र + त्रिकोण स्वामी)", "Functional benefic (lord of the Lagna or a trikona)": "कार्यात्मक शुभ (लग्न/त्रिकोण स्वामी)",
  "Functional malefic (dusthana lord)": "कार्यात्मक पाप (दुःस्थान स्वामी)", "Functional malefic (3rd/11th lord)": "कार्यात्मक पाप (3/11 भाव स्वामी)",
  "Neutral (kendra lord)": "सम (केंद्र स्वामी)", "Neutral (kendra lord, kendradhipati dosha)": "सम (केंद्र स्वामी, केंद्राधिपति दोष)",
  "Neutral (maraka/2nd lord)": "सम (मारक/2 भाव स्वामी)",
  Bhavas: "भाव", "Whole-sign houses, sign-based graha drishti": "राशि भाव, राशि आधारित ग्रह दृष्टि", "Lord (in house)": "स्वामी (भाव में)",
  Occupants: "स्थित ग्रह", "Benefic aspects": "शुभ दृष्टि", "Malefic aspects": "पाप दृष्टि",
  Drishti: "दृष्टि", "What each graha aspects": "प्रत्येक ग्रह की दृष्टि", From: "से", To: "तक", Aspects: "दृष्टि",
  // dasha page
  "Vimshottari dasha": "विंशोत्तरी दशा", running: "चालू", Antardashas: "अंतर्दशाएँ", Period: "अवधि",
  // vargas, tables
  "Divisional charts": "वर्ग कुंडलियाँ", "Shodashavarga and beyond, Parashara rules": "षोडशवर्ग एवं अन्य, पाराशर नियम",
  "Sign placements across vargas": "वर्गों में राशि स्थिति", "Green = exalted / own sign, red = debilitated": "हरा = उच्च / स्वराशि, लाल = नीच",
  "Who aspects whom": "कौन किसे देखता है", "Number = aspect counted from the aspecting graha": "संख्या = दृष्टि डालने वाले ग्रह से गिनती",
  Aspecting: "दृष्टा", conj: "युति", "Natural and functional nature": "नैसर्गिक एवं कार्यात्मक स्वभाव", Natural: "नैसर्गिक", Rules: "स्वामित्व",
  "In house": "भाव में",
  "Natural benefics: Jupiter, Venus, waxing Moon (84°-276° from the Sun) and unafflicted Mercury.": "नैसर्गिक शुभ: गुरु, शुक्र, बढ़ता चंद्र (सूर्य से 84°-276°) और अपीड़ित बुध।",
  "Calculated with the Swiss Ephemeris (Moshier). Independent software, not affiliated with Jagannatha Hora.": "स्विस एफ़ेमेरिस (मोशियर) से गणना। स्वतंत्र सॉफ़्टवेयर।",
  // yogas and ashtakavarga page
  Yogas: "योग", "Combinations found in the chart": "कुंडली में पाए गए योग", Kind: "प्रकार", "Raja and Dhana": "राज एवं धन", "Moon and Sun": "चंद्र एवं सूर्य",
  Mahapurusha: "महापुरुष", Strength: "बल", Doshas: "दोष", Ashtakavarga: "अष्टकवर्ग", Sarvashtakavarga: "सर्वाष्टकवर्ग",
  Bhinnashtakavarga: "भिन्नाष्टकवर्ग", Total: "कुल", "Bindus per sign, out of 337": "प्रत्येक राशि के बिंदु, कुल 337",
  "No classical combinations found.": "कोई शास्त्रीय योग नहीं मिला।",
  "Yogas are read from rules; weigh them with dasha and the strength of the planets involved.": "योग नियमों से पढ़े गए हैं; इन्हें दशा और संबंधित ग्रहों के बल के साथ देखें।",
  Lahiri: "लाहिड़ी", ayanamsa: "अयनांश", "Mean node": "मध्यम राहु", "True node": "स्पष्ट राहु", "Whole-sign houses": "राशि भाव पद्धति",
  "Vimshottari year": "विंशोत्तरी वर्ष", days: "दिन", Krishnamurti: "कृष्णमूर्ति", "True Chitra": "स्पष्ट चित्रा", "B.V. Raman": "बी.वी. रमन",
  Retrograde: "वक्री", Combust: "अस्त", Vargottama: "वर्गोत्तम",
  Gajakesari: "गजकेसरी", "Budha-Aditya": "बुधादित्य", Amala: "अमला", Sunapha: "सुनफा", Anapha: "अनफा", Durudhara: "दुरुधरा", Kemadruma: "केमद्रुम",
  Vasi: "वासि", Vesi: "वेसि", Ubhayachari: "उभयचरी", Adhi: "अधि", Raja: "राज", Dhana: "धन", "Chandra-Mangala": "चंद्र-मंगल", Guru: "गुरु",
  Chandala: "चांडाल", Manglik: "मांगलिक", Kuja: "कुज", dosha: "दोष", Kaal: "काल", Sarp: "सर्प", Partial: "आंशिक", partial: "आंशिक", Grahan: "ग्रहण",
  Neecha: "नीच", Bhanga: "भंग", Ruchaka: "रुचक", Bhadra: "भद्र", Hamsa: "हंस", Malavya: "मालव्य", Sasa: "शश", Harsha: "हर्ष", Sarala: "सरल",
  Vimala: "विमल", Viparita: "विपरीत", Parivartana: "परिवर्तन", yoga: "योग", is: "है", Bindus: "बिंदु",
};

const PA = {
  Sun: "ਸੂਰਜ", Moon: "ਚੰਦਰ", Mars: "ਮੰਗਲ", Mercury: "ਬੁੱਧ", Jupiter: "ਗੁਰੂ", Venus: "ਸ਼ੁੱਕਰ", Saturn: "ਸ਼ਨੀ", Rahu: "ਰਾਹੂ", Ketu: "ਕੇਤੂ", Lagna: "ਲਗਨ",
  Aries: "ਮੇਖ", Taurus: "ਬ੍ਰਿਖ", Gemini: "ਮਿਥੁਨ", Cancer: "ਕਰਕ", Leo: "ਸਿੰਘ", Virgo: "ਕੰਨਿਆ", Libra: "ਤੁਲਾ", Scorpio: "ਬ੍ਰਿਸ਼ਚਕ",
  Sagittarius: "ਧਨ", Capricorn: "ਮਕਰ", Aquarius: "ਕੁੰਭ", Pisces: "ਮੀਨ",
  Ashwini: "ਅਸ਼ਵਨੀ", Bharani: "ਭਰਣੀ", Krittika: "ਕ੍ਰਿਤਿਕਾ", Rohini: "ਰੋਹਿਣੀ", Mrigashira: "ਮ੍ਰਿਗਸ਼ਿਰਾ", Ardra: "ਆਰਦਰਾ", Punarvasu: "ਪੁਨਰਵਸੁ",
  Pushya: "ਪੁਸ਼ਯ", Ashlesha: "ਆਸ਼ਲੇਖਾ", Magha: "ਮਘਾ", Purva: "ਪੂਰਵਾ", Uttara: "ਉੱਤਰਾ", Phalguni: "ਫਾਲਗੁਨੀ", Hasta: "ਹਸਤ", Chitra: "ਚਿਤਰਾ",
  Swati: "ਸਵਾਤੀ", Vishakha: "ਵਿਸ਼ਾਖਾ", Anuradha: "ਅਨੁਰਾਧਾ", Jyeshtha: "ਜੇਸ਼ਠਾ", Mula: "ਮੂਲ", Ashadha: "ਆਸ਼ਾੜ੍ਹਾ", Shravana: "ਸ਼ਰਵਣ",
  Dhanishta: "ਧਨਿਸ਼ਠਾ", Shatabhisha: "ਸ਼ਤਭਿਸ਼ਾ", Bhadrapada: "ਭਾਦਰਪਦ", Revati: "ਰੇਵਤੀ",
  Shukla: "ਸ਼ੁਕਲ", Krishna: "ਕ੍ਰਿਸ਼ਨ", Pratipada: "ਏਕਮ", Dwitiya: "ਦੂਜ", Tritiya: "ਤੀਜ", Chaturthi: "ਚੌਥ", Panchami: "ਪੰਚਮੀ", Shashthi: "ਛੱਠ",
  Saptami: "ਸਪਤਮੀ", Ashtami: "ਅਸ਼ਟਮੀ", Navami: "ਨੌਮੀ", Dashami: "ਦਸਮੀ", Ekadashi: "ਇਕਾਦਸ਼ੀ", Dwadashi: "ਦੁਆਦਸ਼ੀ", Trayodashi: "ਤੇਰਸ",
  Chaturdashi: "ਚੌਦਸ", Purnima: "ਪੂਰਨਮਾਸ਼ੀ", Amavasya: "ਮੱਸਿਆ",
  Vishkambha: "ਵਿਸ਼ਕੰਭ", Priti: "ਪ੍ਰੀਤੀ", Ayushman: "ਆਯੁਸ਼ਮਾਨ", Saubhagya: "ਸੌਭਾਗ", Shobhana: "ਸ਼ੋਭਨ", Atiganda: "ਅਤਿਗੰਡ", Sukarma: "ਸੁਕਰਮਾ",
  Dhriti: "ਧ੍ਰਿਤੀ", Shula: "ਸ਼ੂਲ", Ganda: "ਗੰਡ", Vriddhi: "ਵ੍ਰਿਧੀ", Dhruva: "ਧ੍ਰੁਵ", Vyaghata: "ਵਿਆਘਾਤ", Harshana: "ਹਰਸ਼ਣ", Vajra: "ਵਜਰ",
  Siddhi: "ਸਿੱਧੀ", Vyatipata: "ਵਿਅਤੀਪਾਤ", Variyan: "ਵਰੀਆਨ", Parigha: "ਪਰਿਘ", Shiva: "ਸ਼ਿਵ", Siddha: "ਸਿੱਧ", Sadhya: "ਸਾਧਯ", Shubha: "ਸ਼ੁਭ",
  Brahma: "ਬ੍ਰਹਮ", Indra: "ਇੰਦਰ", Vaidhriti: "ਵੈਧ੍ਰਿਤੀ",
  Bava: "ਬਵ", Balava: "ਬਾਲਵ", Kaulava: "ਕੌਲਵ", Taitila: "ਤੈਤਿਲ", Gara: "ਗਰ", Vanija: "ਵਣਿਜ", Vishti: "ਵਿਸ਼ਟੀ", Shakuni: "ਸ਼ਕੁਨੀ",
  Chatushpada: "ਚਤੁਸ਼ਪਾਦ", Naga: "ਨਾਗ", Kimstughna: "ਕਿੰਸਤੁਘਨ",
  Monday: "ਸੋਮਵਾਰ", Tuesday: "ਮੰਗਲਵਾਰ", Wednesday: "ਬੁੱਧਵਾਰ", Thursday: "ਵੀਰਵਾਰ", Friday: "ਸ਼ੁੱਕਰਵਾਰ", Saturday: "ਸ਼ਨੀਵਾਰ", Sunday: "ਐਤਵਾਰ",
  January: "ਜਨਵਰੀ", February: "ਫ਼ਰਵਰੀ", March: "ਮਾਰਚ", April: "ਅਪ੍ਰੈਲ", May: "ਮਈ", June: "ਜੂਨ", July: "ਜੁਲਾਈ", August: "ਅਗਸਤ",
  September: "ਸਤੰਬਰ", October: "ਅਕਤੂਬਰ", November: "ਨਵੰਬਰ", December: "ਦਸੰਬਰ",
  Rasi: "ਰਾਸ਼ੀ", Hora: "ਹੋਰਾ", Drekkana: "ਦ੍ਰੇਸ਼ਕਾਣ", Chaturthamsa: "ਚਤੁਰਥਾਂਸ਼", Panchamsa: "ਪੰਚਮਾਂਸ਼", Shashthamsa: "ਸ਼ਸ਼ਠਾਂਸ਼", Saptamsa: "ਸਪਤਾਂਸ਼",
  Ashtamsa: "ਅਸ਼ਟਮਾਂਸ਼", Navamsa: "ਨਵਾਂਸ਼", Dasamsa: "ਦਸ਼ਾਂਸ਼", Dwadasamsa: "ਦੁਆਦਸ਼ਾਂਸ਼", Shodasamsa: "ਸ਼ੋਡਸ਼ਾਂਸ਼", Vimsamsa: "ਵਿੰਸ਼ਾਂਸ਼",
  Siddhamsa: "ਸਿੱਧਾਂਸ਼", Bhamsa: "ਭਾਂਸ਼", Trimsamsa: "ਤ੍ਰਿੰਸ਼ਾਂਸ਼", Khavedamsa: "ਖਵੇਦਾਂਸ਼", Akshavedamsa: "ਅਕਸ਼ਵੇਦਾਂਸ਼", Shashtiamsa: "ਸ਼ਸ਼ਟਿਆਂਸ਼",
  Navanavamsa: "ਨਵਨਵਾਂਸ਼",
  "Body, general life": "ਸਰੀਰ, ਆਮ ਜੀਵਨ", Wealth: "ਧਨ", "Siblings, courage": "ਭੈਣ-ਭਰਾ, ਹਿੰਮਤ", "Fortune, property": "ਕਿਸਮਤ, ਜਾਇਦਾਦ",
  "Fame, power": "ਜਸ, ਤਾਕਤ", "Health, enemies": "ਸਿਹਤ, ਦੁਸ਼ਮਣ", Children: "ਸੰਤਾਨ", "Longevity, obstacles": "ਉਮਰ, ਰੁਕਾਵਟਾਂ",
  "Spouse, dharma": "ਜੀਵਨ ਸਾਥੀ, ਧਰਮ", Career: "ਕਿੱਤਾ", Parents: "ਮਾਪੇ", "Vehicles, comforts": "ਵਾਹਨ, ਸੁੱਖ", "Spiritual practice": "ਸਾਧਨਾ",
  Education: "ਸਿੱਖਿਆ", Strengths: "ਬਲ", Misfortunes: "ਕਸ਼ਟ", "Maternal legacy": "ਨਾਨਕਾ ਪੱਖ", "Paternal legacy": "ਦਾਦਕਾ ਪੱਖ",
  "Past-life karma": "ਪਿਛਲੇ ਜਨਮ ਦੇ ਕਰਮ", "Subtle strength": "ਸੂਖਮ ਬਲ",
  Nakshatra: "ਨਕਸ਼ੱਤਰ", Tithi: "ਤਿੱਥ", Vara: "ਵਾਰ", Yoga: "ਯੋਗ", Karana: "ਕਰਣ", pada: "ਪਦ", Panchanga: "ਪੰਚਾਂਗ",
  "Janam Kundali": "ਜਨਮ ਕੁੰਡਲੀ", Prepared: "ਤਿਆਰ", "Prepared by": "ਵੱਲੋਂ ਤਿਆਰ",
  "Running dasha": "ਚੱਲ ਰਹੀ ਦਸ਼ਾ", Mahadasha: "ਮਹਾਦਸ਼ਾ", Antardasha: "ਅੰਤਰਦਸ਼ਾ", Pratyantar: "ਪ੍ਰਤਿਅੰਤਰ", mahadasha: "ਮਹਾਦਸ਼ਾ",
  "Outside listed range": "ਸੂਚੀ ਦੀ ਮਿਆਦ ਤੋਂ ਬਾਹਰ", "Chara karakas": "ਚਰ ਕਾਰਕ", "7-planet scheme": "7 ਗ੍ਰਹਿ ਪੱਧਤੀ",
  Atmakaraka: "ਆਤਮਕਾਰਕ", Amatyakaraka: "ਅਮਾਤਯਕਾਰਕ", Bhratrikaraka: "ਭ੍ਰਾਤਰੀਕਾਰਕ", Matrikaraka: "ਮਾਤਰੀਕਾਰਕ", Putrakaraka: "ਪੁੱਤਰਕਾਰਕ",
  Gnatikaraka: "ਗਿਆਤੀਕਾਰਕ", Darakaraka: "ਦਾਰਾਕਾਰਕ", Karaka: "ਕਾਰਕ",
  Day: "ਦਿਨ", Sunrise: "ਸੂਰਜ ਚੜ੍ਹਨਾ", Sunset: "ਸੂਰਜ ਡੁੱਬਣਾ", "Sunrise / Sunset": "ਸੂਰਜ ਚੜ੍ਹਨਾ / ਡੁੱਬਣਾ", "Vara lord": "ਵਾਰ ਸੁਆਮੀ",
  "Moon phase": "ਚੰਦਰ ਕਲਾ", "Moon from Sun": "ਸੂਰਜ ਤੋਂ ਚੰਦਰ", "from Sun": "ਸੂਰਜ ਤੋਂ", benefic: "ਸ਼ੁਭ", malefic: "ਪਾਪ", neutral: "ਸਮ",
  "R after a planet = retrograde. Degrees within sign.": "ਗ੍ਰਹਿ ਤੋਂ ਬਾਅਦ R = ਵੱਕਰੀ। ਅੰਸ਼ ਰਾਸ਼ੀ ਦੇ ਅੰਦਰ।",
  "Vara counted from sunrise.": "ਵਾਰ ਦੀ ਗਿਣਤੀ ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ।",
  Grahas: "ਗ੍ਰਹਿ", "Sidereal positions at birth": "ਜਨਮ ਸਮੇਂ ਨਿਰਯਨ ਸਥਿਤੀ", Graha: "ਗ੍ਰਹਿ", Sign: "ਰਾਸ਼ੀ", Degree: "ਅੰਸ਼",
  "N. lord": "ਨ. ਸੁਆਮੀ", House: "ਭਾਵ", Dignity: "ਅਵਸਥਾ", Nature: "ਸੁਭਾਅ", Functional: "ਕਾਰਜੀ", Flags: "ਚਿੰਨ੍ਹ",
  Exalted: "ਉੱਚ", Debilitated: "ਨੀਚ", Moolatrikona: "ਮੂਲਤ੍ਰਿਕੋਣ", "Own sign": "ਆਪਣੀ ਰਾਸ਼ੀ", Friend: "ਮਿੱਤਰ", Enemy: "ਸ਼ੱਤਰੂ", Neutral: "ਸਮ",
  Yogakaraka: "ਯੋਗਕਾਰਕ", "Functional benefic": "ਕਾਰਜੀ ਸ਼ੁਭ", "Functional malefic": "ਕਾਰਜੀ ਪਾਪ", "Acts as malefic": "ਪਾਪ ਵਾਂਗ",
  "Yogakaraka (kendra + trikona lord)": "ਯੋਗਕਾਰਕ (ਕੇਂਦਰ + ਤ੍ਰਿਕੋਣ ਸੁਆਮੀ)", "Functional benefic (lord of the Lagna or a trikona)": "ਕਾਰਜੀ ਸ਼ੁਭ (ਲਗਨ/ਤ੍ਰਿਕੋਣ ਸੁਆਮੀ)",
  "Functional malefic (dusthana lord)": "ਕਾਰਜੀ ਪਾਪ (ਦੁਸਥਾਨ ਸੁਆਮੀ)", "Functional malefic (3rd/11th lord)": "ਕਾਰਜੀ ਪਾਪ (3/11 ਭਾਵ ਸੁਆਮੀ)",
  "Neutral (kendra lord)": "ਸਮ (ਕੇਂਦਰ ਸੁਆਮੀ)", "Neutral (kendra lord, kendradhipati dosha)": "ਸਮ (ਕੇਂਦਰ ਸੁਆਮੀ, ਕੇਂਦਰਾਧਿਪਤੀ ਦੋਸ਼)",
  "Neutral (maraka/2nd lord)": "ਸਮ (ਮਾਰਕ/2 ਭਾਵ ਸੁਆਮੀ)",
  Bhavas: "ਭਾਵ", "Whole-sign houses, sign-based graha drishti": "ਰਾਸ਼ੀ ਭਾਵ, ਰਾਸ਼ੀ ਅਧਾਰਿਤ ਗ੍ਰਹਿ ਦ੍ਰਿਸ਼ਟੀ", "Lord (in house)": "ਸੁਆਮੀ (ਭਾਵ ਵਿੱਚ)",
  Occupants: "ਸਥਿਤ ਗ੍ਰਹਿ", "Benefic aspects": "ਸ਼ੁਭ ਦ੍ਰਿਸ਼ਟੀ", "Malefic aspects": "ਪਾਪ ਦ੍ਰਿਸ਼ਟੀ",
  Drishti: "ਦ੍ਰਿਸ਼ਟੀ", "What each graha aspects": "ਹਰ ਗ੍ਰਹਿ ਦੀ ਦ੍ਰਿਸ਼ਟੀ", From: "ਤੋਂ", To: "ਤੱਕ", Aspects: "ਦ੍ਰਿਸ਼ਟੀ",
  "Vimshottari dasha": "ਵਿੰਸ਼ੋਤਰੀ ਦਸ਼ਾ", running: "ਚੱਲ ਰਹੀ", Antardashas: "ਅੰਤਰਦਸ਼ਾਵਾਂ", Period: "ਮਿਆਦ",
  "Divisional charts": "ਵਰਗ ਕੁੰਡਲੀਆਂ", "Shodashavarga and beyond, Parashara rules": "ਸ਼ੋਡਸ਼ਵਰਗ ਅਤੇ ਹੋਰ, ਪਾਰਾਸ਼ਰ ਨਿਯਮ",
  "Sign placements across vargas": "ਵਰਗਾਂ ਵਿੱਚ ਰਾਸ਼ੀ ਸਥਿਤੀ", "Green = exalted / own sign, red = debilitated": "ਹਰਾ = ਉੱਚ / ਆਪਣੀ ਰਾਸ਼ੀ, ਲਾਲ = ਨੀਚ",
  "Who aspects whom": "ਕੌਣ ਕਿਸ ਨੂੰ ਵੇਖਦਾ ਹੈ", "Number = aspect counted from the aspecting graha": "ਸੰਖਿਆ = ਦ੍ਰਿਸ਼ਟੀ ਪਾਉਣ ਵਾਲੇ ਗ੍ਰਹਿ ਤੋਂ ਗਿਣਤੀ",
  Aspecting: "ਦ੍ਰਿਸ਼ਟਾ", conj: "ਯੁਤੀ", "Natural and functional nature": "ਕੁਦਰਤੀ ਅਤੇ ਕਾਰਜੀ ਸੁਭਾਅ", Natural: "ਕੁਦਰਤੀ", Rules: "ਸੁਆਮਿਤਵ",
  "In house": "ਭਾਵ ਵਿੱਚ",
  "Natural benefics: Jupiter, Venus, waxing Moon (84°-276° from the Sun) and unafflicted Mercury.": "ਕੁਦਰਤੀ ਸ਼ੁਭ: ਗੁਰੂ, ਸ਼ੁੱਕਰ, ਵਧਦਾ ਚੰਦਰ (ਸੂਰਜ ਤੋਂ 84°-276°) ਅਤੇ ਬੇਦਾਗ਼ ਬੁੱਧ।",
  "Calculated with the Swiss Ephemeris (Moshier). Independent software, not affiliated with Jagannatha Hora.": "ਸਵਿਸ ਐਫ਼ੇਮੇਰਿਸ (ਮੋਸ਼ੀਅਰ) ਨਾਲ ਗਣਨਾ। ਸੁਤੰਤਰ ਸਾਫ਼ਟਵੇਅਰ।",
  Yogas: "ਯੋਗ", "Combinations found in the chart": "ਕੁੰਡਲੀ ਵਿੱਚ ਮਿਲੇ ਯੋਗ", Kind: "ਕਿਸਮ", "Raja and Dhana": "ਰਾਜ ਅਤੇ ਧਨ", "Moon and Sun": "ਚੰਦਰ ਅਤੇ ਸੂਰਜ",
  Mahapurusha: "ਮਹਾਂਪੁਰਖ", Strength: "ਬਲ", Doshas: "ਦੋਸ਼", Ashtakavarga: "ਅਸ਼ਟਕਵਰਗ", Sarvashtakavarga: "ਸਰਵਾਸ਼ਟਕਵਰਗ",
  Bhinnashtakavarga: "ਭਿੰਨਾਸ਼ਟਕਵਰਗ", Total: "ਕੁੱਲ", "Bindus per sign, out of 337": "ਹਰ ਰਾਸ਼ੀ ਦੇ ਬਿੰਦੂ, ਕੁੱਲ 337",
  "No classical combinations found.": "ਕੋਈ ਸ਼ਾਸਤਰੀ ਯੋਗ ਨਹੀਂ ਮਿਲਿਆ।",
  "Yogas are read from rules; weigh them with dasha and the strength of the planets involved.": "ਯੋਗ ਨਿਯਮਾਂ ਤੋਂ ਪੜ੍ਹੇ ਗਏ ਹਨ; ਇਨ੍ਹਾਂ ਨੂੰ ਦਸ਼ਾ ਅਤੇ ਸਬੰਧਤ ਗ੍ਰਹਿਆਂ ਦੇ ਬਲ ਨਾਲ ਵੇਖੋ।",
  Lahiri: "ਲਾਹਿੜੀ", ayanamsa: "ਅਯਨਾਂਸ਼", "Mean node": "ਮੱਧਮ ਰਾਹੂ", "True node": "ਸਪਸ਼ਟ ਰਾਹੂ", "Whole-sign houses": "ਰਾਸ਼ੀ ਭਾਵ ਪੱਧਤੀ",
  "Vimshottari year": "ਵਿੰਸ਼ੋਤਰੀ ਸਾਲ", days: "ਦਿਨ", Krishnamurti: "ਕ੍ਰਿਸ਼ਨਾਮੂਰਤੀ", "True Chitra": "ਸਪਸ਼ਟ ਚਿਤਰਾ", "B.V. Raman": "ਬੀ.ਵੀ. ਰਮਨ",
  Retrograde: "ਵੱਕਰੀ", Combust: "ਅਸਤ", Vargottama: "ਵਰਗੋਤਮ",
  Gajakesari: "ਗਜਕੇਸਰੀ", "Budha-Aditya": "ਬੁੱਧਾਦਿੱਤ", Amala: "ਅਮਲਾ", Sunapha: "ਸੁਨਫਾ", Anapha: "ਅਨਫਾ", Durudhara: "ਦੁਰੁਧਰਾ", Kemadruma: "ਕੇਮਦ੍ਰੁਮ",
  Vasi: "ਵਾਸੀ", Vesi: "ਵੇਸੀ", Ubhayachari: "ਉਭਯਚਰੀ", Adhi: "ਅਧੀ", Raja: "ਰਾਜ", Dhana: "ਧਨ", "Chandra-Mangala": "ਚੰਦਰ-ਮੰਗਲ", Guru: "ਗੁਰੂ",
  Chandala: "ਚੰਡਾਲ", Manglik: "ਮਾਂਗਲਿਕ", Kuja: "ਕੁਜ", dosha: "ਦੋਸ਼", Kaal: "ਕਾਲ", Sarp: "ਸਰਪ", Partial: "ਅੰਸ਼ਕ", partial: "ਅੰਸ਼ਕ", Grahan: "ਗ੍ਰਹਿਣ",
  Neecha: "ਨੀਚ", Bhanga: "ਭੰਗ", Ruchaka: "ਰੁਚਕ", Bhadra: "ਭਦਰ", Hamsa: "ਹੰਸ", Malavya: "ਮਾਲਵਯ", Sasa: "ਸ਼ਸ਼", Harsha: "ਹਰਸ਼", Sarala: "ਸਰਲ",
  Vimala: "ਵਿਮਲ", Viparita: "ਵਿਪਰੀਤ", Parivartana: "ਪਰਿਵਰਤਨ", yoga: "ਯੋਗ", is: "ਹੈ", Bindus: "ਬਿੰਦੂ",
};

// two-letter forms used inside charts
export const ABBR = {
  hi: { Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के", As: "ल" },
  pa: { Sun: "ਸੂ", Moon: "ਚੰ", Mars: "ਮੰ", Mercury: "ਬੁ", Jupiter: "ਗੁ", Venus: "ਸ਼ੁ", Saturn: "ਸ਼", Rahu: "ਰਾ", Ketu: "ਕੇ", As: "ਲ" },
};
const SIGN_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const DICTS = { hi: HI, pa: PA };
export const SCRIPT = { hi: "deva", pa: "guru" };
export const signName = (s, lang) => (DICTS[lang] || {})[SIGN_EN[s]] || SIGN_EN[s];

const phraseCache = {};
function phrases(lang) {
  if (phraseCache[lang]) return phraseCache[lang];
  const d = DICTS[lang], keys = Object.keys(d).filter(k => /[\s/&().,-]/.test(k)).sort((a, b) => b.length - a.length);
  return phraseCache[lang] = keys;
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Translate one label: the whole string if it is listed, otherwise known phrases and then single words.
export function T(s, lang) {
  if (!lang || lang === "en" || s == null) return s;
  s = String(s); const d = DICTS[lang]; if (!d) return s;
  if (d[s] !== undefined) return d[s];
  let out = s;
  for (const k of phrases(lang)) if (out.includes(k)) out = out.replace(new RegExp(`(^|[^A-Za-z])${esc(k)}(?![A-Za-z])`, "g"), (m, a) => a + d[k]);
  out = out.replace(/[A-Za-z][A-Za-z.]*[A-Za-z]|[A-Za-z]/g, w => d[w] ?? w);
  return out;
}
// "3y 2m 5d" style durations
export function dur(s, lang) {
  if (!lang || lang === "en") return s;
  const u = lang === "hi" ? ["वर्ष", "माह", "दिन"] : ["ਸਾਲ", "ਮਹੀਨੇ", "ਦਿਨ"];
  return String(s).replace(/(\d+)y/, `$1 ${u[0]}`).replace(/(\d+)m/, `$1 ${u[1]}`).replace(/(\d+)d/, `$1 ${u[2]}`);
}
