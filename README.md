# Cebu Plumbing Water Treatment Supply and Services

Full-stack React & Supabase e-commerce catalog and Admin Management Portal for **Cebu Plumbing Water Treatment Supply and Services** (Catarman, Lilo-an, Cebu).

- **Live Website:** https://cebuplumbing.vercel.app
- **Admin Portal:** https://cebuplumbing.vercel.app/admin
- **Tech Stack:** React, Vite, Tailwind CSS, Lucide React, Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions), PWA, Vercel

## Key Features

### Public Website
- Responsive product catalog with live search, category filtering, sorting, multi-image galleries, and optional variant selectors (Model, Size, Micron, Color, Capacity, Type, Mounting).
- Shopping cart drawer with `localStorage` persistence and Cart Order Inquiry checkout.
- Water Refilling Station Setup Packages (**Package A, B, C** & **Single Membrane**), **10 Service Categories**, and **12 Trusted Brands**.
- Centralized **Business Ratings & Reviews** (`/reviews`) with star breakdown, pending moderation, admin replies, and pagination.
- Customer inquiry system for products, packages, services, and general quotes.

### Admin Management Portal (`/admin`)
- Protected Supabase Auth & RBAC (`admin_users`) with live dashboard KPIs.
- Product & Category CRUD with **Automatic 80% Price Markup** (`Original Price × 1.80`, preventing double markup) and **`Ctrl+V` copy-paste / drag-and-drop image uploads**.
- Interactive Category Details drill-down view.
- **Logo Generator & Automatic Product Watermarking** (live preview, bulk apply, and bulk remove).
- **Real-Time Admin Notifications** (Supabase Realtime, Web Audio chimes, Android vibration, Web Push Service Worker, PWA manifest, and Notification History).
- Reusable **Custom Confirmation Dialog & Pop-Up Alert System** across both public and admin sites.

## Documentation
- `Cebu_Plumbing_TC_QA_Document.docx` — Test Cases & QA Sign-Off
- `Cebu_Plumbing_System_Workflow.docx` — Public & Admin System Workflows
- `Cebu_Plumbing_Website_Audit_Report.docx` — Complete Website Audit & Handover Report
