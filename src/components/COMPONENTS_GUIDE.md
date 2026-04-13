# Digital Form - Vue Components Documentation

## 📋 Overview

Semua design dari `digitalform-pdg-ulin-dev/index.html` telah dikonversi menjadi Vue 3 components dengan **responsive design 100%** yang identik dengan original HTML.

## 🎯 Components Structure

### 1. **IntegratedForm.vue** (Main Component)

- **Path**: `src/components/IntegratedForm.vue`
- **Fungsi**: Komponen induk yang mengelola:
  - Modal preference selection (EWP Only / Both)
  - Step selection (ID / JC)
  - Show/hide EAS dan EWP forms
  - Komunikasi data antar komponen

**Props**: None

**Events**: Internal (tidak perlu expose)

**Key Features**:

- Modal dengan animasi smooth
- 2-step selection process
- Responsive modal (tested di mobile, tablet, desktop)

---

### 2. **EASForm.vue** (E-Approval System Form)

- **Path**: `src/components/EASForm.vue`
- **Fungsi**: Form lengkap untuk EAS dengan:
  - Requester Information
  - Data Center & Activity Details
  - Equipment Details (dynamic table)

**Props**: None

**Emits**: None

**Methods Expose**:

- `getFormData()` - Mengembalikan semua data form

**Key Features**:

- Dynamic equipment rows (add 1 / add 5)
- Delete row functionality (minimum 1 row)
- Form validation
- Responsive table dengan horizontal scroll

---

### 3. **EWPForm.vue** (Electronic Working Permit Form)

- **Path**: `src/components/EWPForm.vue`
- **Fungsi**: Form EWP dengan 2 varian:
  - **EWP-ID**: Category (Visitor, Vendor, Other), Location (JB, BD, SB, PE), Activity date range
  - **EWP-JC**: Category (Electrical, Mechanical, Civil, IT, Other), Location (JC1 Cibitung), Activity schedule table

**Props**:

```javascript
{
  ewpType: String,      // 'ID' atau 'JC'
  mode: String,         // 'EWP' atau 'BOTH'
  easData: Object       // Data dari EAS form (jika mode BOTH)
}
```

**Emits**:

- `ewp-submit` - Dipanggil saat form disubmit

**Key Features**:

- Auto-sync dari EAS jika mode BOTH
- Duplicate field hidden di BOTH mode
- Dynamic worker rows
- Different UI untuk ID vs JC type
- Activity schedule table (untuk JC)
- Responsive worker list (table untuk ID, form rows untuk JC)

---

## 📱 Responsive Breakpoints

Semua components menggunakan responsive breakpoints yang sama:

```css
/* Tablet & Below */
@media (max-width: 768px) {
  - Form grid: single column
  - Modal: adjusted width
  - Buttons: full width
  - Table: smaller font
}

/* Mobile */
@media (max-width: 480px) {
  - Minimal padding
  - Smaller font sizes
  - Table: very compact
  - Single column layout
}
```

---

## 🎨 Design Features

### Colors

- **Primary Blue**: `#1a73e8` (EAS), `#0056b3` (EWP)
- **Success Green**: `#28a745`
- **Danger Red**: `#f44336` / `#dc3545`
- **Background**: `#f5f7fa`
- **Light Blue**: `#e8f0fe` / `#eef5ff`

### Typography

- **Font**: Segoe UI, Tahoma, Geneva, Verdana
- **Section Title**: 1.5rem - 1.3rem
- **Form Label**: 0.95rem
- **Body Text**: 1rem

### Spacing

- **Section Margin**: 30-35px
- **Form Group Gap**: 20px
- **Form Grid Gap**: 20px
- **Modal Padding**: 30px

---

## 🔄 Data Flow

### EWP Only Mode

```
IntegratedForm
├── Modal Selection
├── EWPForm (selected type)
└── Submit → console.log
```

### Both Mode

```
IntegratedForm
├── Modal Selection
├── EASForm (visible)
├── EWPForm (visible, synced dari EAS)
└── On EWP Submit → collect EAS + EWP → unified payload
```

---

## 💾 Form Data Structure

### EAS Form Output

```javascript
{
  requestDate: '',
  company: '',
  picName: '',
  email: '',
  phone: '',
  workingArea: '',
  dataCenter: '',
  startDate: '',
  endDate: '',
  workers: '',
  equipment: [
    {
      newExisting: '',
      inOut: '',
      equipmentName: '',
      power: '',
      heat: '',
      weight: '',
      dimension: '',
      phase: '',
      datasheet: null,
      layout: null,
      powerType: '',
      redundant: '',
      rackId: '',
      floor: '',
      installDate: '',
      projectName: '',
      user: '',
      vendor: ''
    }
  ]
}
```

### EWP Form Output

```javascript
{
  form: 'EWP-ID' or 'EWP-JC',
  requestDate: '',
  company: '',
  picName: '',
  email: '',
  phone: '',
  vendor: '',
  category: '',
  otherCategory: '',
  workDetail: '',
  numWorkers: 1,
  floor: '',
  workArea: '',
  location: '',
  startDate: '',
  endDate: '',
  workers: [
    { name: '', idCard: '', phone: '' }
  ],
  activitySchedule: { /* JC only */ }
}
```

---

## 🚀 Usage

### Import dan Gunakan di Parent Component

```vue
<template>
  <IntegratedForm />
</template>

<script setup>
import IntegratedForm from '@/components/IntegratedForm.vue'
</script>
```

### Atau Gunakan Individual Components

```vue
<template>
  <div>
    <EASForm ref="easForm" />
    <EWPForm :ewp-type="'ID'" :mode="'EWP'" @ewp-submit="handleSubmit" />
  </div>
</template>

<script setup>
import EASForm from '@/components/EASForm.vue'
import EWPForm from '@/components/EWPForm.vue'

const handleSubmit = (payload) => {
  console.log(payload)
}
</script>
```

---

## ✨ Features

✅ 100% Responsive Design
✅ Mobile-first approach
✅ Smooth animations
✅ Dynamic form rows
✅ Data synchronization (BOTH mode)
✅ Form validation ready
✅ Accessibility considerate
✅ FontAwesome icons included
✅ Identical to original HTML design
✅ Vue 3 Composition API

---

## 📦 Dependencies

- Vue 3
- FontAwesome 6.4+ (via CDN or package)

---

## 🎯 Customization

### Mengubah Warna

Edit variable warna di setiap component:

```scss
// EAS
$primary: #1a73e8;

// EWP
$primary: #0056b3;
```

### Mengubah Breakpoints

Di bagian `@media (max-width: ...)` di setiap component

### Menambah Equipment Field

Di `EASForm.vue`, tambah field baru di `equipmentRows` structure

---

## 🐛 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 📄 License

Same as parent project

---

**Last Updated**: 2025-02-06
