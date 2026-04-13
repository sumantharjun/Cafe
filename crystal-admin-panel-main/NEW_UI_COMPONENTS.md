# New UI Theme & Components Guide

## 🎨 Global Theme

### Colors
- **Background**: Cream (#F7F3E9)
- **Text**: Pure Black (#000000)
- **Borders**: Brown (#7A4E27)
- **Primary Buttons**: Brown gradient (#5A3818 → #8B6A47)
- **Delete Buttons**: Red (#EF4444)
- **Submit/Save Buttons**: Green (#22C55E)
- **Secondary Buttons**: White background with brown text, hover shows brown gradient

### Typography
- **Font Family**: Inter (globally applied)
- All headings and text use black color (#000000)
- No blue text anywhere in the application

## 📦 Available shadcn Components

All components are located in `/components/ui/` and use the global brown theme.

### 1. Button Component
**Location**: `components/ui/button.jsx`

**Usage**:
```jsx
import { Button } from '@/components/ui/button'

// Primary button (brown gradient)
<Button variant="default">Click Me</Button>

// Delete button (red)
<Button variant="destructive">Delete</Button>

// Save/Submit button (green)
<Button variant="success">Save</Button>

// Secondary button (white with brown border)
<Button variant="secondary">Cancel</Button>

// Outline button
<Button variant="outline">Edit</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

### 2. Input Component
**Location**: `components/ui/input.jsx`

**Usage**:
```jsx
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

<div>
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="Enter your email" />
</div>
```

**Features**:
- Brown border (#7A4E27)
- Brown focus ring
- Light brown placeholder text
- Consistent padding across all inputs

### 3. Select Component
**Location**: `components/ui/select.jsx`

**Usage**:
```jsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

### 4. Table Component
**Location**: `components/ui/table.jsx`

**Usage**:
```jsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
      <TableHead>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger>⋮</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
```

**Features**:
- Brown header background (#7A4E27) with white text
- Cream hover effect on rows (#F7F3E9)
- Consistent cell padding
- Brown borders

### 5. Dialog/Modal Component
**Location**: `components/ui/dialog.jsx`

**Usage**:
```jsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="secondary">Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### 6. Alert Dialog Component
**Location**: `components/ui/alert-dialog.jsx`

**Usage**:
```jsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete Item</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This will permanently delete the item.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Continue</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 7. Tabs Component
**Location**: `components/ui/tabs.jsx`

**Usage**:
```jsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">
    Account settings content
  </TabsContent>
  <TabsContent value="password">
    Password settings content
  </TabsContent>
</Tabs>
```

**Features**:
- Brown theme for active tabs (gradient)
- Cream background for tab list
- Brown border

### 8. Dropdown Menu Component
**Location**: `components/ui/dropdown-menu.jsx`

**Usage**:
```jsx
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

<DropdownMenu>
  <DropdownMenuTrigger>⋮</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Actions</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Edit</DropdownMenuItem>
    <DropdownMenuItem>View Details</DropdownMenuItem>
    <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

**Usage Note**: Use three vertical dots (⋮) for table action columns as kebab menu trigger.

### 9. Alert Component
**Location**: `components/ui/alert.jsx`

**Usage**:
```jsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

<Alert>
  <AlertTitle>Success!</AlertTitle>
  <AlertDescription>
    Your changes have been saved.
  </AlertDescription>
</Alert>

// Variants
<Alert variant="destructive">Error message</Alert>
<Alert variant="success">Success message</Alert>
<Alert variant="warning">Warning message</Alert>
```

### 10. Switch Component
**Location**: `components/ui/switch.jsx`

**Usage**:
```jsx
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

<div className="flex items-center space-x-2">
  <Switch id="airplane-mode" />
  <Label htmlFor="airplane-mode">Enable notifications</Label>
</div>
```

**Features**:
- Brown color when active (#7A4E27)
- Smooth toggle animation

### 11. Textarea Component
**Location**: `components/ui/textarea.jsx`

**Usage**:
```jsx
import { Textarea } from '@/components/ui/textarea'

<Textarea placeholder="Enter your message..." />
```

## 🔄 Navigation Loader

**Location**: `components/ui/navigation-loader.jsx`

**Features**:
- Automatically shows during page navigation
- Displays company logo in center
- Minimum 2 second duration
- Brown themed spinner

**Note**: Already integrated in `_app.js`, no additional setup needed.

## 🚫 Disabled Sections

The following sections show "Coming soon..." toast when clicked:
- **Admin Roles**
- **Inventory**

## 📐 Layout & Spacing Rules

### Consistent Spacing
- All pages use uniform padding
- Equal left/right margins
- Table columns align across pages
- No mismatched heights or gaps

### Header Changes
✅ **Removed**:
- Search bar
- Notification icon
- Messages icon

✅ **Kept**:
- Logo
- User menu with profile and logout

## 🎯 Best Practices

### 1. Button Usage
```jsx
// ✅ DO: Use semantic variants
<Button variant="success">Save</Button>
<Button variant="destructive">Delete</Button>

// ❌ DON'T: Use default for delete/save
<Button>Delete</Button>
```

### 2. Form Alignment
```jsx
// ✅ DO: Use consistent structure
<div className="space-y-4">
  <div>
    <Label>Field Name</Label>
    <Input type="text" />
  </div>
</div>

// ❌ DON'T: Inconsistent spacing
```

### 3. Table Actions
```jsx
// ✅ DO: Use kebab menu (three dots)
<DropdownMenu>
  <DropdownMenuTrigger>⋮</DropdownMenuTrigger>
  ...
</DropdownMenu>

// ❌ DON'T: Multiple buttons in action column
```

### 4. Empty States
```jsx
// ✅ DO: Show meaningful message with icon
<div className="text-center py-12">
  <i className="fas fa-inbox text-4xl text-[#7A4E27] mb-4"></i>
  <p className="text-black">No items found</p>
</div>
```

## 🖌️ CSS Variables

Available CSS variables in `globals.css`:

```css
--cafe-cream: #F7F3E9          /* Background */
--cafe-brown: #7A4E27          /* Borders */
--cafe-brown-dark: #5A3818     /* Gradient start */
--cafe-brown-light: #8B6A47    /* Gradient end */
--text-primary: #000000        /* All text */
--cafe-success: #22C55E        /* Green buttons */
--cafe-error: #EF4444          /* Red buttons */
--brown-gradient: linear-gradient(90deg, #5A3818 0%, #8B6A47 100%)
```

## 🚀 Quick Start Example

```jsx
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function MyPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>My Form</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Enter name" />
          </div>

          <div className="flex gap-2">
            <Button variant="success">Save</Button>
            <Button variant="secondary">Cancel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

## 📝 Migration Checklist

When updating existing pages:

- [ ] Replace old button classes with `<Button>` component
- [ ] Update input fields to use `<Input>` component with brown borders
- [ ] Change table styling to use `<Table>` components
- [ ] Update modals to use `<Dialog>` or `<AlertDialog>`
- [ ] Replace old color variables with new theme colors
- [ ] Ensure all text is black, not blue
- [ ] Add consistent padding and alignment
- [ ] Use kebab menu (⋮) for table actions
- [ ] Test on all screen sizes

## 🎨 Color Reference

| Usage | Color | Hex Code |
|-------|-------|----------|
| Background | Cream | #F7F3E9 |
| Text | Black | #000000 |
| Borders | Brown | #7A4E27 |
| Primary Button Start | Dark Brown | #5A3818 |
| Primary Button End | Light Brown | #8B6A47 |
| Delete Button | Red | #EF4444 |
| Save Button | Green | #22C55E |

---

**Note**: All components follow consistent design patterns and are fully accessible with keyboard navigation and screen reader support.
