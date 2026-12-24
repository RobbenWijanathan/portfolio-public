'use strict';

// All names, organizations, projects, and credentials below are fictional.
// Folder and project order follows these arrays. Keep IDs unique for deep links.
window.PORTFOLIO = {
  name: 'alex',
  desktopTitle: "alex's work",
  location: 'Juniper Bay',
  timezone: 'Etc/UTC',
  timezoneLabel: 'UTC',

  about: [
    'Hi, I’m Alex Vale, a fictional frontend developer based in Juniper Bay.',
    '',
    'I make small tools for exploring data, maps, and the occasional odd idea. I like interfaces that invite you to move things around and see what happens.',
    '',
    'Open a folder to browse sample projects, or try the terminal and type help. You can change the wallpaper and colors from Appearance.',
    '',
    'Everything on this desktop is sample content for the template.'
  ].join('\n'),

  contacts: [
    { id: 'email', label: 'Email', url: 'mailto:alex@example.com' },
    { id: 'profile', label: 'Sample profile', url: 'https://example.com/profile' },
    { id: 'dev', label: 'Sample code profile', url: 'https://example.com/code' }
  ],
  otherLinks: [
    { title: 'Sample notebook', link: 'https://example.com/notes' },
    { title: 'Sample design profile', link: 'https://example.com/design' }
  ],

  resume: {
    name: 'Alex Vale',
    filename: 'Resume.pdf',
    file: './Resume.pdf',
    location: 'Juniper Bay',
    email: 'alex@example.com',
    summary: 'Fictional sample resume for a frontend developer who builds accessible tools for exploring data and places.',
    contacts: [
      { label: 'Portfolio', url: 'https://example.com' }
    ],
    education: [
      {
        institution: 'Juniper Bay Institute',
        dates: '2020–2024',
        degree: 'BSc in Digital Design and Computing',
        detail: 'Coursework in interaction design, data visualization, and web development.'
      }
    ],
    skills: [
      { label: 'Frontend', text: 'HTML, CSS, JavaScript, SVG, Canvas' },
      { label: 'Practice', text: 'Responsive layouts, keyboard interaction, interface prototyping' }
    ],
    experience: [
      {
        role: 'Frontend Developer',
        organization: 'Lantern Finch Studio',
        dates: '2024–2026',
        location: 'Juniper Bay',
        bullets: [
          'Built a keyboard-friendly workspace for browsing survey results.',
          'Created responsive components and documented their behavior for handoff.'
        ]
      }
    ],
    projects: [
      {
        title: 'Harbor Weather Log',
        subtitle: 'Interactive weather dashboard',
        dates: '2025',
        url: 'https://example.com/projects/harbor-weather',
        bullets: ['Designed an interactive chart for comparing weekly readings from a fictional harbor.']
      }
    ],
    achievements: [
      {
        title: 'Accessible Interface Design',
        issuer: 'Fictional Juniper Design Guild',
        dates: '2025',
        url: 'https://example.com/certificates/interface-design',
        linkLabel: 'Sample certificate'
      }
    ]
  },

  folders: [
    {
      id: 'math', label: 'MATH', symbol: '∑',
      projects: [
        {
          id: 'curve-workbench', title: 'Curve Workbench', kind: 'Interactive notebook', illustration: 'waveform',
          description: 'A small workbench for comparing periodic curves and seeing how changes in phase affect their shape.',
          url: 'https://example.com/projects/curve-workbench',
          report: 'https://example.com/reports/curve-workbench'
        }
      ]
    },
    {
      id: 'data', label: 'DATA', symbol: '▥',
      projects: [
        {
          id: 'harbor-weather', title: 'Harbor Weather Log', kind: 'Dashboard', illustration: 'temperature',
          description: 'A dashboard for comparing weekly temperatures and spotting gaps in sample sensor readings.',
          url: 'https://example.com/projects/harbor-weather'
        },
        {
          id: 'market-footfall', title: 'Market Footfall', kind: 'Data story', illustration: 'trend',
          description: 'A chart-led walkthrough of visitor counts at an imaginary neighborhood market.',
          url: 'https://example.com/projects/market-footfall'
        }
      ]
    },
    {
      id: 'music', label: 'MUSIC', symbol: '♫', externalOnly: true,
      projects: [
        { title: 'Listening Widget Notes', link: 'https://example.com/projects/listening-widget' },
        { title: 'Signal Sketchbook', link: 'https://example.com/projects/signal-sketchbook' }
      ]
    },
    {
      id: 'dev', label: 'DEV STUFF', symbol: '</>',
      projects: [
        {
          id: 'field-notes', title: 'Field Notes Board', kind: 'Web app', illustration: 'orders',
          description: 'A browser-based board for grouping observations and moving notes between lists.',
          url: 'https://example.com/projects/field-notes'
        }
      ]
    },
    {
      id: 'other', label: 'OTHER STUFF', symbol: '{}',
      projects: [
        {
          id: 'night-map', title: 'Juniper Bay Night Map', kind: 'Design study', illustration: 'roads',
          description: 'A fictional waterfront map exploring how line weight and contrast guide a reader after dark.',
          url: 'https://example.com/projects/night-map'
        }
      ]
    },
    {
      id: 'achievements', label: 'ACHIEVEMENTS', icon: 'trophy',
      projects: [
        {
          id: 'interface-design', title: 'Accessible Interface Design', kind: 'Sample certificate', illustration: 'honors',
          description: 'A fictional course credential from the Juniper Design Guild, included to show how certificate links appear.',
          certificate: 'https://example.com/certificates/interface-design'
        }
      ]
    }
  ]
};
