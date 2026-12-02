import type { HelpContent } from './types';

/** Help in English. Each article is published only after the owner approves its text (src/help/manifest.ts). Type-only imports, so Node can load it. */
export const help: HelpContent = {
  copy: {
    title: 'Help',
    lead: 'The questions we are asked most often.',
    groups: { m365: 'Microsoft 365', equipment: 'Equipment' },
    checked: 'Checked: {month} {year}',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    stuck: 'Still stuck? Call us, or write to us on WhatsApp or by email.',
    related: 'Other questions',
    reminder: {
      title: 'Want a reminder before the renewal?',
      dateLabel: 'Renewal date',
      google: 'Add to Google Calendar',
      download: 'Download for Outlook / iPhone',
      note: 'The reminder comes 30 days before the renewal. Your date is not stored anywhere.',
      past: 'This date has already passed. Choose your next renewal date.',
      eventTitle: 'Microsoft 365: licence renewal on {date}',
      eventDetails: 'Contact BUZ Tech before the renewal: {phone}, WhatsApp: {whatsapp}, {email}, {contact}',
    },
  },
  articles: {
    'licence-expiry': {
      title: 'What happens when a Microsoft 365 licence runs out?',
      summary: 'Nothing stops on the day: for 30 days everyone keeps working, then for 90 days only an admin can reach the data, and then it is deleted.',
      checked: '2026-11',
      body: [
        {
          p: "A Microsoft 365 subscription runs for a set term, usually a year, and renews on its renewal date. If it isn't renewed, Microsoft doesn't switch it off at once. It goes through three stages:",
        },
        {
          steps: [
            'The first 30 days (Expired): everything works as usual - mail, files and Office apps.',
            'The next 90 days (Disabled): employees can no longer open their mail, files or apps, and Office apps show "Unlicensed Product". Only an admin can still reach the data, for example to back it up.',
            "Then (Deleted): the mail and files are deleted for good. Buying the same plan again won't bring them back.",
          ],
        },
        { note: 'Until the data is deleted, it can still be saved: buy the same plan again and the mail and files are there as they were.' },
        {
          p: 'Where to find the renewal date: in the Microsoft 365 admin center, open Billing, then Your products, and select the subscription. The date is shown there. If you buy your licences from BUZ Tech, just ask us.',
        },
        {
          p: 'Want fewer licences, or to stop a plan? Tell us before the renewal date: after a renewal, Microsoft lets a subscription be reduced or cancelled for only 7 days.',
        },
        {
          link: {
            href: 'https://learn.microsoft.com/microsoft-365/commerce/subscriptions/what-if-my-subscription-expires',
            text: 'Microsoft: what happens when a subscription ends',
          },
        },
        { reminder: true },
      ],
      related: ['change-licence-count', 'employee-leaves', 'which-business-plan'],
    },
    'add-employee': {
      title: 'How do I add a new employee and give them a licence?',
      summary: 'Add them as a user in the Microsoft 365 admin center, give them a free licence, and hand over the temporary password.',
      checked: '2026-11',
      body: [
        {
          p: 'Each employee needs their own licence. If all of yours are in use, ask us to add one to your subscription first. Then, signed in as an admin:',
        },
        {
          steps: [
            'Open the Microsoft 365 admin center (admin.microsoft.com) and go to Users, then Active users, then Add a user. In the simplified view, the button is called Add user.',
            'Fill in the name and the username. The username becomes their email address, for example nino@yourcompany.ge.',
            'Leave "Automatically create a password" and "Require this user to change their password when they first sign in" turned on.',
            'Under Assign product licenses, tick their plan, for example Microsoft 365 Business Standard. Leave Roles as they are, unless they should be an admin too.',
            'Select Finish adding. On the last page, print or save the sign-in details and give them to the employee in person.',
          ],
        },
        {
          p: 'When they first sign in, on a computer or a phone, they choose their own password. If two-step sign-in is turned on, they also set up the Microsoft Authenticator app.',
        },
        {
          note: "Only an admin (a user or license administrator) can add users. If you don't have access to the admin center, contact us.",
        },
        {
          link: {
            href: 'https://learn.microsoft.com/microsoft-365/admin/add-users/add-users',
            text: 'Microsoft: add users and assign licenses',
          },
        },
      ],
      related: ['employee-leaves', 'change-licence-count', 'two-step-sign-in'],
    },
    'employee-leaves': {
      title: 'An employee left: what do we do with their licence, mail and files?',
      summary: 'Block their sign-in first, keep their mail and files for whoever takes over, then give the licence to someone else.',
      checked: '2026-11',
      body: [
        {
          p: "Don't delete the account straight away: first decide who needs their mail and files. In the Microsoft 365 admin center, go to Users, then Active users, select the person, and work in this order:",
        },
        {
          steps: [
            'Block sign-in, then choose Sign out of all sessions, so their laptop and phone are signed out too.',
            'Keep their mail: under Mail, choose Convert to shared mailbox. Colleagues can then open it, and mail sent to their address still arrives. A shared mailbox of up to 50 GB needs no licence.',
            'Hand over their files: under OneDrive, create a link to their files for their manager, who can move what is needed.',
            'Free the licence: under Licenses and apps, untick their plan. The licence can now go to a new employee.',
          ],
        },
        {
          note: 'Convert the mailbox before you remove the licence. Without a licence, an ordinary mailbox is deleted after 30 days.',
        },
        {
          p: 'If you converted the mailbox, keep the account: the shared mailbox needs it. Otherwise, delete the account only when nobody needs anything from it. A deleted account can be restored for 30 days.',
        },
        {
          p: 'A licence nobody uses is still paid for until the renewal date. If you need fewer, tell us before the renewal.',
        },
        {
          link: {
            href: 'https://learn.microsoft.com/microsoft-365/admin/add-users/remove-former-employee',
            text: 'Microsoft: remove a former employee',
          },
        },
      ],
      related: ['add-employee', 'change-licence-count', 'licence-expiry'],
    },
    'which-business-plan': {
      title: 'Business Basic, Standard or Premium: what is the difference?',
      summary: 'Basic works in the browser, Standard adds the Office apps on computers, Premium adds device management and stronger protection.',
      checked: '2026-11',
      body: [
        {
          p: 'All three Business plans are for companies of up to 300 users, and all include business email in Outlook, Teams and 1 TB of OneDrive storage per person. What else comes with them:',
        },
        {
          p: 'Business Basic: Word, Excel and PowerPoint in the browser and on phones. For teams that work in the browser.',
        },
        {
          p: 'Business Standard: everything in Basic, plus desktop Word, Excel, PowerPoint and Outlook on up to 5 PCs or Macs per person, and on tablets and phones. For teams that need the full Office apps on their computers.',
        },
        {
          p: 'Business Premium: everything in Standard, plus device management with Intune, advanced protection against phishing and malware, and conditional access: rules for who signs in, and from where. For companies that hold sensitive data or manage many devices.',
        },
        {
          note: 'Plans can also be mixed: for example Basic for people who work outside the office, Premium for everyone else. Over 300 users, the Enterprise plans (E3 and E5) take over.',
        },
        { p: "Not sure which one fits? Answer a few questions and we'll suggest a plan." },
        { link: { href: '/en/which-plan/', text: 'Plan finder' } },
        { link: { href: '/en/microsoft-365/', text: 'Compare plans' } },
      ],
      related: ['copilot', 'change-licence-count', 'licence-expiry'],
    },
    'change-licence-count': {
      title: 'How do we add or remove licences?',
      summary: 'Tell us how many you need. Licences can be added at any time, but removed only within 7 days of being added, or at the renewal.',
      checked: '2026-12',
      body: [
        {
          p: 'If you buy your licences from BUZ Tech, we change the number for you: for subscriptions bought through a partner, Microsoft asks customers to contact the partner.',
        },
        {
          p: 'Adding licences is possible at any time. Tell us the plan and how many you need. The new licences join your current subscription, renew on the same date, and appear in the admin center, ready to give to an employee.',
        },
        {
          p: 'Licences can be removed only within 7 days of a purchase, of adding licences, or of a renewal. After that, the number can go down only at the next renewal, so contact us before the renewal date.',
        },
        {
          note: 'A licence nobody uses is still paid for until the renewal date. Before the number goes down, unassign the licence from the employee: in the admin center, open the user and untick their plan under Licenses and apps.',
        },
        {
          p: 'To see how many licences you have and how many are assigned, go to Billing, then Licenses in the Microsoft 365 admin center.',
        },
        {
          link: {
            href: 'https://learn.microsoft.com/microsoft-365/admin/manage/assign-licenses-to-users',
            text: 'Microsoft: assign licenses to users',
          },
        },
      ],
      related: ['add-employee', 'employee-leaves', 'licence-expiry'],
    },
    'copilot': {
      title: 'What is Copilot and who needs it?',
      summary: "Copilot is Microsoft's AI assistant. A basic version comes with Microsoft 365; the paid add-on also works with your company's mail, files, meetings and chats.",
      checked: '2026-12',
      body: [
        { p: "Copilot is Microsoft's AI assistant. It comes in two levels:" },
        {
          p: 'Included with Microsoft 365: Copilot Chat answers questions from the web, and works with what you paste, upload or have open in Outlook and Teams. Basic Copilot features also appear in Word, Excel, PowerPoint and OneNote, within usage limits.',
        },
        {
          p: "Microsoft 365 Copilot, a paid add-on: it also uses your company's own information (mail, files, meetings, calendars and chats) and works fully in Word, Excel, PowerPoint, Outlook and Teams. For example, it can sum up a long email thread, catch you up on a meeting you missed, or draft a document from your notes.",
        },
        {
          p: "Who needs it: people who spend much of the day in email, documents and meetings, such as managers, sales and office staff. It can be bought for some people only, since it is added to each person's Business or Enterprise plan. For companies of up to 300 users, Microsoft also sells it as Copilot Business, with the same features.",
        },
        {
          note: "Copilot only shows each person what they already have permission to open, and Microsoft doesn't use your prompts, answers or company data to train its AI models. Before you start, check who has access to shared folders and sites.",
        },
        { p: 'Not sure yet? Start with a few licences for the people who will use it most, and add more later.' },
        {
          link: {
            href: 'https://learn.microsoft.com/copilot/microsoft-365/microsoft-365-copilot-overview',
            text: 'Microsoft: Copilot overview',
          },
        },
        { link: { href: '/en/microsoft-365/', text: 'Plans and add-ons' } },
      ],
      related: ['which-business-plan', 'change-licence-count', 'add-employee'],
    },
    'two-step-sign-in': {
      title: 'How do we turn on two-step sign-in?',
      summary: 'Turn on security defaults in the Microsoft Entra admin center: everyone then confirms their sign-in with the Microsoft Authenticator app.',
      checked: '2026-12',
      body: [
        {
          p: 'Two-step sign-in (multifactor authentication, MFA) asks for a second check after the password, usually a number confirmed in the Microsoft Authenticator app on the phone. A stolen password alone is then no longer enough.',
        },
        {
          p: "The simplest way is Microsoft's security defaults. Organisations created since October 2019 usually have them on already. To check, or to turn them on, sign in as an admin:",
        },
        {
          steps: [
            'Open the Microsoft Entra admin center (entra.microsoft.com), go to Entra ID, then Overview, and open Properties.',
            'Select Manage security defaults, set Security defaults to Enabled, and select Save.',
          ],
        },
        {
          p: 'Each employee then sets up the Microsoft Authenticator app the next time they sign in. After that, Microsoft asks for the second step only when needed, for example on a new device or from an unusual place, and from admins every time.',
        },
        {
          note: 'Security defaults block old apps and devices that sign in with a password only: old mail apps (IMAP, POP3), and scanners or printers that send email (SMTP). Before you turn them on, move people to Outlook and check your scanners.',
        },
        {
          p: 'On Business Premium you can use Conditional Access instead: rules for who must take the second step, and from where. Security defaults must be turned off first.',
        },
        {
          p: 'Admins need two-step sign-in in any case: Microsoft requires it to open its admin centers, including the Microsoft 365 admin center.',
        },
        {
          link: {
            href: 'https://learn.microsoft.com/entra/fundamentals/security-defaults',
            text: 'Microsoft: security defaults',
          },
        },
      ],
      related: ['add-employee', 'work-mail-on-phone', 'new-laptop-work-account'],
    },
    'ideahub-connect': {
      title: 'Huawei IdeaHub: connecting a laptop and joining Teams meetings',
      summary: '',
      checked: '2026-11',
      body: [],
      related: [],
    },
    'new-laptop-work-account': {
      title: 'Starting a new Windows laptop with a work account',
      summary: '',
      checked: '2026-11',
      body: [],
      related: [],
    },
    'work-mail-on-phone': {
      title: 'Setting up work mail on a phone with Outlook',
      summary: '',
      checked: '2026-11',
      body: [],
      related: [],
    },
  },
};
