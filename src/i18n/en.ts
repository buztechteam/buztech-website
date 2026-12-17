import type { Dict } from './types';

/** English mirror of ge.ts. Product names are identical in both languages. */
export const en: Dict = {
  meta: {
    title: 'BUZ Tech - Microsoft 365 licences at the best prices in Georgia',
    description:
      'Microsoft 365 licences at the best prices in Georgia, from an official Microsoft CSP partner. Laptops, servers, networking and Huawei IdeaHub on request.',
  },
  a11y: {
    skip: 'Skip to main content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    close: 'Close',
    mainNav: 'Main navigation',
    home: 'BUZ Tech - home',
    breadcrumb: 'Breadcrumb',
    quickContact: 'Quick contact',
  },
  notFound: {
    title: 'Page not found',
    lead: 'The address may be mistyped, or the page has moved. Pick a section below.',
  },
  nav: {
    help: 'Help',
    news: 'News',
    home: 'Home',
    products: 'Products',
    services: 'Services',
    about: 'About us',
    contact: 'Contact',
  },
  cta: 'Get a quote',
  hero: {
    title: 'Microsoft 365 licences at the best prices in Georgia',
    lead: 'Licences, setup and support from an official Microsoft CSP partner in Tbilisi.',
    points: ['Official Microsoft CSP partner', 'VAT invoice in GEL', 'Support after the sale'],
    secondary: 'Free licence audit',
    stack: { top: 'Apps', mid: 'Access and MFA', base: 'Cloud' },
  },
  pages: {
    'microsoft-365': {
      label: 'Microsoft 365',
      summary: 'Business and Enterprise plans, Copilot, Windows and Office.',
    },
    'it-equipment': {
      label: 'IT equipment',
      summary: 'Laptops, servers, networking and more, sourced on request.',
    },
    ideahub: {
      label: 'Huawei IdeaHub',
      summary: 'Interactive boards for meeting rooms and learning spaces.',
    },
  },
  products: {
    m365: 'Microsoft 365 - not sure which plan',
    'business-basic': 'Microsoft 365 Business Basic',
    'business-standard': 'Microsoft 365 Business Standard',
    'business-premium': 'Microsoft 365 Business Premium',
    e3: 'Microsoft 365 E3',
    e5: 'Microsoft 365 E5',
    copilot: 'Microsoft 365 Copilot',
    'windows-office': 'Windows and Office licences',
    azure: 'Azure',
    entra: 'Entra ID',
    dynamics: 'Dynamics 365',
    audit: 'Free licence audit',
    laptops: 'Laptops and PCs',
    servers: 'Servers and storage',
    networking: 'Networking',
    printers: 'Printers and other equipment',
    ideahub: 'Huawei IdeaHub',
    setup: 'Setup and migration',
    support: 'Ongoing support',
    documents: 'Company documents for a tender',
  },
  productLinks: { heading: 'Products' },
  beat: {
    title: 'The best Microsoft 365 prices in Georgia',
    text: 'As an official Microsoft CSP partner, we offer Microsoft 365 licences at the best price. Tell us what you need and we’ll get back to you.',
  },
  included: {
    heading: 'What every order includes',
    items: [
      { icon: 'invoice', title: 'VAT invoice in GEL', text: 'Issued by LLC BUZ Tech Georgia, ready for your accounts.' },
      { icon: 'documents', title: 'Documents for tenders', text: 'Company documents, plus the ISO certificates of our Baku company.', action: 'Request documents' },
      { icon: 'renewals', title: 'Renewal reminders', text: 'We remind you to renew your licences on time, so your services are never interrupted.' },
      { icon: 'support', title: 'Support after the sale', text: 'Questions, changes, new users - we stay in touch.' },
    ],
  },
  home: {
    m365: {
      heading: 'Microsoft 365 for every company size',
      lead: 'From small teams to large corporations. We help you choose the right plan and set it up.',
      compare: 'Compare plans',
      rows: [
        { name: 'Business Basic, Standard, Premium', text: 'For companies up to 300 users' },
        { name: 'E3 and E5', text: 'For over 300 users - E5 adds Microsoft’s most advanced security' },
        { name: 'Copilot', text: 'The AI assistant in Word, Excel, Outlook and Teams' },
        { name: 'Windows and Office', text: 'Licences for your computers' },
      ],
    },
    onRequest: {
      heading: 'Other IT solutions, on request',
      lead: 'Need laptops, a server or a meeting-room board too? Tell us what you need - we’ll source it.',
    },
    friends: {
      heading: 'Our partnership doesn’t end with the purchase',
      lead: 'Call or write to us directly whenever you need us.',
      people: {
        irakli: { name: 'Irakli Mtchedlishvili', role: 'General Director' },
        soso: { name: 'Soso Rtveliashvili', role: 'Business Development Manager' },
      },
    },
    proof: {
      heading: 'An international IT integrator',
      credentials: 'Partnership and experience',
      partner: 'Official Microsoft CSP partner',
      cspText:
        'Microsoft authorises us to sell and manage its cloud licences directly. Your licences sit in your own company account, invoiced in GEL, and we handle renewals and changes for you.',
      since: 'In Georgia since 2018',
      countries: 'Working in 5 countries',
    },
  },
  m365: {
    lead: 'Microsoft 365 licences for every company size, at the best price - from an official Microsoft CSP partner.',
    business: {
      heading: 'Business plans, up to 300 users',
      lead: 'Three plans for small and mid-size companies. Not sure which one fits? Contact us and we’ll recommend one.',
      plans: {
        'business-basic': {
          who: 'For teams that work in the browser: email, chat and files.',
          includes: [
            'Business email in Outlook, and Teams',
            '1 TB of OneDrive storage per person',
            'Word, Excel and PowerPoint in the browser and on phones',
            'Sign-in protected by MFA',
          ],
        },
        'business-standard': {
          who: 'For teams that need the full Office apps on their computers.',
          includes: [
            'Desktop Word, Excel, PowerPoint and Outlook',
            'On up to 5 PCs or Macs per person, plus tablets and phones',
          ],
        },
        'business-premium': {
          who: 'For companies that hold sensitive data or manage many devices.',
          includes: [
            'Device management with Intune',
            'Advanced protection against phishing and malware',
            'Conditional access: rules for who signs in, and from where',
          ],
        },
      },
      plus: 'Everything in {plan}, plus:',
    },
    extras: {
      heading: 'Larger companies and add-ons',
      lead: 'For organisations over 300 users, for AI in everyday work, and for computers that need only Windows or Office.',
      items: {
        e3: 'For larger organisations: the full Office apps, device management and compliance tools, with no limit on users.',
        e5: 'Everything in E3, plus Microsoft’s most advanced security, compliance and analytics.',
        copilot:
          'An add-on to your Microsoft 365 plan: the AI assistant in Word, Excel, PowerPoint, Outlook and Teams, working with your company’s data.',
        'windows-office':
          'Windows and Office licences, including one-time purchase versions for computers that don’t need a subscription.',
      },
    },
    terms: {
      heading: 'In plain words',
      items: [
        {
          term: 'MFA',
          text: 'Multi-factor authentication: a second check, such as a code on the phone, when someone signs in. A stolen password alone is no longer enough.',
        },
        {
          term: 'SSO',
          text: 'Single sign-on: one company account for email, files and other work apps, instead of a separate password for each.',
        },
        {
          term: 'Intune',
          text: 'One place to set up and protect company laptops and phones: settings, updates, and wiping a lost device.',
        },
        {
          term: 'CSP partner',
          text: 'An official Microsoft partner that sells and manages its cloud licences directly. Your licences sit in your own company account, invoiced in GEL, and we handle the renewals.',
        },
      ],
    },
    cloud: {
      heading: 'Azure, Entra ID and Dynamics 365',
      lead: 'Cloud, sign-in and business applications.',
      items: {
        azure: {
          text: 'Microsoft’s cloud: servers, storage, backup and AI services.',
          specs: ['Cloud servers and storage', 'Backup and recovery', 'AI services'],
        },
        entra: {
          text: 'Sign-in and access for your whole team, in one place.',
          specs: ['Single sign-on (SSO)', 'Multi-factor authentication (MFA)', 'Conditional access'],
        },
        dynamics: {
          text: 'Microsoft’s business applications: customers, sales and finance in one system.',
          specs: ['Sales and Customer Service', 'Finance and Business Central', 'Licences, with setup on request'],
        },
      },
    },
  },
  equipment: {
    lead: 'Need hardware too? Send us the specification and we’ll source it on the best terms, VAT included.',
    heading: 'What we offer',
    items: {
      laptops: 'Business laptops, desktops and monitors, for one employee or a whole office.',
      servers: 'Servers, storage and backup, sized to your company.',
      networking: 'Switches, Wi-Fi access points, routers and firewalls.',
      printers: 'Printers, peripherals, accessories - and anything else your office needs.',
    },
    howHeading: 'How ordering works',
    how: [
      {
        title: 'Tell us what you need',
        text: 'A model, a spec, or just the job it has to do. Call, write on WhatsApp or send the form.',
      },
      { title: 'We pick the best offer', text: 'We request prices from our suppliers and come back with an offer.' },
      {
        title: 'Delivered with a VAT invoice',
        text: 'Delivered to your office, with a VAT invoice in GEL and the manufacturer’s warranty.',
      },
    ],
  },
  ideahub: {
    tagline: 'One screen instead of a projector and a whiteboard.',
    specs: ['Interactive whiteboard', 'Video conferencing', 'Wireless presentation', 'For meeting rooms and learning spaces'],
    ask: 'Not sure which size fits your room? Contact us and we’ll help.',
    photoAlt: 'Huawei IdeaHub S2 on the wall of an office',
    installed: {
      heading: 'Installed in your office',
      lead: 'We deliver the board, install it on site and show your team how to use it.',
      photos: {
        setup: { caption: 'Installing an IdeaHub S2 in a client’s office', alt: 'A man setting up a Huawei IdeaHub S2 on a mobile stand in an office' },
        training: { caption: 'Team training', alt: 'Two men in front of a Huawei IdeaHub S2 as it starts up' },
      },
    },
  },
  services: {
    heading: 'Services',
    lead: 'A free licence audit before you buy. After it: setup, renewal reminders and ongoing support.',
    audit: {
      title: 'Free licence audit',
      text: 'We review the Microsoft licences you already have and show you what to keep, change or cancel. Free, with no obligation.',
      points: [
        'Unused licences',
        'Plans that don’t match how people work',
        'Duplicate subscriptions',
        'Renewal dates, in one list',
      ],
      cta: 'Request a free audit',
    },
    items: [
      {
        id: 'setup',
        title: 'Setup and migration',
        text: 'Microsoft 365, Azure and Entra ID set up for you, with email and files moved over from your old system.',
      },
      {
        id: 'support',
        title: 'Ongoing support',
        text: 'Questions, new users, changes, problems - support of every kind after the sale.',
      },
      {
        id: 'supply',
        title: 'Equipment supply',
        text: 'Laptops, servers, networking and Huawei IdeaHub, sourced for you and delivered with a VAT invoice.',
      },
    ],
    inPerson: {
      heading: 'On-site service',
      lead: 'We meet clients in person, set things up on site and train their teams.',
      photos: {
        meeting: { caption: 'Meeting a client', alt: 'Three people at a table with a laptop' },
        setup: { caption: 'Installing a Huawei IdeaHub S2', alt: 'A man setting up a Huawei IdeaHub S2 on a mobile stand in an office' },
        'team-training': { caption: 'Team training', alt: 'A man presenting to a client’s team in a meeting room' },
      },
    },
    stepsHeading: 'How we work',
    steps: [
      { title: 'Request', text: 'Call, write on WhatsApp or send the form.' },
      { title: 'Offer', text: 'We come back with a price and the plan or equipment that fits.' },
      { title: 'Delivery and setup', text: 'Licences activated and equipment delivered, with a VAT invoice in GEL.' },
      { title: 'Support', text: 'We stay in touch: renewal reminders and help whenever you need it.' },
    ],
  },
  clients: {
    heading: 'Who our clients are',
    lead: 'BUZ Tech is an international IT integrator headquartered in the Czech Republic. We work in Georgia, Azerbaijan, Turkey, Uzbekistan and Kazakhstan, with both the private and the public sector.',
    more: 'Our clients include public bodies running on Microsoft solutions, and leading state and private companies in Georgia, Azerbaijan, Turkey, Uzbekistan and Kazakhstan.',
    sectorsHeading: 'Sectors we work with',
    sectors: ['Energy', 'Insurance', 'Healthcare', 'Public sector', 'Hospitality', 'Mining', 'Aviation', 'Agriculture and dairy'],
  },
  events: {
    heading: 'Events and meetings',
    lead: 'We attend industry conferences and partner events, in Georgia and abroad.',
    previous: 'Previous photo',
    next: 'Next photo',
    items: {
      antalya: {
        title: 'Cloud technology conference',
        place: 'Antalya, September 2026',
        alt: 'Attendees at a conference session in Antalya',
      },
      conference: {
        title: 'Technology conference',
        place: 'Tbilisi, July 2026',
        alt: 'A full hall listening to a speaker on stage',
      },
      club: {
        title: 'IT business club meetup',
        place: 'Tbilisi, 2026',
        alt: 'The BUZ Tech team talking with other guests at the meetup',
      },
      'ekit-guests': {
        title: 'Huawei eKit event',
        place: 'With our guests',
        alt: 'Four men in suits with event badges in a conference room',
      },
    },
  },
  contact: {
    heading: 'Contact us',
    lead: 'Tell us your company and what you need - we’ll get back to you.',
    bandHeading: 'Need advice?',
    detailsTitle: 'Contact details',
    entity: 'Legal entity',
    location: 'Location',
    address: 'Zakaria Paliashvili St. 83, 0179 Tbilisi, Georgia',
    otherOffice: { title: 'Baku office, Azerbaijan', address: 'Ziya Bunyadov Ave. 1965, Chinar Park Business Center, Building 2, Baku' },
    phone: 'Phone',
    whatsapp: 'Message us on WhatsApp',
    email: 'Email',
    call: 'Call',
    fields: {
      company: 'Company name',
      email: 'Email',
      phone: 'Phone',
      product: 'What you need',
      quantity: 'How many',
      message: 'Message',
    },
    placeholders: {
      company: 'e.g. Your Company LLC',
      email: 'name@company.ge',
      quantity: 'e.g. 25 users',
      message: 'For example: 40 Business Premium + 10 Copilot, or what you want to change',
      documents: 'Which documents does the tender need?',
    },
    optional: 'optional',
    selectPlaceholder: 'Choose',
    groups: { microsoft: 'Microsoft', equipment: 'IT equipment', company: 'BUZ Tech' },
    next: {
      heading: 'Next steps',
      steps: [
        'We review your request.',
        'We contact you by phone or email to agree the details.',
        'You receive an offer, then a VAT invoice in GEL once you confirm.',
      ],
      documentsSteps: [
        'We review your request.',
        'We contact you by phone or email to agree which documents you need.',
        'We prepare the documents and send them to you.',
      ],
    },
    other: 'Something else',
    required: 'Fill in this field',
    invalidEmail: 'Enter a valid email, e.g. name@company.ge',
    status: {
      sending: 'Sending…',
      mailto: 'Your email app has opened. Press “Send” there to finish the request.',
      error: 'The request was not sent. Try again or write to {email}.',
    },
    mailSubject: { price: 'Quote request', audit: 'Request for a free audit', documents: 'Request for documents' },
    documentsCta: 'Request documents',
    priceCta: 'Request a quote',
    thanks: {
      heading: 'Thank you - your request is in',
      text: 'We’ll call or email you to clarify the details.',
      urgent: 'In a hurry? Call us or write on WhatsApp.',
      again: 'Send another request',
    },
    privacyNote: 'We use your details only to reply to this request.',
    privacyLink: 'Privacy',
  },
  footer: {
    overview:
      'BUZ Tech is an official Microsoft CSP partner in Tbilisi. We supply Microsoft 365 licences at the best prices in Georgia, and source the rest of a company’s IT on request.',
    presence: { hqLabel: 'Head office', hq: 'Czech Republic', branchesLabel: 'Branches', branches: ['Georgia', 'Azerbaijan', 'Turkey', 'Uzbekistan', 'Kazakhstan'] },
    quickLinks: 'Quick links',
    contactTitle: 'Contact',
    complianceTitle: 'Standards and partnership',
    rights: 'All rights reserved.',
    social: 'Social media',
    taxId: 'Tax ID',
    founded: 'Founded: 20 September 2018',
    isoHolder: 'Certificate holder: BUZ Tech LLC, Baku',
    privacy: 'Privacy',
  },
  quiz: {
    label: 'Plan finder',
    title: 'Which Microsoft 365 plan do you need?',
    lead: 'Answer a few questions and we’ll suggest the plan that fits.',
    noScript: 'The questions need JavaScript. You can compare the plans, or write to us and we’ll recommend one.',
    teaser: 'Not sure which plan? Answer a few questions',
    counter: 'Question {n} of {total}',
    back: 'Back',
    restart: 'Start again',
    questions: {
      people: 'How many people will use Microsoft 365?',
      devices: 'Do you want to manage and protect company laptops and phones from one place?',
      sensitive: 'Do you work with sensitive data or follow strict rules?',
      apps: 'Do your people need Word, Excel and Outlook installed on their computers, or are the browser and phone enough?',
      ai: 'Are you interested in an AI assistant in Word, Excel, Outlook and Teams?',
    },
    hints: {
      devices: 'For example, lock or wipe a lost laptop, or set security rules.',
      sensitive: 'For example finance, health, the public sector, or tenders with security requirements.',
    },
    options: {
      people: { upTo300: '1 to 300', over300: 'More than 300' },
      devices: { yes: 'Yes', no: 'Not now' },
      sensitive: { yes: 'Yes', no: 'No' },
      apps: { installed: 'Installed on computers', browser: 'The browser and phone are enough' },
      ai: { yes: 'Yes', later: 'Maybe later' },
    },
    recommend: 'We suggest:',
    plusCopilot: '+ Copilot',
    reasons: {
      'people.upTo300': 'Business plans are for companies up to 300 users.',
      'people.over300': 'For over 300 users: E3 or E5, with no limit on users.',
      'devices.yes': 'Device management with Intune.',
      'sensitive.yes': 'For sensitive data: stronger protection and conditional access.',
      'sensitive.no': 'Without strict requirements E3 is enough; E5 adds Microsoft’s most advanced security.',
      'apps.installed': 'Desktop Word, Excel, PowerPoint and Outlook.',
      'apps.browser': 'Word, Excel and PowerPoint in the browser and on phones.',
      'ai.yes': 'Copilot: the AI assistant in Word, Excel, Outlook and Teams, as an add-on to your plan.',
    },
    mix: 'Plans can also be mixed: for example Basic for people who work outside the office, Premium for everyone else.',
    audit: 'Not sure? Free licence audit',
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'This page explains what data the quote request form collects and how we use it.',
    sections: [
      {
        heading: 'What we collect',
        body: 'In the form you give your company name, email, a phone number if you wish, what you need, how many and a message. The website asks for no other personal data.',
      },
      {
        heading: 'What we use it for',
        body: 'We use the data only to process your request and to contact you about a price.',
      },
      {
        heading: 'Who receives it',
        body: 'The request is delivered to the LLC BUZ Tech Georgia mailbox, info-ge@buz-cloud.com. A form-delivery service may carry it there; it passes the data only to that address.',
      },
      {
        heading: 'Cookies and language',
        body: 'The website uses no cookies and stores nothing in your browser. The language is part of the page address; when you open the home page, it may choose a language for you from your country and browser settings.',
      },
      {
        heading: 'Your rights',
        body: 'To find out what data we hold about you, or to ask for it to be deleted, write to info-ge@buz-cloud.com.',
      },
    ],
    analyticsOn: 'We count website visits with Cloudflare Web Analytics. It uses no cookies and collects no personal data.',
    analyticsOff: '',
    updated: 'Updated: November 2026',
  },
};
