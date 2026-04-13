<template>
  <div class="eas-wrapper">

    <button type="button" class="btn-back-header" @click="goBack">
      <i class="fas fa-arrow-left"></i> {{ t.back }}
    </button>
    <div class="header">
      <div class="logo">
        <img src="/img/pdg.png" alt="PDG Logo" class="logo-img" />
        <h1>{{ t.title }}</h1>
      </div>
      <p class="header-subtitle">{{ headerSubtitle }}</p>
    </div>

    <div class="form-container">
      <div v-if="isSubmitted && mode === 'EAS'" class="submitted-banner">
        <span class="banner-title">
          <i class="fas fa-check-circle"></i> EAS Form Submitted & Saved
        </span>
        <div class="banner-actions">
          <button v-if="!readonly" type="button" class="btn-toggle-view edit-btn" @click="isSubmitted = false; isCollapsed = false">
            <i class="fas fa-edit"></i> Edit EAS Submissions
          </button>
          <button type="button" class="btn-toggle-view details-btn" @click="isCollapsed = !isCollapsed">
            {{ isCollapsed ? 'Show Details' : 'Hide' }}
            <i :class="isCollapsed ? 'fas fa-chevron-down' : 'fas fa-chevron-up'"></i>
          </button>
        </div>
      </div>

      <Form ref="formRef" @submit="onValidSubmit" @invalid-submit="onInvalidSubmit" :validation-schema="schema" class="eas-form-element">
        <fieldset v-show="!isCollapsed" :disabled="readonly || isSubmitted" style="border: none; padding: 0; margin: 0; min-width: 0;">

        <div class="form-section form-section-compact">
          <div class="section-title">
            <i class="fas fa-user-circle"></i>
            <span>{{ t.secRequester }}</span>
          </div>

          <div class="form-row">
            <div class="form-group full-width">
              <label for="subjectRequest" class="required">Subject Request</label>
              <Field
                v-model="formData.subjectRequest"
                name="subjectRequest"
                type="text"
                id="subjectRequest"
                placeholder="Enter subject request"
                maxlength="255"
                class="form-control"
              />
              <ErrorMessage name="subjectRequest" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="requestDate" class="required">{{ t.labelRequestDate }}</label>
              <Field v-model="formData.requestDate" name="requestDate" type="date" id="requestDate" class="form-control" />
              <ErrorMessage name="requestDate" class="error-text" />
            </div>

            <div class="form-group">
              <label for="company" class="required">{{ t.labelCompany }}</label>
              <Field
                v-model="formData.company"
                name="company"
                type="text"
                id="company"
                :placeholder="t.companyPlaceholder"
                class="form-control"
              />
              <ErrorMessage name="company" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="picName" class="required">{{ t.labelPicName }}</label>
              <Field
                v-model="formData.picName"
                name="picName"
                type="text"
                id="picName"
                :placeholder="t.picPlaceholder"
                class="form-control"
              />
              <ErrorMessage name="picName" class="error-text" />
            </div>

            <div class="form-group">
              <label for="email" class="required">{{ t.labelEmail }}</label>
              <Field
                v-model="formData.email"
                name="email"
                type="email"
                id="email"
                :placeholder="t.emailPlaceholder"
                class="form-control"
              />
              <ErrorMessage name="email" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="phone" class="required">
                {{ t.labelPhone }} 
                <span class="phone-guidance">(<span class="ex-thin">Ex:</span> +62-8123-456-789)</span>
              </label>
              <Field
                v-model="formData.phone"
                name="phone"
                type="tel"
                id="phone"
                :placeholder="t.phonePlaceholder"
                class="form-control"
              />
              <ErrorMessage name="phone" class="error-text" />
            </div>
          </div>
        </div>

        <div class="form-section form-section-compact">
          <div class="section-title">
            <i class="fas fa-database"></i>
            <span>{{ t.secActivity }}</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="workingArea" class="required">{{ t.labelWorkingArea }}</label>
              <Field
                v-model="formData.workingArea"
                name="workingArea"
                type="text"
                id="workingArea"
                :placeholder="t.workingAreaPlaceholder"
                class="form-control"
              />
              <ErrorMessage name="workingArea" class="error-text" />
            </div>

            <div class="form-group">
              <label for="dataCenter" class="required">{{ t.labelDataCenter }}</label>
              <Field v-model="formData.dataCenter" name="dataCenter" as="select" id="dataCenter" class="form-control">
                <option v-if="!locParam" value="">-- {{ t.selectOption }} --</option>
                <option v-if="!locParam || locParam === 'Bintaro'" value="JB1 (Bintaro)">JB1 (Bintaro)</option>
                <option v-if="!locParam || locParam === 'Jakarta Cibitung'" value="JC1 (Cibitung)">JC1 (Cibitung)</option>
                <option v-if="!locParam || locParam === 'Bandung'" value="BD1 (Bandung)">BD1 (Bandung)</option>
                <option v-if="!locParam || locParam === 'Surabaya'" value="SB1 (Surabaya)">SB1 (Surabaya)</option>
                <option v-if="!locParam || locParam === 'Pekanbaru'" value="PE1 (Pekanbaru)">PE1 (Pekanbaru)</option>
              </Field>
              <ErrorMessage name="dataCenter" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="startDate" class="required">{{ t.labelStartDate }}</label>
              <Field v-model="formData.startDate" name="startDate" type="date" id="startDate" class="form-control" />
              <ErrorMessage name="startDate" class="error-text" />
            </div>

            <div class="form-group">
              <label for="endDate" class="required">{{ t.labelEndDate }}</label>
              <Field v-model="formData.endDate" name="endDate" type="date" id="endDate" class="form-control" />
              <ErrorMessage name="endDate" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="workers" class="required">{{ t.labelWorkers }}</label>
              <Field
                v-model="formData.workers"
                name="workers"
                as="textarea"
                id="workers"
                rows="3"
                :placeholder="t.workersPlaceholder"
                class="form-control"
                style="min-height: 100px; resize: vertical;"
              />
              <ErrorMessage name="workers" class="error-text" />
              
              <p class="info-text">{{ t.workersNote }}</p>
            </div>
          </div>
        </div>

        <div class="form-section">
          <div class="section-title">
            <i class="fas fa-cogs"></i>
            <span>{{ t.secEquipment }}</span>
          </div>

          <div class="highlight">
            <p><strong>{{ t.instrTitle }}:</strong> {{ t.instrDesc }}</p>
          </div>

          <div class="table-scroll-hint">
            <span><i class="fas fa-arrows-left-right"></i> {{ t.scrollHint }}</span>
          </div>

          <div class="table-container">
            <table class="equipment-table">
              <thead>
                <tr>
                  <th>{{ t.colNo }}</th>
                  <th>{{ t.colType }}</th>
                  <th>{{ t.colInOut }}</th>
                  <th>{{ t.colName }}</th>
                  <th>{{ t.colPower }}</th>
                  <th>{{ t.colHeat }}</th>
                  <th>{{ t.colWeight }}</th>
                  <th>{{ t.colDim }}</th>
                  <th>{{ t.colPhase }}</th>
                  <th>{{ t.colData }}</th>
                  <th>{{ t.colLayout }}</th>
                  <th>{{ t.colPwrType }}</th>
                  <th>{{ t.colRedundant }}</th>
                  <th>{{ t.colRack }}</th>
                  <th>{{ t.colFloor }}</th>
                  <th>{{ t.colInstallDate }}</th>
                  <th>{{ t.colProject }}</th>
                  <th>{{ t.colUser }}</th>
                  <th>{{ t.colVendor }}</th>
                  <th>{{ t.colActions }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in equipmentRows" :key="index">
                  <td class="row-number">{{ index + 1 }}</td>
                  <td>
                    <select v-model="row.newExisting">
                      <option value="">{{ t.selectLabel }}</option>
                      <option value="New">{{ t.newLabel }}</option>
                      <option value="Existing">{{ t.existingLabel }}</option>
                    </select>
                  </td>
                  <td>
                    <select v-model="row.inOut">
                      <option value="">{{ t.selectLabel }}</option>
                      <option value="In">{{ t.inLabel }}</option>
                      <option value="Out">{{ t.outLabel }}</option>
                    </select>
                  </td>
                  <td>
                    <input
                      v-model="row.equipmentName"
                      type="text"
                      :placeholder="t.equipmentPlaceholder"
                    />
                  </td>
                  <td>
                    <input v-model="row.power" type="number" placeholder="W" min="0" />
                  </td>
                  <td>
                    
                    <input v-model="row.heat" type="number" placeholder="BTU" min="0" />
                  </td>
                  <td>
                    <input v-model="row.weight" type="number" placeholder="kg" min="0" />
                  </td>
                  <td>
                    
                    <input v-model="row.dimension" type="text" placeholder="WxDxH" />
                  </td>
                  <td>
                    <select v-model="row.phase">
                      <option value="">{{ t.selectLabel }}</option>
                      <option value="1">{{ t.colPhase1 }}</option>
                      <option value="3">{{ t.colPhase3 }}</option>
                    </select>
                  </td>
                  <td>
                    <input
                      v-model="row.datasheet"
                      type="text"
                      placeholder="Enter datasheet"
                    />
                  </td>
                  <td>
                    <input
                      v-model="row.layout"
                      type="text"
                      placeholder="Enter layout"
                    />
                  </td>
                  <td>
                    <select v-model="row.powerType">
                      <option value="">{{ t.selectLabel }}</option>
                      <option value="AC">AC</option>
                      <option value="DC">DC</option>
                    </select>
                  </td>
                  <td>
                    <select v-model="row.redundant">
                      <option value="">{{ t.selectLabel }}</option>
                      <option value="Y">Y</option>
                      <option value="N">N</option>
                    </select>
                  </td>
                  <td>
                    <input v-model="row.rackId" type="text" :placeholder="t.rackPlaceholder" />
                  </td>
                  <td>
                    <input v-model="row.floor" type="text" :placeholder="t.floorPlaceholder" />
                  </td>
                  <td>
                    <input v-model="row.installDate" type="date" />
                  </td>
                  <td>
                    <input v-model="row.projectName" type="text" :placeholder="t.projectPlaceholder" />
                  </td>
                  <td>
                    <input v-model="row.user" type="text" :placeholder="t.userPlaceholder" />
                  </td>
                  <td>
                    <input v-model="row.vendor" type="text" :placeholder="t.vendorPlaceholder" />
                  </td>
                  <td class="action-buttons">
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      @click="deleteRow(index)"
                      :disabled="equipmentRows.length === 1"
                    >
                      <i class="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="button-group">
            <button type="button" class="btn btn-add" @click="addEquipmentRow">
              <i class="fas fa-plus"></i> {{ t.btnAddRow }}
            </button>
            
            <button type="button" class="btn btn-add" @click="addMultipleRows">
              <i class="fas fa-layer-group"></i> {{ t.btnAdd5Rows }}
            </button>
          </div>
        </div>

        </fieldset>

        <div class="form-actions" v-if="!readonly" v-show="!isCollapsed && !isSubmitted">
          <button type="button" class="btn btn-secondary" @click="resetForm">
            {{ t.btnReset }}
          </button>

          <button type="submit" class="btn btn-primary" :disabled="countdown > 0">
            {{ countdown > 0 ? t.btnSubmitting : (mode === 'EAS' ? (loadId ? t.btnSaveUpdate : t.btnSubmitEAS) : (loadId ? t.btnSaveUpdate : t.btnSubmit)) }}
          </button>
        </div>
      </Form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick, watch } from 'vue'
