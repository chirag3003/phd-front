# PhD Frontend

A modern web application for managing PhD-related workflows.

---

## 🏗️ Technical Architecture

### Technology Stack

| Layer | Technology |
| --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org/) with App Router |
| **Language** | TypeScript |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) (New York style) |
| **Styling** | Tailwind CSS v4 |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Linting/Formatting** | [Biome](https://biomejs.dev/) |
| **Package Manager** | Bun |

### UI Component System

This project uses **shadcn/ui** components for building the user interface. shadcn/ui provides beautifully designed, accessible, and customizable components built on top of Radix UI primitives.

- **Style**: New York
- **Icon Library**: Lucide
- **Components Location**: `src/components/ui/`
- **Utility Functions**: `src/lib/utils.ts`

To add new shadcn components:
```bash
npx shadcn@latest add <component-name>
```

### Data Types & Schema Validation

> ⚠️ **Important Convention**

All important data types and entities in this project (e.g., `Student`, `Supervisor`, `Submission`, `Thesis`, etc.) **must be defined using [Zod](https://zod.dev/) schemas** instead of plain TypeScript interfaces.

#### Why Zod?

1. **Runtime Validation**: Zod validates data at runtime, catching errors that TypeScript's compile-time checks would miss.
2. **Type Inference**: TypeScript types are automatically inferred from Zod schemas, ensuring a single source of truth.
3. **API Safety**: Validates incoming data from APIs, forms, and external sources.
4. **Better Error Messages**: Provides detailed, user-friendly error messages for invalid data.

#### Example Usage

```typescript
import { z } from "zod";

// Define the schema
export const StudentSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  enrollmentDate: z.coerce.date(),
  supervisorId: z.string().uuid().optional(),
  status: z.enum(["active", "graduated", "withdrawn"]),
});

// Infer the TypeScript type from the schema
export type Student = z.infer<typeof StudentSchema>;

// Use for validation
const result = StudentSchema.safeParse(incomingData);
if (result.success) {
  // result.data is fully typed as Student
}
```

#### Standard Entity Schemas (To Be Implemented)

The following entities should use Zod schemas as they are developed:

- `Student` - PhD student information
- `Supervisor` - Supervisor/advisor details
- `Submission` - Thesis/document submissions
- `Committee` - Committee member information
- `Milestone` - PhD progress milestones
- `Review` - Submission reviews and feedback

---

## 📁 Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/
│   └── ui/           # shadcn/ui components
├── lib/
│   └── utils.ts      # Utility functions (cn, etc.)
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Package manager: Bun (recommended)

### Installation

```bash
# Install dependencies
bun install

# Run development server
bun dev
```

### Available Scripts

| Script | Description |
| --- | --- |
| `bun dev` | Start development server |
| `bun build` | Build for production |
| `bun start` | Start production server |
| `bun lint` | Run Biome linter |
| `bun format` | Format code with Biome |

---

## 📝 Development Guidelines

1. **Components**: Use shadcn/ui components from `src/components/ui/` as building blocks.
2. **Data Types**: Always define entity types using Zod schemas, never plain interfaces.
3. **Styling**: Use Tailwind CSS classes; leverage CSS variables defined in `globals.css`.
4. **Icons**: Import icons from `lucide-react`.
5. **Formatting**: Run `bun format` before committing to ensure consistent code style.
