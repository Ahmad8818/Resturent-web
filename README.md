# Dinora — Multi-branch Restaurant Management System

A full-stack management system for a restaurant group running more than one branch: orders and billing at the counter, staff and payroll behind the scenes, and reports that bring every branch into one view.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

**Live:** https://dinora-one.vercel.app

## How it fits together

```mermaid
flowchart LR
    subgraph Branches["Each branch"]
        ST["Branch staff<br/>orders & billing"]
        MG["Branch manager<br/>staff & attendance"]
    end
    OW["Owner<br/>all branches, one view"]
    ST --> APP["Dinora apps<br/>client/ + admin/"]
    MG --> APP
    OW --> APP
    APP --> API["Express API<br/>server/"]
    API --> DB[("MongoDB")]
    API --> PAY["Payments<br/>Stripe · COD · bank transfer"]
```

## What it does

| Area | What the system handles |
|---|---|
| Branches | Each branch runs its own daily operations while the owner sees the whole group in one place |
| Orders & billing | The daily counter work of a branch, recorded in the system instead of on paper |
| Staff | Staff records per branch, with roles |
| Attendance & payroll | Attendance feeds salary calculation, so monthly payroll is computed from recorded attendance instead of manual registers |
| Payments | Card payments via Stripe, cash on delivery and bank transfer |
| Reports | Branch-level and group-level reporting for the owner |

## Repository map

| Folder | What lives there |
|---|---|
| `client/` | The customer-facing app (React + TypeScript) |
| `admin/` | The management interface for branches, staff, payroll and reports |
| `server/` | The Express + MongoDB API |
| `RMS_DOCUMANTATION` | Project documentation notes |

## Running locally

1. Clone the repository.
2. Install dependencies in `client/`, `admin/` and `server/`.
3. Copy the server environment template to `.env` and fill in the MongoDB connection, JWT secret and Stripe keys.
4. Start the server, then the client and admin apps.

---
An older server-only copy of this project exists in the `Resturent-serverScheama` repository; this repository is the complete, current version.
