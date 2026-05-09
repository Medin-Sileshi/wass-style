export type Language = 'en' | 'am';

export const dictionaries = {
  en: {
    nav: {
      home: 'Home',
      branches: 'Branches',
      about: 'About',
      contact: 'Contact',
      book: 'Book Now',
      portal: 'Portal'
    },
    home: {
      heroTitleLine1: 'THE NEW',
      heroTitleLine2: 'STANDARD',
      heroTitleLine3: 'OF GROOMING',
      heroSubtitle: 'Experience the finest craftsmanship in Addis Ababa. Precision, personality, and premium care across our elite multi-branch network.',
      bookButton: 'Book Your Session',
      locationsButton: 'Our Locations',
      stats: {
        precisionTitle: 'Precision Cuts',
        precisionDesc: 'Every strand matters. Our masters ensure a flawless finish every time.',
        premiumTitle: 'Premium Care',
        premiumDesc: 'Beyond a haircut. A holistic ritual of relaxation and grooming luxury.',
        heritageTitle: 'Local Heritage',
        heritageDesc: 'Born in Addis Ababa, serving the city\'s finest across all branches.'
      },
      map: {
        title: 'OUR NETWORK',
        subtitle: 'The Network',
        nearestBranch: 'The closest branch to you is',
        locationRequired: 'Enable location services to find your closest branch.'
      },
      branches: {
        title: 'OUR LOCATIONS',
        subtitle: 'The Network',
        viewBranch: 'View Branch'
      }
    },
    branch: {
      menu: 'The Menu',
      servicesTitle: 'SERVICES & PRICING',
      minutes: 'Minutes',
      noServices: 'No services listed yet.',
      masters: 'The Masters',
      meetBarbers: 'MEET YOUR BARBERS',
      portfolio: 'Portfolio',
      bookBranch: 'Book at this Branch',
      bookWith: 'Book with',
      noBarbers: 'No barbers are currently listed for this branch.'
    },
    book: {
      subtitle: 'Reservation',
      title: 'BOOK YOUR EXPERIENCE',
      stepService: 'Service',
      stepBarber: 'Barber',
      stepTime: 'Schedule',
      stepConfirm: 'Confirm',
      selectBranch: 'Select Branch',
      chooseService: 'Choose Service',
      plsSelectBranch: 'Please select a branch first...',
      loadingServices: 'Loading services...',
      selectBarber: 'Select Your Barber',
      findingBarbers: 'Finding barbers at this location...',
      noPreference: 'No Preference',
      firstAvailable: 'First Available',
      chooseDateTime: 'Choose Date & Time',
      contactDetails: 'Contact Details',
      yourName: 'Your Name',
      phoneNumber: 'Phone Number',
      submit: 'Submit Booking',
      prev: 'Previous Step',
      next: 'Continue'
    }
  },
  am: {
    nav: {
      home: 'ዋና ገጽ',
      branches: 'ቅርንጫፎች',
      about: 'ስለ እኛ',
      contact: 'አድራሻ',
      book: 'ቦታ ይያዙ',
      portal: 'መግቢያ'
    },
    home: {
      heroTitleLine1: 'አዲሱ የውበት',
      heroTitleLine2: 'ደረጃ',
      heroTitleLine3: 'በአዲስ አበባ',
      heroSubtitle: 'በአዲስ አበባ ውስጥ ምርጡን የፀጉር አቆራረጥ እና እንክብካቤ ያግኙ። ትክክለኛነት እና ጥራት ባላቸው ቅርንጫፎቻችን።',
      bookButton: 'ቦታ ይያዙ',
      locationsButton: 'አካባቢዎቻችን',
      stats: {
        precisionTitle: 'ትክክለኛ አቆራረጥ',
        precisionDesc: 'እያንዳንዱ የፀጉር ክፍል አስፈላጊ ነው። ባለሙያዎቻችን ሁልጊዜም ፍጹም የሆነ ማጠናቀቅን ያረጋግጣሉ።',
        premiumTitle: 'ጥራት ያለው እንክብካቤ',
        premiumDesc: 'ከፀጉር መቆረጥ ባሻገር። ዘና የሚያደርግ እና የውበት የቅንጦት ሥነ ሥርዓት።',
        heritageTitle: 'የአካባቢ ቅርስ',
        heritageDesc: 'በአዲስ አበባ ተወልዶ በሁሉም ቅርንጫፎች ለከተማዋ ምርጥ አገልግሎት ይሰጣል።'
      },
      map: {
        title: 'አውታረ መረባችን',
        subtitle: 'አውታረመረብ',
        nearestBranch: 'ለእርስዎ በጣም ቅርብ የሆነው ቅርንጫፍ:',
        locationRequired: 'በጣም ቅርብ የሆነውን ቅርንጫፍዎን ለማግኘት የአካባቢ አገልግሎቶችን አንቃ።'
      },
      branches: {
        title: 'ቅርንጫፎቻችን',
        subtitle: 'አውታረመረብ',
        viewBranch: 'ቅርንጫፉን ይመልከቱ'
      }
    },
    branch: {
      menu: 'አገልግሎቶቻችን',
      servicesTitle: 'አገልግሎት እና ዋጋ',
      minutes: 'ደቂቃዎች',
      noServices: 'ምንም አገልግሎት አልተዘረዘረም',
      masters: 'ባለሙያዎቻችን',
      meetBarbers: 'ፀጉር አስተካካዮችዎን ያግኙ',
      portfolio: 'ፖርትፎሊዮ',
      bookBranch: 'በዚህ ቅርንጫፍ ቦታ ይያዙ',
      bookWith: 'ቦታ ይያዙ ከ',
      noBarbers: 'በዚህ ቅርንጫፍ ውስጥ ምንም ፀጉር አስተካካይ የለም'
    },
    book: {
      subtitle: 'ምዝገባ',
      title: 'ቦታዎን አሁን ይያዙ',
      stepService: 'አገልግሎት',
      stepBarber: 'ባለሙያ',
      stepTime: 'ጊዜ',
      stepConfirm: 'ማረጋገጫ',
      selectBranch: 'ቅርንጫፍ ይምረጡ',
      chooseService: 'አገልግሎት ይምረጡ',
      plsSelectBranch: 'እባክዎ መጀመሪያ ቅርንጫፍ ይምረጡ...',
      loadingServices: 'አገልግሎቶችን በማምጣት ላይ...',
      selectBarber: 'ባለሙያ ይምረጡ',
      findingBarbers: 'ባለሙያዎችን በማምጣት ላይ...',
      noPreference: 'ምርጫ የለኝም',
      firstAvailable: 'በመጀመሪያ ለሚገኝ',
      chooseDateTime: 'ቀን እና ሰዓት ይምረጡ',
      contactDetails: 'የአድራሻ ዝርዝር',
      yourName: 'ሙሉ ስም',
      phoneNumber: 'ስልክ ቁጥር',
      submit: 'ምዝገባውን አረጋግጥ',
      prev: 'ወደ ኋላ',
      next: 'ቀጥል'
    }
  }
};

export function getLangFromUrl(url: URL): Language {
  const langParam = url.searchParams.get('lang');
  if (langParam === 'en' || langParam === 'am') return langParam;
  return 'en'; // default
}

export function useTranslations(lang: Language) {
  return function t(key: string) {
    const keys = key.split('.');
    let result: any = dictionaries[lang];
    for (const k of keys) {
      if (result[k] === undefined) return key;
      result = result[k];
    }
    return result as string;
  };
}
