# 📊 Admin Dashboard (Management Interface)

The unified Administrative interface supporting Restaurant owners, Branch Managers, and internal Staff. 
It operates asynchronously connected to the Node.js API, handling heavily protected datasets.

## 📂 Folder Structure
The `admin/` environment is isolated tightly into domain-specific structures.

* `src/`
  * `pages/` - Top-level dashboard routes containing complete views (e.g., Dashboard Overview, Menu Editor, User Listing).
  * `components/` - Granular UI pieces (Data Tables, Recharts visualizers, Modals, Stat Cards).
  * `layouts/` - Shell structures containing the navigation sidebar and top app header.
  * `services/` & `hooks/` - API interaction files mapped using React Query hooks `(useQuery, useMutation)` wrapping raw Axios requests.
  * `context/` & `store/` - Holds authentication state and RBAC user variables globally.
  * `routes/` - Handles navigation restriction logic meaning a `Staff` cannot enter an `Admin`-only route link.
  * `utils/` - Formatting parsers (Dates, Currencies).
* `package.json` - Frontend specific deployment dependencies.
* `index.css` & `tailwind.config` - Styling framework variables.

## 🛠️ Uses & Technology ("Which things I use in Admin")

This dashboard utilizes a robust suite of frontend tracking and rendering mechanics.

| Technology / Tool | Exact Usage inside `admin/` |
| --- | --- |
| **Vite** | The ultra-fast bundle packager powering local `npm run dev` and creating production builds. |
| **React 18** | Core user interface framework handling the DOM. |
| **Tailwind CSS v3** | Strict class-based styling layout building visually pleasing dash cards securely. |
| **TanStack React Query (v5)** | **Crucial**. Instead of standard Redux, React Query handles caching dynamic data (like incoming Orders) ensuring that the Dashboard is aggressively syncing accurately against the Server. |
| **React Router DOM v7** | Employs protected routing paths ensuring users attempting `/admin/settings` without JWT are booted securely. |
| **Recharts** | Data visualization library. Plots the income, popular items, and generic order frequency lines natively into visual canvases on the dashboard. |
| **Axios** | Lightweight HTTP wrapper sending `branchId` and JWT Headers securely towards `/api/...` |
| **Lucide React** | Implements standard SVG vectors heavily relied across the sidebar. |
| **React Hot Toast** | Asynchronous success/failure popups alerting the admin when standard operations trigger (like Changing an Order Status to "Preparing"). |

## 🌟 Main Feature Usages
- **Menu Curation:** Uploading images directly from local machines -> hitting the Backend Cloudinary service conditionally.
- **Order Pipeline:** Toggling statuses that asynchronously ping customers on the Client application.
- **Analytics Visualization:** Aggregating MongoDB document fetches visually.