import { Form, Field, ErrorMessage, configure } from 'vee-validate'
import * as yup from 'yup'
import { useSweetAlert } from '@/composables/useSweetAlert'
import { useFormPersistence } from '@/composables/useFormPersistence'
import { easService } from '@/services/easService'
import { unifiedService } from '@/services/unifiedService'
import { usePreferenceStore } from '@/stores/preference'
import authService from '@/services/authService'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'

const _formToken = ref('')
const countdown = ref(0)

const preferenceStore = usePreferenceStore()
const router = useRouter()
const route = useRoute()

const locParam = computed(() => route.query.loc || '')

const translations = {
  en: {
    title: 'ELECTRONIC ACCESS SUBMISSION FORM (EAS)',
    subtitle: 'International Data Center Access & Equipment Installation Request',
    secRequester: 'Requester Information',
    labelRequestDate: 'Request Date',
    labelCompany: 'Company',
    labelPicName: 'PIC Name',
    labelEmail: 'Email',
    labelPhone: 'Phone Number',
    labelWorkingArea: 'Floor, Working Area',
    secActivity: 'Data Center & Activity Details',
    labelDataCenter: 'Data Center Location',
    labelActivityPeriod: 'Activity Period',
    labelStartDate: 'Start Date',
    labelEndDate: 'End Date',
    labelWorkers: 'Name of Workers',
    secEquipment: 'Equipment Details',
    colNo: 'No',
    colName: 'Equipment Name',
    colType: 'New/Existing',
    colInOut: 'In/Out',
    colRack: 'Rack ID',
    colFloor: 'Floor',
    colInstallDate: 'Install Date',
    colProject: 'Project Name',
    colUser: 'User',
    colVendor: 'Vendor',
    btnAddRow: 'Add Row',
    btnAdd5Rows: 'Add 5 Empty Rows',
    btnSubmit: 'Submit for Approval',
    btnSubmitEAS: 'Submit EAS',
    btnReset: 'Reset Form',
    btnSubmitting: 'Sending form...',
    btnLogout: 'Logout',
    valRequired: 'This field is required',
    valEmail: 'Must be a valid email',
    valPhone: 'Phone must be digits only',
    valDateOrder: 'End Date must be after Start Date',
    selectOption: 'Select Location',
    activityNote: 'Maximum activity duration is 7 days',
    workersPlaceholder: "Enter each worker's name on a new line",
    workersNote: 'Enter one name per line. Maximum 10 workers allowed.',
    instrTitle: 'Instructions',
    instrDesc: 'Add equipment details using the table below. Click "Add Row" to add new rows.',
    colPower: 'Power (W)',
    colHeat: 'Heat (BTU)',
    colWeight: 'Weight (kg)',
    colDim: 'Dimension (WxDxH) mm',
    colPhase: 'Phase 1/3',
    colPhase1: 'Phase 1',
    colPhase3: 'Phase 3',
    colData: 'Datasheet',
    colLayout: 'Layout',
    colPwrType: 'Power Type (AC/DC)',
    colRedundant: 'Redundant (Y/N)',
    colActions: 'Actions',
    selectLabel: 'Select',
    newLabel: 'New',
    existingLabel: 'Existing',
    inLabel: 'In',
    outLabel: 'Out',
    companyPlaceholder: 'Enter company name',
    picPlaceholder: 'Enter PIC name',
    emailPlaceholder: 'Enter email address',
    phonePlaceholder: 'Enter phone number',
    workingAreaPlaceholder: 'e.g. Floor 2, Server Room',
    dataCenterPlaceholder: 'Select data center location',
    equipmentPlaceholder: 'Enter equipment name',
    projectPlaceholder: 'Enter project name',
    userPlaceholder: 'Enter user name',
    vendorPlaceholder: 'Enter vendor name',
    rackPlaceholder: 'Enter Rack ID',
    floorPlaceholder: 'Enter floor (e.g. Level 1)',
    scrollHint: 'Scroll right to see more columns',
    back: 'Back',
    btnSaveUpdate: 'Save Changes',
  }
}

