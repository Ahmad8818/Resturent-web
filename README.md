# Dinora — Multi-branch Restaurant Management System

Dinora is not another simple restaurant management system. It was built around the problems a restaurant actually faces every day — stock that disappears without explanation, recipes that eat inventory nobody tracks, salaries calculated by hand at month-end — and it solves them as connected systems, not separate registers.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

**Live:** https://dinora-one.vercel.app

## The problem it solves

A restaurant loses money in places the owner never sees: ingredients used but never recorded, stock that shrinks between purchase and plate, wastage thrown away silently, attendance marked on paper and salary argued over at month-end. Dinora connects orders, recipes, inventory, wastage and staff into one chain — so every gram of stock and every rupee of salary can be traced.

## Core systems

### 1. Inventory
Live stock for every ingredient and item, per branch. Purchases add stock; everything that consumes stock — a sold dish, recorded wastage — removes it through the system, never by hand-waving.

### 2. Recipes built on inventory
Every dish on the menu has a recipe: the exact ingredients and quantities it consumes. A recipe is not documentation — it is the rule the inventory runs on. Sell the dish, and the system knows precisely what should have left the shelf.

### 3. Automatic stock deduction
When an order is **delivered and paid**, stock deducts itself: the order's dishes are expanded through their recipes and the ingredient quantities are removed from inventory automatically. No manual stock entries, no end-of-day guesswork.

### 4. Fraud & shrinkage alerts
The system always knows the *expected* stock: opening stock + purchases − recipe consumption − recorded wastage. When the actual stock does not match what the system expects, the admin is alerted automatically.

> **Example:** 50 kg of an ingredient came in. Orders and wastage account for 25 kg. The shelf should hold 25 kg — if it doesn't, the missing quantity is flagged to the admin the same day, not discovered at month-end. Theft and silent leakage stop being invisible.

### 5. Wastage management
Wastage is recorded in the system with its quantities, so honest wastage (spoilage, preparation loss) is separated from unexplained loss. That separation is what makes the fraud alerts trustworthy — real wastage is explained, so what remains unexplained actually means something.

### 6. Staff management
Staff records per branch with roles — the same staff data drives attendance and payroll, so there is one source of truth for who works where.

### 7. Attendance → automatic payroll
Attendance is recorded in the system, and salary is calculated from it automatically: the payable amount is detected from the attendance record instead of being counted by hand from a register. Month-end payroll becomes a report the system produces, not a dispute it starts.

## How the stock chain works

```mermaid
flowchart LR
    PUR["Purchases"] --> INV[("Inventory<br/>per branch")]
    ORD["Order<br/>delivered + paid"] --> REC["Recipe engine<br/>dish → ingredients"]
    REC --> DED["Automatic<br/>stock deduction"]
    INV --> DED
    DED --> EXP["Expected stock<br/>purchases − consumption − wastage"]
    WAS["Wastage records"] --> EXP
    EXP --> VAR{"Actual stock<br/>matches expected?"}
    VAR -- "No — unexplained loss" --> ALERT["Automatic fraud alert<br/>to admin"]
    VAR -- "Yes" --> OK["Stock verified"]
```

## Tech stack

| Technology | Role in this system |
|---|---|
| React + TypeScript | Customer app and admin interface |
| React Context | Application state shared across the client and admin — no heavyweight state library where the data flow does not need one |
| Node.js + Express | REST API for orders, inventory, recipes, staff and payroll |
| MongoDB | Branches, inventory, recipes, orders and staff records, scoped per branch |
| JWT | API authentication for staff and admin accounts |
| Firebase Authentication | Google sign-in for customers |
| Cloudinary | Image storage — files live in Cloudinary, only their URLs are stored in the database |
| Stripe | Card payments, alongside cash on delivery and bank transfer |

## Also included

| Area | What the system handles |
|---|---|
| Branches | Each branch runs its own operations — inventory, staff, orders — while the owner sees the whole group in one place |
| Orders & billing | The daily counter work of a branch, recorded in the system instead of on paper |
| Payments | Card payments via Stripe, cash on delivery and bank transfer |
| Reports | Branch-level and group-level reporting for the owner |

## Repository map

| Folder | What lives there |
|---|---|
| `client/` | The customer-facing app (React + TypeScript) |
| `admin/` | The management interface — inventory, recipes, staff, payroll, reports |
| `server/` | The Express + MongoDB API |
| `RMS_DOCUMANTATION` | Project documentation notes |

## Running locally

1. Clone the repository.
2. Install dependencies in `client/`, `admin/` and `server/`.
3. Copy the server environment template to `.env` and fill in the MongoDB connection, JWT secret, Firebase, Cloudinary and Stripe keys.
4. Start the server, then the client and admin apps.

---
An older server-only copy of this project exists in the `Resturent-serverScheama` repository; this repository is the complete, current version.
