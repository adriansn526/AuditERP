# AuditERP Frontend

Platformă modernă de management pentru servicii de audit, construită cu Next.js 15 și integrată cu ERPNext.

## 🎯 Caracteristici

### Module Principale
- **📊 Overview Dashboard** - Statistici și KPI-uri în timp real
- **🛡️ Audituri** - Gestionarea proiectelor de audit
- **⚠️ Constatări** - Tracking-ul constatărilor cu severitate
- **📄 Rapoarte** - Generare și management rapoarte
- **👥 Clienți** - Baza de date clienți
- **📁 Proiecte** - Management proiecte
- **💰 Financiar** - Module financiare
- **⚙️ Setări** - Configurări sistem

### Tehnologii
- **Next.js 15.4.6** - React framework cu App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Radix UI** - Accessible components
- **Heroicons** - Icon library
- **Framer Motion** - Animations
- **ERPNext Integration** - Backend ERP system

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm sau yarn
- ERPNext backend running

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Edit environment variables
nano .env.local
```

### Environment Variables

```env
# ERPNext API Configuration
NEXT_PUBLIC_ERPNEXT_API_URL=https://api.cberp.eu
NEXT_PUBLIC_APP_NAME=AuditERP
NEXT_PUBLIC_APP_URL=https://cberp.eu

# Optional: API Authentication
ERPNEXT_API_KEY=your_api_key
ERPNEXT_API_SECRET=your_api_secret
```

### Development

```bash
# Run development server
npm run dev

# Open browser
# http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🐳 Docker Deployment

### Build Docker Image

```bash
# Build image
docker build -t auditerp-frontend:latest .

# Test locally
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_ERPNEXT_API_URL=https://api.cberp.eu \
  auditerp-frontend:latest
```

### Deploy with Docker Compose

```bash
# Deploy full stack (from /home/asns/)
docker compose -f auditerp-stack.yml up -d

# Check logs
docker compose -f auditerp-stack.yml logs -f frontend

# Restart frontend
docker compose -f auditerp-stack.yml restart frontend
```

## 📁 Project Structure

```
auditerp-frontend/
├── src/
│   ├── app/
│   │   ├── dashboard/          # Dashboard pages
│   │   │   ├── audits/         # Audit management
│   │   │   ├── findings/       # Findings tracking
│   │   │   ├── reports/        # Report generation
│   │   │   ├── clients/        # Client management
│   │   │   ├── projects/       # Project management
│   │   │   ├── finance/        # Financial module
│   │   │   ├── settings/       # Settings
│   │   │   ├── overview/       # Dashboard overview
│   │   │   └── layout.tsx      # Dashboard layout
│   │   ├── auth/               # Authentication pages
│   │   ├── api/                # API routes
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── dashboard/          # Dashboard components
│   │   │   ├── ModernSidebar.tsx
│   │   │   ├── ModernTopBar.tsx
│   │   │   └── widgets/        # Dashboard widgets
│   │   ├── auth/               # Auth components
│   │   ├── forms/              # Form components
│   │   └── ui/                 # UI components (Radix)
│   ├── lib/
│   │   ├── erpnextClient.ts    # ERPNext API client
│   │   ├── apiClient.ts        # Generic API client
│   │   ├── auth/               # Auth utilities
│   │   └── utils.ts            # Utility functions
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript types
│   └── styles/                 # Additional styles
├── public/                     # Static assets
├── Dockerfile                  # Docker configuration
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## 🔌 ERPNext Integration

### API Client Usage

```typescript
import erpnext from '@/lib/erpnextClient';

// Authentication
await erpnext.login({ usr: 'user@example.com', pwd: 'password' });
const user = await erpnext.getCurrentUser();

// Audit Projects
const audits = await erpnext.getAuditProjects();
const audit = await erpnext.getAuditProject('AUDIT-001');
await erpnext.createAuditProject({
  project_name: 'New Audit',
  client: 'Client Name',
  status: 'Open',
  start_date: '2025-01-01',
});

// Findings
const findings = await erpnext.getAuditFindings('AUDIT-001');
await erpnext.createAuditFinding({
  finding_title: 'Security Issue',
  project: 'AUDIT-001',
  severity: 'High',
  status: 'Open',
});

// Reports
const reports = await erpnext.getAuditReports('AUDIT-001');
await erpnext.createAuditReport({
  report_title: 'Final Report',
  project: 'AUDIT-001',
  report_date: '2025-01-31',
  status: 'Draft',
});

// Dashboard KPIs
const kpis = await erpnext.getDashboardKPIs();
```

### Required ERPNext DocTypes

Create these custom DocTypes in your ERPNext instance:

1. **Audit Project**
   - project_name (Data)
   - client (Link - Customer)
   - status (Select: Open, In Progress, Completed, Cancelled)
   - start_date (Date)
   - end_date (Date)
   - audit_type (Data)
   - assigned_to (Link - User)
   - progress (Percent)

2. **Audit Finding**
   - finding_title (Data)
   - project (Link - Audit Project)
   - severity (Select: Low, Medium, High, Critical)
   - status (Select: Open, In Progress, Resolved, Closed)
   - description (Text Editor)
   - recommendation (Text Editor)
   - assigned_to (Link - User)

3. **Audit Report**
   - report_title (Data)
   - project (Link - Audit Project)
   - report_date (Date)
   - status (Select: Draft, Under Review, Approved, Published)
   - summary (Text Editor)
   - file_attachment (Attach)

### Custom API Methods

Add this Python file to ERPNext: `auditerp/api.py`

```python
import frappe

@frappe.whitelist()
def get_dashboard_kpis():
    """Get dashboard KPIs for AuditERP"""
    return {
        "total_projects": frappe.db.count("Audit Project"),
        "active_projects": frappe.db.count("Audit Project", {"status": "In Progress"}),
        "total_findings": frappe.db.count("Audit Finding"),
        "critical_findings": frappe.db.count("Audit Finding", {"severity": "Critical"}),
        "reports_pending": frappe.db.count("Audit Report", {"status": ["in", ["Draft", "Under Review"]]}),
    }
```

## 🎨 Customization

### Branding
Edit `/src/app/layout.tsx` and `/src/components/dashboard/ModernSidebar.tsx` to customize:
- App name
- Logo
- Colors
- Navigation items

### Theme Colors
Edit `tailwind.config.ts` to customize color palette.

### Add New Module
1. Create new page in `/src/app/dashboard/your-module/page.tsx`
2. Add navigation item in `/src/components/dashboard/ModernSidebar.tsx`
3. Create API methods in `/src/lib/erpnextClient.ts`

## 🔒 Security

- All API calls use HTTPS
- Authentication via ERPNext session/token
- CORS configured for api.cberp.eu
- Environment variables for sensitive data
- No hardcoded credentials

## 📊 Performance

- Server-side rendering (SSR)
- Automatic code splitting
- Image optimization
- Standalone output for Docker
- Redis caching (via ERPNext)

## 🐛 Troubleshooting

### Frontend not connecting to ERPNext
```bash
# Check environment variable
echo $NEXT_PUBLIC_ERPNEXT_API_URL

# Test ERPNext API
curl https://api.cberp.eu/api/method/ping

# Check Docker logs
docker logs auditerp-frontend-1
```

### Build errors
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Authentication issues
- Verify ERPNext credentials
- Check CORS settings in ERPNext
- Ensure cookies are enabled

## 📝 License

Private - AuditERP Internal Use Only

## 👥 Support

For support, contact: adrian.nichitov@gmail.com

---

**Last Updated:** January 2025
**Version:** 0.1.0