const t = computed(() => translations.en)

const props = defineProps({
  mode: {
    type: String,
    default: 'EAS'
  },
  ewpType: {
    type: String,
    default: ''
  },
  loadId: {
    type: [String, Number],
    default: ''
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const headerSubtitle = computed(() => {
  const displayType = props.ewpType === 'ID' ? 'ID1' : (props.ewpType === 'JC' ? 'JC1' : props.ewpType)
  if (locParam.value) {
    return `${locParam.value} (${displayType})`
  }
  if (props.ewpType) {
    return `${t.value.subtitle} (${displayType})`
  }
  return t.value.subtitle
})

configure({
  validateOnInput: true,
  validateOnBlur: true,
})

const { showSuccess, showError, showLoading, showValidationError, closeAlert } = useSweetAlert()

const schema = computed(() => yup.object({

  subjectRequest: yup.string().required(t.value.valRequired).max(255),
  requestDate: yup.string().required(t.value.valRequired),
  company: yup.string().required(t.value.valRequired),
  picName: yup.string().required(t.value.valRequired).min(3),
  email: yup.string().required(t.value.valRequired).email(t.value.valEmail),
  phone: yup.string().required(t.value.valRequired).matches(/^[0-9]+$/, t.value.valPhone),
  workingArea: yup.string().required(t.value.valRequired),
  dataCenter: yup.string().required(t.value.valRequired),
  workers: yup.string().required(t.value.valRequired),
  startDate: yup.string().required(t.value.valRequired),
  endDate: yup
    .string()
    .required(t.value.valRequired)
    .test('date-order', t.value.valDateOrder, function (value) {
      const { startDate } = this.parent
      return !startDate || !value || new Date(value) >= new Date(startDate)
    }),
}))

const formData = reactive({
  subjectRequest: '',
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
})

const emit = defineEmits(['eas-submitted'])

const isSubmitted = ref(false)
const isCollapsed = ref(false)

const formRef = ref(null)

const createEmptyRow = () => ({
  newExisting: '',
  inOut: '',
  equipmentName: '',
  power: '',
  heat: '',
  weight: '',
  dimension: '',
  phase: '',
  datasheet: '',
  layout: '',
  powerType: '',
  redundant: '',
  rackId: '',
  floor: '',
  installDate: '',
  projectName: '',
  user: '',
  vendor: '',
})

const equipmentRows = ref([createEmptyRow()])

const storageKey = 'pdg_eas_draft'

const { clearLocalStorage } = useFormPersistence(storageKey, formData, {
  debounceMs: 500,
  excludeFields: ['requestDate'],
  extraSources: {
    equipmentRows: equipmentRows
  }
})

formData._clearLocalStorage = clearLocalStorage

onMounted(() => {
  const today = new Date().toISOString().split('T')[0]
  if (!formData.requestDate) formData.requestDate = today
  if (!formData.startDate) formData.startDate = today

  if (!formData.endDate) {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 7)
    formData.endDate = endDate.toISOString().split('T')[0]
  }
  if (locParam.value) {
    const mapping = {
      'Bintaro': 'JB1 (Bintaro)',
      'Jakarta Cibitung': 'JC1 (Cibitung)',
      'Bandung': 'BD1 (Bandung)',
      'Surabaya': 'SB1 (Surabaya)',
      'Pekanbaru': 'PE1 (Pekanbaru)'
    }
    if (mapping[locParam.value]) {
      formData.dataCenter = mapping[locParam.value]
    }
  }

  fetchToken()

  if (props.loadId) {
    fetchSubmission(props.loadId)
  }
})

const goBack = () => {
  const mode = route.params.formMode || preferenceStore.mode;
  if (mode) {
    router.push({ name: 'LocationSelection', params: { formMode: mode } });
  } else {
    router.push({ name: 'SelectForm' });
  }
}

const fetchSubmission = async (id) => {
  try {
    let data;
    if (props.mode === 'EAS') {
      const { default: adminService } = await import('@/services/adminService')
      const res = await adminService.getUnifiedDetail(id)
      data = res.data.eas_data || res.data
    } else {
      const { default: adminService } = await import('@/services/adminService')
      const res = await adminService.getEASDetail(id)
      data = res.data
    }

    const toDate = (v) => v ? v.slice(0, 10) : ''

    formData.subjectRequest = data.subject_request || ''
    formData.requestDate    = toDate(data.request_date)
    formData.company        = data.company       || ''
    formData.picName        = data.pic_name      || ''
    formData.email          = data.email         || ''
    formData.phone          = data.phone         || ''
    formData.workingArea    = data.working_area  || ''
    formData.dataCenter     = data.data_center   || ''
    formData.startDate      = toDate(data.start_date)
    formData.endDate        = toDate(data.end_date)
    formData.workers        = data.workers       || ''
    
    
    const channel = data.form_source || data.form || ''
    if (channel) {
      preferenceStore.setChannel(channel)
    }

    if (data.equipment_details && Array.isArray(data.equipment_details)) {
      if (data.equipment_details.length > 0) {
        equipmentRows.value = data.equipment_details.map(e => ({
          newExisting:   e.new_existing   || e.newExisting   || '',
          inOut:         e.in_out         || e.inOut         || '',
          equipmentName: e.equipment_name || e.equipmentName || '',
          power:         e.power         || '',
          heat:          e.heat          || '',
          weight:        e.weight        || '',
          dimension:     e.dimension     || '',
          phase:         e.phase         || '',
          datasheet:     null,
          layout:        null,
          powerType:     e.power_type    || e.powerType     || '',
          redundant:     e.redundant     || '',
          rackId:        e.rack_id       || e.rackId        || '',
          floor:         e.floor         || '',
          installDate:   e.install_date  || '',
          projectName:   e.project_name  || e.projectName   || '',
          user:          e.user          || '',
          vendor:        e.vendor        || '',
        }))
      } else {
        
        equipmentRows.value = [createEmptyRow()]
      }
    }
    
    if (props.mode === 'EAS' && data) {
      isSubmitted.value = true
      isCollapsed.value = true
    }
  } catch (err) {
    console.error('Failed to fetch EAS submission', err)
  }
}

const fetchToken = async () => {
  try {
    if (props.mode === 'EAS') {
      const res = await unifiedService.getFormToken()
      if (res && res.token) _formToken.value = res.token
    } else {
      const res = await easService.getFormToken()
      if (res && res.token) _formToken.value = res.token
    }
  } catch (e) {
    console.warn('Failed to fetch form token', e)
  }
}

const startCountdown = () => {
  countdown.value = 10
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}

const addEquipmentRow = () => {
  equipmentRows.value.push(createEmptyRow())
}

const addMultipleRows = () => {
  for (let i = 0; i < 5; i++) {
    addEquipmentRow()
  }
}

const deleteRow = (index) => {
  if (equipmentRows.value.length > 1) {
    equipmentRows.value.splice(index, 1)
  } else {
    showError('Error', 'You must have at least one equipment entry.')
  }
}



const onValidSubmit = async (values) => {
  try {
    
    await fetchToken()
    
    
    if (!preferenceStore.channel) {
      const { value: source } = await Swal.fire({
        title: '',
        html: `
          <p style="margin-bottom: 25px; font-family: 'Inter', sans-serif !important; font-size: 1.3rem; color: #475569; font-weight: 400;">
            You accessed the raw link. Please select the source of this link:
          </p>
          <div style="display: flex; justify-content: center; gap: 60px; margin: 25px 0; font-family: 'Inter', sans-serif !important;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Whatsapp" checked style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fab fa-whatsapp" style="color: #25D366; font-size: 1.6rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Whatsapp</span>
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Email" style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fas fa-envelope" style="color: #ea4335; font-size: 1.4rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Email</span>
            </label>
          </div>
        `,
        icon: 'question',
        iconColor: '#eab308',
        showCancelButton: true,
        confirmButtonText: 'Continue',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#004999',
        cancelButtonColor: '#dc2626',
        reverseButtons: true,
        width: '550px',
        padding: '1.5rem 1rem',
        customClass: {
          popup: 'admin-confirm-popup',
          confirmButton: 'premium-swal-confirm-button',
          cancelButton: 'premium-swal-confirm-button'
        },
        preConfirm: () => {
          const selected = document.querySelector('input[name="source"]:checked');
          if (!selected) {
            Swal.showValidationMessage('Please select a source');
            return false;
          }
          return selected.value;
        }
      });

      if (source) {
        preferenceStore.setChannel(source);
      } else {
        return; 
      }
    }

    showLoading('Submitting EAS Form...')

    const payload = {
      _formToken: _formToken.value,
      ...values,
      form: preferenceStore.channel || '',
      equipment: equipmentRows.value,
    }

    if (props.mode === 'EAS') {
      const payloadWithoutToken = { ...payload }
      delete payloadWithoutToken._formToken

      const unifiedPayload = {
        _formToken: _formToken.value,
        mode: 'EAS',
        easData: payloadWithoutToken,
        ewpData: null
      }

      let res
      if (props.loadId) {
        res = await unifiedService.update(props.loadId, unifiedPayload)
      } else {
        res = await unifiedService.submit(unifiedPayload)
      }
      closeAlert()

      await Swal.fire({
        icon: 'success',
        title: 'EAS Submitted!',
        html: '<p>Your EAS form has been submitted. Please continue filling the <strong>EWP form</strong> below.</p>',
        confirmButtonColor: '#004999',
        confirmButtonText: 'Continue to EWP',
      })

      isSubmitted.value = true
      isCollapsed.value = true
      const groupRef = res?.data?.public_id || res?.data?.group_ref || props.loadId || ''
      emit('eas-submitted', { groupRef, easData: { ...payload } })
      return
    }

    if (props.loadId) {
      await easService.update(props.loadId, payload)
    } else {
      await easService.submit(payload)
    }

    closeAlert()
    showSuccess('EAS Form Submitted Successfully!')
    isSubmitted.value = true
    
    if (formData._clearLocalStorage) {
      formData._clearLocalStorage()
    }

    const groupRef = props.loadId || ''
    emit('eas-submitted', { groupRef, easData: { ...payload } })
    
    resetForm()
    const result = await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'EAS Form has been successfully submitted.',
      showDenyButton: true,
      confirmButtonText: 'Dashboard',
      denyButtonText: 'Home Page',
      confirmButtonColor: '#004999',
      denyButtonColor: '#28a745',
      allowOutsideClick: false
    })

    if (formData._clearLocalStorage) {
      formData._clearLocalStorage()
    }
    
    preferenceStore.clearChannel()

    if (result.isConfirmed) {
      router.push('/visitor/submissions')
    } else {
      router.push('/type-form')
    }

  } catch (error) {
    closeAlert()
    console.error(error)
    const errorMsg = error.formattedMessage || 'Failed to submit form'
    await showError('Submission Failed', errorMsg)
  }
}

