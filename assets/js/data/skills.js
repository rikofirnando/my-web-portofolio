/* Keahlian & Tools: edited visually or manually. ID/EN content is JSON-escaped. */
(() => {
  'use strict';
  Object.assign(window.PORTFOLIO_DATA, {
  "skills": [
    {
      "title": {
        "id": "Uji Performa",
        "en": "Performance Testing"
      },
      "items": {
        "id": [
          "Menyusun rencana pengujian performa dengan mengidentifikasi endpoint API serta menentukan skenario pengujian yang sesuai.",
          "Merancang dan mengembangkan skrip pengujian performa untuk eksekusi request secara sequential (berurutan) maupun parallel (bersamaan).",
          "Melaksanakan pengujian Load Testing dan Soak Testing dalam beberapa fase dengan mengatur jumlah Virtual Users (VUs), tingkat konkurensi, serta durasi pengujian.",
          "Menyusun laporan hasil pengujian pada setiap fase, menganalisis metrik performa, serta membandingkan hasil pengujian melalui laporan rangkuman (summary report)."
        ],
        "en": [
          "Developing performance testing plans by identifying API endpoints and defining appropriate testing scenarios.",
          "Designing performance testing scripts for sequential and parallel request execution.",
          "Executing multi-phase Load Testing and Soak Testing by configuring Virtual Users (VUs), concurrency levels, and test durations.",
          "Preparing performance test reports for each testing phase, analyzing performance metrics, and comparing results through consolidated summary reports."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Database Administration (MySQL, Oracle, \u0026 PostgreSQL)",
        "en": "Database Administration (MySQL, Oracle, \u0026 PostgreSQL)"
      },
      "items": {
        "id": [
          "SQL Queries: SELECT, basic query (*, col1, col2), filtering (\u003e, \u003c, =), ORDER BY, GROUP BY, LIMIT, FETCH FIRST, ROWNUM, SUM, AVG, MAX, MIN, dan grouping.",
          "DML: INSERT INTO, UPDATE table SET, DELETE.",
          "DDL: CREATE TABLE, ALTER TABLE ADD/MODIFY/DROP, DROP TABLE, CREATE INDEX.",
          "Transaction Management: START TRANSACTION, COMMIT, ROLLBACK.",
          "User Privilege Management: CREATE USER, GRANT, REVOKE.",
          "Client Environment Settings dan output formatting commands: SET, COLUMN, dan perintah formatting lainnya."
        ],
        "en": [
          "SQL queries: SELECT, basic queries (*, col1, col2), filtering (\u003e, \u003c, =), ORDER BY, GROUP BY, LIMIT, FETCH FIRST, ROWNUM, SUM, AVG, MAX, MIN, and grouping.",
          "DML: INSERT INTO, UPDATE table SET, DELETE.",
          "DDL: CREATE TABLE, ALTER TABLE ADD/MODIFY/DROP, DROP TABLE, CREATE INDEX.",
          "Transaction management: START TRANSACTION, COMMIT, ROLLBACK.",
          "User privilege management: CREATE USER, GRANT, REVOKE.",
          "Client environment settings and output-formatting commands: SET, COLUMN, and other formatting commands."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Quality Assurance",
        "en": "Quality Assurance"
      },
      "items": {
        "id": [
          "Setup Environment Services in Pre-production.",
          "Web API Testing.",
          "Mobile App Testing (Android).",
          "Create Test Cases and Data Planning.",
          "Create Testing Documentation.",
          "Test Execution: Unit Testing (UT), System Integration Testing (SIT), User Acceptance Testing (UAT), Regression Testing (E2E), Non-Functional Testing (NFT), Functional Unit Testing (FUT), Ready for Services (RFS), Test After Deploy.",
          "Create Test Case scripts for Automation.",
          "Create Pre-request and Post-response if needed.",
          "Create testing scripts for Performance Testing.",
          "Membuat laporan perbandingan test beban aplikasi.",
          "Membuat dokumentasi API menggunakan Swagger.",
          "Membuat dokumen MoP (Method of Procedure)."
        ],
        "en": [
          "Set up environment services in pre-production.",
          "Web API testing.",
          "Android mobile-app testing.",
          "Test-case creation and test-data planning.",
          "Testing documentation.",
          "Test execution: Unit Testing (UT), System Integration Testing (SIT), User Acceptance Testing (UAT), Regression Testing (E2E), Non-Functional Testing (NFT), Functional Unit Testing (FUT), Ready for Services (RFS), and Test After Deploy.",
          "Create automation test-case scripts.",
          "Create pre-request and post-response scripts when needed.",
          "Create performance-testing scripts.",
          "Prepare application load-test comparison reports.",
          "Document APIs with Swagger.",
          "Create MoP (Method of Procedure) documents."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Linux (Linux Commands)",
        "en": "Linux (Linux Commands)"
      },
      "items": {
        "id": [
          "File and Directory Management.",
          "Text File Management.",
          "Process Management.",
          "User Access and Permission Management.",
          "Networking and Communication.",
          "Compression and Archiving.",
          "Housekeeping.",
          "System Information.",
          "Task Scheduling.",
          "Shell Scripting."
        ],
        "en": [
          "File and Directory Management.",
          "Text File Management.",
          "Process Management.",
          "User Access and Permission Management.",
          "Networking and Communication.",
          "Compression and Archiving.",
          "Housekeeping.",
          "System Information.",
          "Task Scheduling.",
          "Shell Scripting."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Windows (Windows Commands)",
        "en": "Windows (Windows Commands)"
      },
      "items": {
        "id": [
          "File and Directory Management.",
          "File and Folder Operations.",
          "User Account Management.",
          "Process Management.",
          "Service Management.",
          "File Access and Permission Management.",
          "Networking and Connectivity Management.",
          "System Information Management.",
          "Disk and Storage Management.",
          "Software Installation and Management.",
          "Windows Configuration and Settings.",
          "Windows Security and Firewall Management.",
          "System Monitoring and Troubleshooting.",
          "Task Scheduling and Automation.",
          "Command Prompt (CMD).",
          "PowerShell Fundamentals.",
          "Basic Windows Administration."
        ],
        "en": [
          "File and Directory Management.",
          "File and Folder Operations.",
          "User Account Management.",
          "Process Management.",
          "Service Management.",
          "File Access and Permission Management.",
          "Networking and Connectivity Management.",
          "System Information Management.",
          "Disk and Storage Management.",
          "Software Installation and Management.",
          "Windows Configuration and Settings.",
          "Windows Security and Firewall Management.",
          "System Monitoring and Troubleshooting.",
          "Task Scheduling and Automation.",
          "Command Prompt (CMD).",
          "PowerShell Fundamentals.",
          "Basic Windows Administration."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Operations",
        "en": "Operations"
      },
      "items": {
        "id": [
          "Monitor transactions, success rates, API response times, debug logs, and CPU, memory, and storage utilization.",
          "Investigate errors and identify root causes of success-rate degradation and high API response times.",
          "Manage services: health checks, restarts, backups, manual or GitLab deployments, configuration changes, and SSL certificate updates.",
          "Develop shell scripts to calculate transactions by status code and response time and automate them with cron jobs.",
          "Perform server and database housekeeping, backups, and database record duplication when required.",
          "Manage SSH keys, verify service IP addresses and ports, and perform server/service connectivity tests.",
          "Support the performance-testing team during preparation and execution.",
          "Prepare daily operational reports and monitor systems with Grafana, Splunk, Dynatrace, and Elasticsearch."
        ],
        "en": [
          "Monitor transactions, success rates, API response times, debug logs, and CPU, memory, and storage utilization.",
          "Investigate errors and identify root causes of success-rate degradation and high API response times.",
          "Manage services: health checks, restarts, backups, manual or GitLab deployments, configuration changes, and SSL certificate updates.",
          "Develop shell scripts to calculate transactions by status code and response time and automate them with cron jobs.",
          "Perform server and database housekeeping, backups, and database record duplication when required.",
          "Manage SSH keys, verify service IP addresses and ports, and perform server/service connectivity tests.",
          "Support the performance-testing team during preparation and execution.",
          "Prepare daily operational reports and monitor systems with Grafana, Splunk, Dynatrace, and Elasticsearch."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "System Administration",
        "en": "System Administration"
      },
      "items": {
        "id": [
          "DNS Service (BIND9).",
          "SSH (Secure Shell).",
          "Web Server (Apache and Nginx).",
          "Database Server (MySQL, MariaDB, and PostgreSQL).",
          "Load Balancing (HAProxy).",
          "Monitoring Services: Zabbix, Grafana, Prometheus, Cacti.",
          "FTP Server (VSFTPD).",
          "Proxy Server (Squid).",
          "Samba Server.",
          "Docker and Kubernetes.",
          "Nextcloud.",
          "WebDav.",
          "NFS."
        ],
        "en": [
          "DNS Service (BIND9).",
          "SSH (Secure Shell).",
          "Web Server (Apache and Nginx).",
          "Database Server (MySQL, MariaDB, and PostgreSQL).",
          "Load Balancing (HAProxy).",
          "Monitoring Services: Zabbix, Grafana, Prometheus, Cacti.",
          "FTP Server (VSFTPD).",
          "Proxy Server (Squid).",
          "Samba Server.",
          "Docker and Kubernetes.",
          "Nextcloud.",
          "WebDav.",
          "NFS."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Operating Systems",
        "en": "Operating Systems"
      },
      "items": {
        "id": [
          "Windows: 7, 8, 8.1, 10, 11.",
          "Linux: Debian, Ubuntu, Kubuntu, Lubuntu, Linux Mint, PopOS, Arch Linux, CentOS, RedHat."
        ],
        "en": [
          "Windows: 7, 8, 8.1, 10, 11.",
          "Linux: Debian, Ubuntu, Kubuntu, Lubuntu, Linux Mint, PopOS, Arch Linux, CentOS, RedHat."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Task / Bug Management",
        "en": "Task / Bug Management"
      },
      "items": {
        "id": [
          "Create and document defect or bug reports.",
          "Create and assign tasks to yourself or other team members.",
          "Update the status and progress of assigned tasks."
        ],
        "en": [
          "Create and document defect or bug reports.",
          "Create and assign tasks to yourself or other team members.",
          "Update the status and progress of assigned tasks."
        ]
      },
      "toolGroup": false
    },
    {
      "title": {
        "id": "Code Editor \u0026 Text Editor",
        "en": "Code Editor \u0026 Text Editor"
      },
      "items": {
        "id": [
          "Terminal-based Editor: Nano, Vi, Vim, Neovim (Nvim); IDE \u0026 Code Editor: Visual Studio Code, IntelliJ IDEA; Text Editor: Notepad, Notepad++, Sublime Text."
        ],
        "en": [
          "Terminal-based Editor: Nano, Vi, Vim, Neovim (Nvim); IDE \u0026 Code Editor: Visual Studio Code, IntelliJ IDEA; Text Editor: Notepad, Notepad++, Sublime Text."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Office \u0026 Productivity Tools",
        "en": "Office \u0026 Productivity Tools"
      },
      "items": {
        "id": [
          "Microsoft 365: Outlook, Microsoft Teams, OneDrive, Planner \u0026 To Do, Forms, Word, Excel, PowerPoint; Google Workspace: Gmail, Google Meet, Google Drive / Docs, Google Slides, Google Calendar, Google Forms, Google Keep, Google Tasks, ArtCraft, WordCraft, GridCraft, DeckCraft."
        ],
        "en": [
          "Microsoft 365: Outlook, Microsoft Teams, OneDrive, Planner \u0026 To Do, Forms, Word, Excel, PowerPoint; Google Workspace: Gmail, Google Meet, Google Drive / Docs, Google Slides, Google Calendar, Google Forms, Google Keep, Google Tasks, ArtCraft, WordCraft, GridCraft, DeckCraft."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Documentation \u0026 Knowledge Management",
        "en": "Documentation \u0026 Knowledge Management"
      },
      "items": {
        "id": [
          "Notion, Obsidian, Microsoft Sticky Notes."
        ],
        "en": [
          "Notion, Obsidian, Microsoft Sticky Notes."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Project, Task \u0026 Issue Management",
        "en": "Project, Task \u0026 Issue Management"
      },
      "items": {
        "id": [
          "Jira, Linear, OpenProject."
        ],
        "en": [
          "Jira, Linear, OpenProject."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Artificial Intelligence (AI) \u0026 AI Assistants",
        "en": "Artificial Intelligence (AI) \u0026 AI Assistants"
      },
      "items": {
        "id": [
          "Claude, ChatGPT, Google Gemini, Microsoft Copilot, Grok, DeepSeek, Jan, NotebookLM."
        ],
        "en": [
          "Claude, ChatGPT, Google Gemini, Microsoft Copilot, Grok, DeepSeek, Jan, NotebookLM."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "AI Coding Assistant \u0026 AI Agent",
        "en": "AI Coding Assistant \u0026 AI Agent"
      },
      "items": {
        "id": [
          "OpenCode, Hermes, Codex, GitHub Copilot."
        ],
        "en": [
          "OpenCode, Hermes, Codex, GitHub Copilot."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Writing, Grammar \u0026 Translation Tools",
        "en": "Writing, Grammar \u0026 Translation Tools"
      },
      "items": {
        "id": [
          "Writing \u0026 Grammar Assistant: Grammarly; Translation Tools: Google Translate, DeepL."
        ],
        "en": [
          "Writing \u0026 Grammar Assistant: Grammarly; Translation Tools: Google Translate, DeepL."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "API Testing \u0026 Development Tools",
        "en": "API Testing \u0026 Development Tools"
      },
      "items": {
        "id": [
          "Postman, Insomnia."
        ],
        "en": [
          "Postman, Insomnia."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Software Testing \u0026 Test Automation",
        "en": "Software Testing \u0026 Test Automation"
      },
      "items": {
        "id": [
          "Web \u0026 Android UI Automation: Katalon Studio, Robot Framework; Performance \u0026 Load Testing: Locust, k6."
        ],
        "en": [
          "Web \u0026 Android UI Automation: Katalon Studio, Robot Framework; Performance \u0026 Load Testing: Locust, k6."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Meeting \u0026 Communication Platforms",
        "en": "Meeting \u0026 Communication Platforms"
      },
      "items": {
        "id": [
          "Zoom, Google Meet, Microsoft Teams, Cisco Webex, Jitsi Meet."
        ],
        "en": [
          "Zoom, Google Meet, Microsoft Teams, Cisco Webex, Jitsi Meet."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Operating System \u0026 Command-Line Interface (CLI)",
        "en": "Operating System \u0026 Command-Line Interface (CLI)"
      },
      "items": {
        "id": [
          "Linux Terminal, Windows Command Prompt (CMD)."
        ],
        "en": [
          "Linux Terminal, Windows Command Prompt (CMD)."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Database Management \u0026 SQL Client",
        "en": "Database Management \u0026 SQL Client"
      },
      "items": {
        "id": [
          "Database Management Tools: MySQL Workbench, Oracle SQL Developer, DBeaver Community Edition (CE); Database CLI \u0026 SQL Tools: MySQL CLI (mysql), PostgreSQL CLI (psql), OracleSQL CLI (sqlplus)."
        ],
        "en": [
          "Database Management Tools: MySQL Workbench, Oracle SQL Developer, DBeaver Community Edition (CE); Database CLI \u0026 SQL Tools: MySQL CLI (mysql), PostgreSQL CLI (psql), OracleSQL CLI (sqlplus)."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "DevOps, Containerization \u0026 CI/CD",
        "en": "DevOps, Containerization \u0026 CI/CD"
      },
      "items": {
        "id": [
          "Docker, Kubernetes, Jenkins, SonarQube."
        ],
        "en": [
          "Docker, Kubernetes, Jenkins, SonarQube."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Monitoring \u0026 Observability",
        "en": "Monitoring \u0026 Observability"
      },
      "items": {
        "id": [
          "Grafana, Dynatrace, Splunk, WhaTap."
        ],
        "en": [
          "Grafana, Dynatrace, Splunk, WhaTap."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Version Control \u0026 Repository Management",
        "en": "Version Control \u0026 Repository Management"
      },
      "items": {
        "id": [
          "Git, GitHub, GitLab."
        ],
        "en": [
          "Git, GitHub, GitLab."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Network Administration \u0026 Management",
        "en": "Network Administration \u0026 Management"
      },
      "items": {
        "id": [
          "Winbox, Netinstall."
        ],
        "en": [
          "Winbox, Netinstall."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Remote Access, SSH \u0026 File Transfer",
        "en": "Remote Access, SSH \u0026 File Transfer"
      },
      "items": {
        "id": [
          "SSH \u0026 Remote Terminal Client: PuTTY, MobaXterm, Bitvise SSH Client; File Transfer: FileZilla, WinSCP."
        ],
        "en": [
          "SSH \u0026 Remote Terminal Client: PuTTY, MobaXterm, Bitvise SSH Client; File Transfer: FileZilla, WinSCP."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Remote Desktop \u0026 Remote Support",
        "en": "Remote Desktop \u0026 Remote Support"
      },
      "items": {
        "id": [
          "AnyDesk, TeamViewer, Ultra Viewer, Thincast Remote Desktop Client."
        ],
        "en": [
          "AnyDesk, TeamViewer, Ultra Viewer, Thincast Remote Desktop Client."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Workflow Automation \u0026 Integration",
        "en": "Workflow Automation \u0026 Integration"
      },
      "items": {
        "id": [
          "n8n."
        ],
        "en": [
          "n8n."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Network \u0026 Server Emulation / Simulation",
        "en": "Network \u0026 Server Emulation / Simulation"
      },
      "items": {
        "id": [
          "EVE-NG, PNETLab, GNS3."
        ],
        "en": [
          "EVE-NG, PNETLab, GNS3."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Virtualization \u0026 Virtual Machine Management",
        "en": "Virtualization \u0026 Virtual Machine Management"
      },
      "items": {
        "id": [
          "Oracle VM VirtualBox, VMWare Workstation, Virtual Machine Manager (Virt-Manager), KVM, QEMU, Libvirt."
        ],
        "en": [
          "Oracle VM VirtualBox, VMWare Workstation, Virtual Machine Manager (Virt-Manager), KVM, QEMU, Libvirt."
        ]
      },
      "toolGroup": true
    },
    {
      "title": {
        "id": "Mail Client",
        "en": "Mail Client"
      },
      "items": {
        "id": [
          "Outlook, Gmail, Betterbird."
        ],
        "en": [
          "Outlook, Gmail, Betterbird."
        ]
      },
      "toolGroup": true
    }
  ]
});
  Object.assign(window.PORTFOLIO_DATA.ui, {
  "skillDialogTitle": {
    "id": "Detail keahlian",
    "en": "Skill details"
  },
  "viewTools": {
    "id": "Lihat Daftar IT Tools ({count})",
    "en": "View IT Tools List ({count})"
  },
  "toolsTitle": {
    "id": "IT Tools",
    "en": "IT Tools"
  }
});
})();
