/* Edit skills content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  const skillGroups = [
    {
      title: bilingual('Database Administration (MySQL, Oracle, & PostgreSQL)'),
      items: bilingualList(
        [
          'SQL Queries: SELECT, basic query (*, col1, col2), filtering (>, <, =), ORDER BY, GROUP BY, LIMIT, FETCH FIRST, ROWNUM, SUM, AVG, MAX, MIN, dan grouping.',
          'DML: INSERT INTO, UPDATE table SET, DELETE.',
          'DDL: CREATE TABLE, ALTER TABLE ADD/MODIFY/DROP, DROP TABLE, CREATE INDEX.',
          'Transaction Management: START TRANSACTION, COMMIT, ROLLBACK.',
          'User Privilege Management: CREATE USER, GRANT, REVOKE.',
          'Client Environment Settings dan output formatting commands: SET, COLUMN, dan perintah formatting lainnya.',
        ],
        [
          'SQL queries: SELECT, basic queries (*, col1, col2), filtering (>, <, =), ORDER BY, GROUP BY, LIMIT, FETCH FIRST, ROWNUM, SUM, AVG, MAX, MIN, and grouping.',
          'DML: INSERT INTO, UPDATE table SET, DELETE.',
          'DDL: CREATE TABLE, ALTER TABLE ADD/MODIFY/DROP, DROP TABLE, CREATE INDEX.',
          'Transaction management: START TRANSACTION, COMMIT, ROLLBACK.',
          'User privilege management: CREATE USER, GRANT, REVOKE.',
          'Client environment settings and output-formatting commands: SET, COLUMN, and other formatting commands.',
        ]
      ),
    },
    {
      title: bilingual('Quality Assurance'),
      items: bilingualList(
        [
          'Setup Environment Services in Pre-production.',
          'Web API Testing.',
          'Mobile App Testing (Android).',
          'Create Test Cases and Data Planning.',
          'Create Testing Documentation.',
          'Test Execution: Unit Testing (UT), System Integration Testing (SIT), User Acceptance Testing (UAT), Regression Testing (E2E), Non-Functional Testing (NFT), Functional Unit Testing (FUT), Ready for Services (RFS), Test After Deploy.',
          'Create Test Case scripts for Automation.',
          'Create Pre-request and Post-response if needed.',
          'Create testing scripts for Performance Testing.',
          'Membuat laporan perbandingan test beban aplikasi.',
          'Membuat dokumentasi API menggunakan Swagger.',
          'Membuat dokumen MoP (Method of Procedure).',
        ],
        [
          'Set up environment services in pre-production.',
          'Web API testing.',
          'Android mobile-app testing.',
          'Test-case creation and test-data planning.',
          'Testing documentation.',
          'Test execution: Unit Testing (UT), System Integration Testing (SIT), User Acceptance Testing (UAT), Regression Testing (E2E), Non-Functional Testing (NFT), Functional Unit Testing (FUT), Ready for Services (RFS), and Test After Deploy.',
          'Create automation test-case scripts.',
          'Create pre-request and post-response scripts when needed.',
          'Create performance-testing scripts.',
          'Prepare application load-test comparison reports.',
          'Document APIs with Swagger.',
          'Create MoP (Method of Procedure) documents.',
        ]
      ),
    },
    {
      title: bilingual('Linux (Linux Commands)'),
      items: bilingualList([
        'File and Directory Management.',
        'Text File Management.',
        'Process Management.',
        'User Access and Permission Management.',
        'Networking and Communication.',
        'Compression and Archiving.',
        'Housekeeping.',
        'System Information.',
        'Task Scheduling.',
        'Shell Scripting.',
      ]),
    },
    {
      title: bilingual('Windows (Windows Commands)'),
      items: bilingualList([
        'File and Directory Management.',
        'File and Folder Operations.',
        'User Account Management.',
        'Process Management.',
        'Service Management.',
        'File Access and Permission Management.',
        'Networking and Connectivity Management.',
        'System Information Management.',
        'Disk and Storage Management.',
        'Software Installation and Management.',
        'Windows Configuration and Settings.',
        'Windows Security and Firewall Management.',
        'System Monitoring and Troubleshooting.',
        'Task Scheduling and Automation.',
        'Command Prompt (CMD).',
        'PowerShell Fundamentals.',
        'Basic Windows Administration.',
      ]),
    },
    {
      title: bilingual('Operations'),
      items: bilingualList([
        'Monitor transactions, success rates, API response times, debug logs, and CPU, memory, and storage utilization.',
        'Investigate errors and identify root causes of success-rate degradation and high API response times.',
        'Manage services: health checks, restarts, backups, manual or GitLab deployments, configuration changes, and SSL certificate updates.',
        'Develop shell scripts to calculate transactions by status code and response time and automate them with cron jobs.',
        'Perform server and database housekeeping, backups, and database record duplication when required.',
        'Manage SSH keys, verify service IP addresses and ports, and perform server/service connectivity tests.',
        'Support the performance-testing team during preparation and execution.',
        'Prepare daily operational reports and monitor systems with Grafana, Splunk, Dynatrace, and Elasticsearch.',
      ]),
    },
    {
      title: bilingual('System Administration'),
      items: bilingualList([
        'DNS Service (BIND9).',
        'SSH (Secure Shell).',
        'Web Server (Apache and Nginx).',
        'Database Server (MySQL, MariaDB, and PostgreSQL).',
        'Load Balancing (HAProxy).',
        'Monitoring Services: Zabbix, Grafana, Prometheus, Cacti.',
        'FTP Server (VSFTPD).',
        'Proxy Server (Squid).',
        'Samba Server.',
        'Docker and Kubernetes.',
        'Nextcloud.',
        'WebDav.',
        'NFS.',
      ]),
    },
    {
      title: bilingual('Operating Systems'),
      items: bilingualList([
        'Windows: 7, 8, 8.1, 10, 11.',
        'Linux: Debian, Ubuntu, Kubuntu, Lubuntu, Linux Mint, PopOS, Arch Linux, CentOS, RedHat.',
      ]),
    },
    {
      title: bilingual('Task / Bug Management'),
      items: bilingualList([
        'Create and document defect or bug reports.',
        'Create and assign tasks to yourself or other team members.',
        'Update the status and progress of assigned tasks.',
      ]),
    },
  ];

  const toolGroups = [
    [
      'Code Editor & Text Editor',
      'Terminal-based Editor: Nano, Vi, Vim, Neovim (Nvim); IDE & Code Editor: Visual Studio Code, IntelliJ IDEA; Text Editor: Notepad, Notepad++, Sublime Text.',
    ],
    [
      'Office & Productivity Tools',
      'Microsoft 365: Outlook, Microsoft Teams, OneDrive, Planner & To Do, Forms, Word, Excel, PowerPoint; Google Workspace: Gmail, Google Meet, Google Drive / Docs, Google Slides, Google Calendar, Google Forms, Google Keep, Google Tasks, ArtCraft, WordCraft, GridCraft, DeckCraft.',
    ],
    ['Documentation & Knowledge Management', 'Notion, Obsidian, Microsoft Sticky Notes.'],
    ['Project, Task & Issue Management', 'Jira, Linear, OpenProject.'],
    [
      'Artificial Intelligence (AI) & AI Assistants',
      'Claude, ChatGPT, Google Gemini, Microsoft Copilot, Grok, DeepSeek, Jan, NotebookLM.',
    ],
    ['AI Coding Assistant & AI Agent', 'OpenCode, Hermes, Codex, GitHub Copilot.'],
    [
      'Writing, Grammar & Translation Tools',
      'Writing & Grammar Assistant: Grammarly; Translation Tools: Google Translate, DeepL.',
    ],
    ['API Testing & Development Tools', 'Postman, Insomnia.'],
    [
      'Software Testing & Test Automation',
      'Web & Android UI Automation: Katalon Studio, Robot Framework; Performance & Load Testing: Locust, k6.',
    ],
    [
      'Meeting & Communication Platforms',
      'Zoom, Google Meet, Microsoft Teams, Cisco Webex, Jitsi Meet.',
    ],
    [
      'Operating System & Command-Line Interface (CLI)',
      'Linux Terminal, Windows Command Prompt (CMD).',
    ],
    [
      'Database Management & SQL Client',
      'Database Management Tools: MySQL Workbench, Oracle SQL Developer, DBeaver Community Edition (CE); Database CLI & SQL Tools: MySQL CLI (mysql), PostgreSQL CLI (psql), OracleSQL CLI (sqlplus).',
    ],
    ['DevOps, Containerization & CI/CD', 'Docker, Kubernetes, Jenkins, SonarQube.'],
    ['Monitoring & Observability', 'Grafana, Dynatrace, Splunk, WhaTap.'],
    ['Version Control & Repository Management', 'Git, GitHub, GitLab.'],
    ['Network Administration & Management', 'Winbox, Netinstall.'],
    [
      'Remote Access, SSH & File Transfer',
      'SSH & Remote Terminal Client: PuTTY, MobaXterm, Bitvise SSH Client; File Transfer: FileZilla, WinSCP.',
    ],
    [
      'Remote Desktop & Remote Support',
      'AnyDesk, TeamViewer, Ultra Viewer, Thincast Remote Desktop Client.',
    ],
    ['Workflow Automation & Integration', 'n8n.'],
    ['Network & Server Emulation / Simulation', 'EVE-NG, PNETLab, GNS3.'],
    [
      'Virtualization & Virtual Machine Management',
      'Oracle VM VirtualBox, VMWare Workstation, Virtual Machine Manager (Virt-Manager), KVM, QEMU, Libvirt.',
    ],
    ['Mail Client', 'Outlook, Gmail, Betterbird.'],
  ].map(([title, items]) => ({ title: bilingual(title), items: bilingualList([items]), toolGroup: true }));
  Object.assign(window.PORTFOLIO_DATA, {
    skills: [...skillGroups, ...toolGroups]
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    skillDialogTitle: bilingual('Detail keahlian', 'Skill details')
  });
})();