const resetForm = () => {
  const today = new Date().toISOString().split('T')[0]

  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)

  const nextWeekStr = nextWeek.toISOString().split('T')[0]

  const emptyFormData = {
    requestDate:    today,
    company:        '',
    picName:        '',
    email:          '',
    phone:          '',
    workingArea:    '',
    dataCenter:     '',
    workers:        '',
    startDate:      today,
    endDate:        nextWeekStr,
  }

  Object.assign(formData, emptyFormData)

  equipmentRows.value = [createEmptyRow()]

  if (formRef.value) {
    formRef.value.resetForm({ values: emptyFormData })

    const formEl = document.querySelector('.eas-form-element')
    if (formEl) formEl.reset()
  }

  if (formData._clearLocalStorage) {
    formData._clearLocalStorage()
  }

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const getFormData = () => {
  
  return {
    form: preferenceStore.channel || '',
    requestDate: formData.requestDate,
    company: formData.company,
    picName: formData.picName,
    email: formData.email,
    phone: formData.phone,
    workingArea: formData.workingArea,
    dataCenter: formData.dataCenter,
    startDate: formData.startDate,
    endDate: formData.endDate,
    workers: formData.workers,
    subjectRequest: formData.subjectRequest,
    equipment: equipmentRows.value.map(row => ({
      newExisting:   row.newExisting,
      inOut:         row.inOut,
      equipmentName: row.equipmentName,
      power:         row.power || null,
      heat:          row.heat || null,
      weight:        row.weight || null,
      dimension:     row.dimension || '',
      phase:         row.phase || '',
      datasheet:     row.datasheet || '',
      layout:        row.layout || '',
      powerType:     row.powerType || '',
      redundant:     row.redundant || '',
      rackId:        row.rackId || '',
      floor:         row.floor || '',
      installDate:   row.installDate || '',
      projectName:   row.projectName || '',
      user:          row.user || '',
      vendor:        row.vendor || '',
    })),
  }
}

const onInvalidSubmit = () => {
  showValidationError('Validation Error', 'Please complete your data in the form')

  setTimeout(() => {
    const errorElement = document.querySelector('.error-text, .is-invalid')
    if (errorElement) {
      errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const input = errorElement.parentElement.querySelector('input, select, textarea')
      if (input) input.focus()
    }
  }, 100)
}

const validate = async () => {
  if (!formRef.value) return { valid: false, errors: {} }
  const result = await formRef.value.validate()
  if (!result.valid) {
    onInvalidSubmit({ errors: result.errors })
  }
  return result
}

defineExpose({
  getFormData,
  validate,
  resetForm,
  onValidSubmit,
  formData
})

const handleLogout = async () => {
  const result = await  Swal.fire({
    title: '',
    html: `<div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400; margin-top: 10px;">Are you sure you want to logout?</div>`,
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonColor: '#004999',
    cancelButtonColor: '#dc2626',
    confirmButtonText: 'Logout',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    width: '550px',
    padding: '1.5rem 1rem',
    customClass: {
      popup: 'admin-confirm-popup',
      confirmButton: 'premium-swal-confirm-button',
      cancelButton: 'premium-swal-confirm-button'
    }
  })

  if (result.isConfirmed) {
    showLoading('Logging out...')
    await new Promise(resolve => setTimeout(resolve, 800))
    closeAlert()
    authService.logout()
    router.push('/')
  }
}
</script>

<style scoped>

.eas-wrapper {
  width: 100%;
  position: relative; 
}

@media (max-width: 768px) {
  .eas-wrapper {
    background-color: #ffffff;
    border: 1.2px solid rgba(0, 0, 0, 0.08) !important;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05) !important;
    width: 100% !important;
    max-width: none;
    margin: 0 auto;
    overflow: hidden;
  }
}

.btn-back-header {
  position: fixed !important; 
  top: 25px; 
  left: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5c518;
  color: #1a1a1a;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(245, 197, 24, 0.4);
  transition: all 0.2s ease;
  z-index: 20000 !important;
}

.btn-back-header:hover {
  background: #e0b200;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(245, 197, 24, 0.5);
}

@media (max-width: 768px) {
  .btn-back-header {
    padding: 6px 10px;
    font-size: 0.75rem;
    gap: 6px;
    border-radius: 6px;
    top: 12px;
    left: 12px;
  }
}



.submitted-banner {
  background-color: #e6fcf5;
  border: 1px solid #c3fae8;
  border-radius: 8px;
  padding: 14px 20px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #0c8599;
  box-shadow: 0 4px 12px rgba(12, 133, 153, 0.08);
}

.banner-title {
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.98rem;
}

.banner-title i {
  font-size: 1.25rem;
  color: #0c8599;
}

.btn-toggle-view {
  background: #fff;
  border: 1px solid #dee2e6;
  color: #495057;
  padding: 7px 14px;
  border-radius: 6px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.btn-toggle-view:hover {
  background: #f8f9fa;
  border-color: #adb5bd;
  color: #212529;
}

.details-btn {
  background-color: #ebfbee !important;
  color: #099268 !important;
  border: 1px solid #c3fae8 !important;
}

.details-btn:hover {
  background-color: #d3f9d8 !important;
}
.eas-wrapper {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  overflow-x: clip;  
  overflow-y: visible;
  border: 1px solid #d1d9e6;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.header {
  background: linear-gradient(135deg, #0056b3 0%, #003d82 100%);
  color: white;
  padding: 25px 30px;
  text-align: center;
  border-bottom: 5px solid #ffcc00;
  position: relative;
  
  border-radius: 8px 8px 0 0;
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.logo-img {
  height: 60px;
  width: auto;
  object-fit: contain;
}

.header h1 {
  font-size: 28px;
  margin-bottom: 5px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 0.95rem;
  opacity: 0.9;
}

.form-container {
  padding: 30px;
}

.form-section {
  margin-bottom: 0;
  padding-bottom: 5px;
  border-bottom: 1px solid #f1f5f9;
}

.form-section:last-of-type {
  border-bottom: none;
}

.form-section-compact {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.section-title {
  font-size: 1.3rem;
  color: #0056b3;
  margin-bottom: 8px;
  padding-bottom: 2px;
  border-bottom: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  font-weight: 600;
}

.section-title-sm {
  font-size: 1.15rem;
  margin-bottom: 12px;
}

.section-title i {
  margin-right: 10px;
  background: #eef5ff;
  padding: 8px;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0056b3;
  flex-shrink: 0;
}

.section-title-sm {
  font-size: 1.3rem !important;
  margin-bottom: 15px !important;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -10px 5px;
}

.form-group {
  flex: 1 1 0%;
  padding: 0 10px;
  margin-bottom: 10px;
  min-width: 0;
}

.form-group.full-width {
  flex: 1 1 100%;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #444;
  font-size: 0.95rem;
}

.required::after {
  content: ' *';
  color: #e53935;
}

input,
textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: all 0.3s;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  box-sizing: border-box;
}

select {
  width: 100%;
  padding: 8px 12px;
  padding-right: 35px; 
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1.05rem;
  transition: all 0.3s;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  box-sizing: border-box;
  height: 40px;
  appearance: none; 
  cursor: pointer;
  background-color: #fff;
  color: #444;
  
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23444' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 14px;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #0056b3;
  box-shadow: 0 0 0 2px rgba(0, 86, 179, 0.2);
}

.equipment-table td select {
  height: 36px;
  padding: 6px 8px;
  font-size: 0.85rem;
  min-width: 90px;
}

.table-scroll-hint {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 6px;
}

.table-scroll-hint span {
  font-size: 0.8rem;
  color: #0056b3;
  background: #eef5ff;
  border: 1px solid #c5d7f0;
  border-radius: 20px;
  padding: 4px 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  animation: hint-pulse 2s ease-in-out 3;
}

@keyframes hint-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.table-container {
  display: block;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  border: 1px solid #c5d7f0;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 12px rgba(0, 86, 179, 0.1);
  padding-bottom: 12px;
  margin-bottom: 20px;
}

.table-container::-webkit-scrollbar {
  height: 12px;
  width: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #bfbfbf;
  border-radius: 10px;
  border: 3px solid #f1f5f9;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #b1b1b1;
}


* {
  scrollbar-width: thin;
  scrollbar-color: #a8a8a8 #f1f5f9;
}



.equipment-table {
  width: 100%;
  min-width: 1800px;
  border-collapse: collapse;
}

.equipment-table th,
.equipment-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #e8edf5;
  text-align: left;
  vertical-align: middle;
}

.equipment-table th {
  background-color: #eef3fb;
  font-weight: 700;
  color: #0056b3;
  white-space: nowrap;
  font-size: 0.82rem;
  letter-spacing: 0.02em;
  position: sticky;
  top: 0;
  border-bottom: 2px solid #c5d7f0;
}

.equipment-table td input,
.equipment-table td select {
  min-width: 110px;
  font-size: 0.88rem;
  padding: 8px 10px;
}

.equipment-table td input[type="text"] {
  min-width: 140px;
  font-size: 0.88rem;
}

.equipment-table tbody tr:hover {
  background-color: #f4f8ff;
}

.equipment-table tbody tr:nth-child(even) {
  background-color: #fafcff;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 12px 28px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 1.1rem;
}

.btn-primary {
  background-color: #28a745;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #145c22;
}

.btn-secondary {
  background-color: #eab308;
  color: white;
  border: none;
}

.btn-secondary:hover {
  background-color: #ca8a04 !important;
  box-shadow: 0 4px 12px rgba(234, 179, 8, 0.3);
}

.btn-danger {
  background-color: #dc3545;
  color: white;
  padding: 8px 12px;
  font-size: 0.85rem;
}

.btn-add {
  background-color: #28a745;
  color: white;
  margin-top: 15px;
}

.button-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  margin-top: 15px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
}

.highlight {
  background-color: #f8faff;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.info-text {
  font-size: 0.85rem;
  color: #64748b;
  margin-top: 5px;
}

.error-text {
  color: #e53935;
  font-size: 0.85rem;
  margin-top: 4px;
  display: block;
}

.row-number {
  text-align: center;
  font-weight: 600;
  color: #0056b3;
  min-width: 30px;
}

@media (max-width: 768px) {
  .form-container {
    padding: 15px;
  }
  .header h1 {
    font-size: 1.15rem !important;
    padding: 0 45px;
  }
  .header-subtitle {
    font-size: 0.8rem !important;
    padding: 0 10px;
  }
  .logo-img {
    height: 45px;
  }
  .section-title {
    font-size: 1rem !important; 
    padding-bottom: 5px;
    margin-top: 20px !important;
  }
  .section-title i {
    width: 25px;
    height: 25px;
    font-size: 0.8rem;
    margin-right: 8px;
  }
  .form-group label {
    font-size: 0.8rem !important; 
    margin-bottom: 4px;
  }
  input,
  select,
  textarea {
    font-size: 0.85rem !important; 
    padding: 10px 12px !important;
  }
  .form-row {
    flex-direction: column;
    margin: 0;
  }
  .form-group {
    flex: 1 0 100%;
    padding: 0;
    min-width: 0;
    margin-bottom: 15px !important;
  }
  .button-group {
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .btn-add {
    padding: 6px 14px !important;
    font-size: 0.8rem !important;
  }
  .button-group .btn {
    flex: 1;
    font-size: 0.8rem;
    padding: 10px 5px;
  }
  .form-actions {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 20px;
    margin-top: 20px;
  }
  .form-actions .btn {
    flex: none !important;
    width: auto !important;
    font-size: 0.85rem;
    padding: 10px 20px;
    white-space: nowrap;
    border-radius: 8px;
  }

  .floating-nav {
    bottom: 80px;
    right: 15px;
    gap: 10px;
  }
  .nav-btn {
    width: 38px;
    height: 38px;
    font-size: 16px;
  }
}

.phone-guidance {
  font-size: 0.8rem;
  color: #6c757d;
  font-weight: 500;
  margin-left: 5px;
}

.ex-thin {
  font-weight: 300;
  color: #999;
}
.banner-actions {
  display: flex;
  gap: 10px;
}

.edit-btn {
  background-color: #e7f5ff !important;
  color: #1c7ed6 !important;
  border: 1px solid #a5d8ff !important;
}

.edit-btn:hover {
  background-color: #d0ebff !important;
}

@media (max-width: 768px) {
  .submitted-banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .banner-actions {
    width: 100%;
    margin-top: 15px; 
    display: flex;
    justify-content: flex-start !important; 
    gap: 12px !important;
  }
  
  .banner-title {
    font-weight: 500 !important;
  }
  
  .btn-toggle-view {
    font-weight: 500 !important;
  }

  .highlight p {
    font-size: 0.75rem !important;
    line-height: 1.4;
  }
}
</style>