import { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { Activity, Search, MapPin, Phone, Globe, PlusCircle, ShieldCheck, LogIn, LogOut, HeartPulse, Building2, Menu, X } from 'lucide-react'

type Region = { id: number; code: string; name_ar: string; name_en: string }
type Facility = {
  id: string; region_id: number; name_ar: string; name_en: string; facility_type: string
  district: string | null; locality: string | null; address_ar: string | null; address_en: string | null
  phone: string | null; whatsapp: string | null; website: string | null; services_ar: string | null; services_en: string | null; working_hours: string | null; description_ar: string | null; description_en: string | null; status: string
}
const types = ['hospital', 'clinic', 'pharmacy', 'laboratory', 'home_care', 'blood_service', 'other']
type ProviderApplication = { user_id: string; email: string; status: 'pending' | 'approved' | 'rejected'; requested_at: string; provider_type?: string | null; organization_name?: string | null; region_id?: number | null; locality?: string | null; contact_phone?: string | null; applicant_note?: string | null }
type SupportRequest = { id: string; user_id: string; region_id: number | null; request_type: string; contact_phone: string | null; locality: string | null; details: string; status: 'received' | 'in_review' | 'referred' | 'closed'; created_at: string }
type Branch = { id: string; facility_id: string; name_ar: string; name_en: string | null; locality: string | null; address_ar: string | null; address_en: string | null; phone: string | null; working_hours: string | null; status: 'pending' | 'approved' | 'rejected' }
type Staff = { id: string; facility_id: string; branch_id: string | null; user_id: string; email: string; role: 'branch_manager' | 'receptionist' | 'accountant' | 'staff'; status: 'active' | 'suspended' }
const copy = {
  ar: {
    home: 'الرئيسية', directory: 'الدليل الصحي', provider: 'مقدمو الخدمات', admin: 'الإدارة',
    title: 'الرعاية الصحية أقرب إليك', subtitle: 'دليل مجتمعي يساعدك في الوصول إلى الخدمات والمرافق الصحية في ولايات دارفور.',
    search: 'ابحث باسم المرفق أو المنطقة أو المحلية', allRegions: 'كل ولايات دارفور', allTypes: 'كل أنواع المرافق',
    explore: 'استكشف الدليل', listed: 'مرفق صحي معتمد', regions: 'ولايات دارفور', community: 'منصة مجتمعية',
    directoryTitle: 'الدليل الصحي', empty: 'لا توجد مرافق منشورة بعد. نعمل على بناء دليل موثوق بمشاركة المجتمع.',
    login: 'دخول / تسجيل', email: 'البريد الإلكتروني', password: 'كلمة المرور', signIn: 'دخول', signUp: 'إنشاء حساب', otp: 'رمز التحقق المكوّن من 6 أرقام', sendOtp: 'إرسال رمز التحقق', verifyOtp: 'تأكيد الرمز والدخول', resendOtp: 'إرسال رمز جديد',
    logout: 'خروج', submit: 'إضافة مرفق صحي', nameAr: 'اسم المرفق بالعربية', nameEn: 'اسم المرفق بالإنجليزية',
    region: 'الولاية', type: 'نوع المرفق', locality: 'المحلية', district: 'الحي / المنطقة',
    phone: 'رقم الهاتف', addressAr: 'العنوان بالعربية', addressEn: 'العنوان بالإنجليزية',
    descAr: 'وصف الخدمة بالعربية', descEn: 'وصف الخدمة بالإنجليزية', send: 'إرسال للمراجعة',
    pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض', myRequests: 'طلباتي',
    review: 'مراجعة الطلبات', note: 'ملاحظة المراجع', approve: 'اعتماد', reject: 'رفض',
    noAccount: 'سجّل الدخول لإرسال طلب أو متابعة مرافقك.', safety: 'المعلومات يقدمها المجتمع، ولا تظهر المرافق للعامة إلا بعد مراجعتها واعتمادها.',
    setup: 'الاتصال بقاعدة البيانات غير مكتمل. أضف بيانات Supabase في ملف .env المحلي.',
    loading: 'جارٍ التحميل…', language: 'English', call: 'اتصال', all: 'الكل',
    staff: 'الموظفون والصلاحيات', addStaff: 'إضافة موظف', staffEmail: 'بريد الموظف الإلكتروني', staffRole: 'الصلاحية', branchScope: 'الفرع (اختياري)', branchManager: 'مدير فرع', receptionist: 'استقبال', accountant: 'محاسب', staffMember: 'موظف', suspend: 'إيقاف', activate: 'تفعيل', active: 'نشط', suspended: 'موقوف', staffAdded: 'تمت إضافة الموظف للصلاحيات.', branches: 'الفروع', addBranch: 'إضافة فرع', branchName: 'اسم الفرع', branchNameEn: 'اسم الفرع بالإنجليزية', branchAddress: 'عنوان الفرع', branchPhone: 'هاتف الفرع', branchHours: 'ساعات عمل الفرع', branchReview: 'مراجعة الفروع',
    manage: 'إدارة مؤسساتي', edit: 'تعديل البيانات', saveChanges: 'حفظ التعديلات وإرسالها للمراجعة', servicesAr: 'الخدمات المقدمة بالعربية', servicesEn: 'الخدمات المقدمة بالإنجليزية', hours: 'ساعات العمل', whatsapp: 'واتساب', website: 'الموقع الإلكتروني', editHint: 'عند تعديل بيانات مؤسسة معتمدة، ستعود للمراجعة قبل ظهور التحديثات للعامة.',
    support: 'طلب مساعدة صحية', requestType: 'نوع المساعدة', medical_guidance: 'إرشاد صحي عام', medicine_access: 'الحصول على دواء', facility_referral: 'الإحالة إلى مرفق صحي', transport: 'مساعدة في النقل', details: 'اشرح طلبك باختصار', sendSupport: 'إرسال طلب المساعدة', mySupport: 'طلبات المساعدة الخاصة بي', supportQueue: 'طلبات المساعدة المجتمعية', received: 'تم الاستلام', in_review: 'قيد المتابعة', referred: 'تمت الإحالة', closed: 'مغلق',
    hospital: 'مستشفى', clinic: 'عيادة', pharmacy: 'صيدلية', laboratory: 'مختبر', home_care: 'رعاية منزلية', blood_service: 'خدمات الدم', other: 'أخرى', providerType: 'نوع مقدم الخدمة', organizationName: 'اسم المؤسسة / مقدم الخدمة', contactPhone: 'رقم التواصل', applicantNote: 'نبذة عن الخدمات', chooseProviderType: 'اختر نوع الخدمة', doctor: 'طبيب / ممارس صحي'
  },
  en: {
    home: 'Home', directory: 'Health directory', provider: 'Providers', admin: 'Admin',
    title: 'Healthcare, closer to you', subtitle: 'A community-powered directory connecting people to health facilities and services across Darfur.',
    search: 'Search facility, region or locality', allRegions: 'All Darfur states', allTypes: 'All facility types',
    explore: 'Explore directory', listed: 'Approved facilities', regions: 'Darfur states', community: 'Community platform',
    directoryTitle: 'Health directory', empty: 'No facilities have been published yet. We are building a trusted community directory.',
    login: 'Sign in / Register', email: 'Email address', password: 'Password', signIn: 'Sign in', signUp: 'Create account', otp: '6-digit verification code', sendOtp: 'Send verification code', verifyOtp: 'Verify code and sign in', resendOtp: 'Send a new code',
    logout: 'Sign out', submit: 'Add a health facility', nameAr: 'Facility name (Arabic)', nameEn: 'Facility name (English)',
    region: 'State', type: 'Facility type', locality: 'Locality', district: 'District / Area',
    phone: 'Phone number', addressAr: 'Address (Arabic)', addressEn: 'Address (English)',
    descAr: 'Service description (Arabic)', descEn: 'Service description (English)', send: 'Submit for review',
    pending: 'Pending review', approved: 'Approved', rejected: 'Rejected', myRequests: 'My submissions',
    review: 'Review submissions', note: 'Review note', approve: 'Approve', reject: 'Reject',
    noAccount: 'Sign in to submit or manage your facilities.', safety: 'Information is community-submitted. Facilities appear publicly only after review and approval.',
    setup: 'Database connection is not configured. Add Supabase settings to your local .env file.',
    loading: 'Loading…', language: 'العربية', call: 'Call', all: 'All',
    staff: 'Staff and permissions', addStaff: 'Add staff member', staffEmail: 'Staff email address', staffRole: 'Role', branchScope: 'Branch (optional)', branchManager: 'Branch manager', receptionist: 'Receptionist', accountant: 'Accountant', staffMember: 'Staff member', suspend: 'Suspend', activate: 'Activate', active: 'Active', suspended: 'Suspended', staffAdded: 'Staff access updated.', branches: 'Branches', addBranch: 'Add branch', branchName: 'Branch name', branchNameEn: 'Branch name (English)', branchAddress: 'Branch address', branchPhone: 'Branch phone', branchHours: 'Branch working hours', branchReview: 'Branch approvals',
    manage: 'Manage my facilities', edit: 'Edit details', saveChanges: 'Save changes and submit for review', servicesAr: 'Services offered (Arabic)', servicesEn: 'Services offered (English)', hours: 'Working hours', whatsapp: 'WhatsApp', website: 'Website', editHint: 'Changes to an approved facility are reviewed before the updated listing becomes public.',
    support: 'Health support request', requestType: 'Type of support', medical_guidance: 'General health guidance', medicine_access: 'Medicine access', facility_referral: 'Facility referral', transport: 'Transport assistance', details: 'Briefly describe your request', sendSupport: 'Send support request', mySupport: 'My support requests', supportQueue: 'Community support requests', received: 'Received', in_review: 'In review', referred: 'Referred', closed: 'Closed',
    hospital: 'Hospital', clinic: 'Clinic', pharmacy: 'Pharmacy', laboratory: 'Laboratory', home_care: 'Home care', blood_service: 'Blood service', other: 'Other', providerType: 'Provider type', organizationName: 'Organization / provider name', contactPhone: 'Contact phone', applicantNote: 'Brief service description', chooseProviderType: 'Choose service type', doctor: 'Doctor / health professional'
  }
}
export default function App() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar')
  const t = copy[lang]
  const [page, setPage] = useState<'home' | 'directory' | 'provider' | 'admin' | 'support'>('home')
  const [regions, setRegions] = useState<Region[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [mine, setMine] = useState<Facility[]>([])
  const [pending, setPending] = useState<Facility[]>([])
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [regionFilter, setRegionFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [message, setMessage] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [providerApplication, setProviderApplication] = useState<ProviderApplication | null>(null)
  const [providerQueue, setProviderQueue] = useState<ProviderApplication[]>([])
  const [mySupport, setMySupport] = useState<SupportRequest[]>([])
  const [supportQueue, setSupportQueue] = useState<SupportRequest[]>([])
  const [mobileMenu, setMobileMenu] = useState(false)
  const [editingFacility, setEditingFacility] = useState<string | null>(null)
  const [branches, setBranches] = useState<Branch[]>([])
  const [allBranches, setAllBranches] = useState<Branch[]>([])
  const [staffRows, setStaffRows] = useState<Staff[]>([])

  async function refresh() {
    if (!supabase) { setLoading(false); return }
    const [{ data: rs }, { data: fs }] = await Promise.all([
      supabase.from('darfur_regions').select('*').order('id'),
      supabase.from('health_facilities').select('*').eq('status', 'approved').order('name_ar')
    ])
    setRegions(rs || [])
    setFacilities(fs || [])
    setLoading(false)
  }
  async function loadPrivate(currentUser: any) {
    if (!supabase || !currentUser) { setMine([]); setPending([]); setProviderApplication(null); setProviderQueue([]); setMySupport([]); setSupportQueue([]); setIsAdmin(false); return }
    const [{ data: own }, { data: role }, { data: provider }, { data: support }] = await Promise.all([
      supabase.from('health_facilities').select('*').eq('owner_id', currentUser.id).order('created_at', { ascending: false }),
      supabase.from('admin_roles').select('user_id').eq('user_id', currentUser.id).maybeSingle(),
      supabase.from('provider_applications').select('*').eq('user_id', currentUser.id).maybeSingle(),
      supabase.from('health_support_requests').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false })
    ])
    setMine(own || [])
    const ownedIds = (own || []).map((f: Facility) => f.id)
    const { data: ownBranches } = ownedIds.length ? await supabase.from('facility_branches').select('*').in('facility_id', ownedIds).order('created_at', { ascending: false }) : { data: [] as Branch[] }
    const { data: ownStaff } = ownedIds.length ? await supabase.from('facility_staff').select('*').in('facility_id', ownedIds).order('created_at', { ascending: false }) : { data: [] as Staff[] }
    setBranches(ownBranches || [])
    setStaffRows(ownStaff || [])
    setProviderApplication(provider || null)
    setMySupport(support || [])
    setIsAdmin(Boolean(role))
    if (role) {
      const [{ data }, { data: applicants }, { data: requests }, { data: branchRows }] = await Promise.all([
        supabase.from('health_facilities').select('*').order('created_at', { ascending: false }),
        supabase.from('provider_applications').select('*').eq('status', 'pending').order('requested_at'),
        supabase.from('health_support_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('facility_branches').select('*').order('created_at', { ascending: false })
      ])
      setPending(data || [])
      setProviderQueue(applicants || [])
      setSupportQueue(requests || [])
      setAllBranches(branchRows || [])
    } else { setPending([]); setProviderQueue([]); setSupportQueue([]); setAllBranches([]) }
  }
  useEffect(() => {
    refresh()
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null)
      loadPrivate(data.session?.user || null)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null
      setUser(nextUser)
      // Defer database work until the Supabase auth callback releases its internal lock.
      window.setTimeout(() => { void loadPrivate(nextUser) }, 0)
    })
    return () => listener.subscription.unsubscribe()
  }, [])
  const filtered = useMemo(() => facilities.filter(f => {
    const text = [f.name_ar, f.name_en, f.locality, f.district, f.address_ar, f.address_en, f.phone, f.description_ar, f.description_en].filter(Boolean).join(' ').toLowerCase()
    return (!query || text.includes(query.toLowerCase())) &&
      (!regionFilter || String(f.region_id) === regionFilter) &&
      (!typeFilter || f.facility_type === typeFilter)
  }), [facilities, query, regionFilter, typeFilter])
  async function requestProviderAccess(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || !user) return
    const form = e.currentTarget
    const d = new FormData(form)
    const application = { provider_type: d.get('provider_type'), organization_name: String(d.get('organization_name') || '').trim(), region_id: Number(d.get('region_id')), locality: String(d.get('locality') || '').trim(), contact_phone: String(d.get('contact_phone') || '').trim(), applicant_note: String(d.get('applicant_note') || '').trim() }
    const { error } = providerApplication?.status === 'pending'
      ? await supabase.from('provider_applications').update(application).eq('user_id', user.id).eq('status', 'pending')
      : await supabase.from('provider_applications').insert({ ...application, user_id: user.id, email: user.email, status: 'pending' })
    setMessage(error ? error.message : (lang === 'ar' ? 'تم إرسال طلب صفة مقدم خدمة إلى المدير.' : 'Provider access request sent to the administrator.'))
    if (!error) { form.reset(); loadPrivate(user) }
  }
  async function reviewProviderAccess(id: string, action: 'approved' | 'rejected') {
    if (!supabase || !user) return
    const application = providerQueue.find(item => item.user_id === id)
    if (action === 'approved' && (!application?.provider_type || !application.organization_name?.trim() || !application.region_id || !application.locality?.trim() || !application.contact_phone?.trim())) {
      setMessage(lang === 'ar' ? 'لا يمكن اعتماد الطلب قبل اكتمال نوع الخدمة واسم المؤسسة والولاية والمحلية ورقم التواصل.' : 'Complete provider type, organization, state, locality and contact phone before approval.')
      return
    }
    const { error } = await supabase.from('provider_applications').update({ status: action, reviewed_at: new Date().toISOString(), reviewed_by: user.id }).eq('user_id', id)
    setMessage(error ? error.message : (lang === 'ar' ? 'تم تحديث طلب مقدم الخدمة.' : 'Provider application updated.'))
    if (!error) loadPrivate(user)
  }
  async function authenticate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') || '').trim()
    if (!otpSent) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true }
      })
      setMessage(error?.message || (lang === 'ar' ? 'أرسلنا رمز التحقق إلى بريدك الإلكتروني. افحص الوارد والرسائل غير المرغوب فيها.' : 'A verification code was sent to your email. Check your inbox and spam folder.'))
      if (!error) setOtpSent(true)
      return
    }
    const token = String(data.get('token') || '').trim()
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
    setMessage(error?.message || (lang === 'ar' ? 'تم التحقق وتسجيل الدخول بنجاح.' : 'Verification successful. You are signed in.'))
    if (!error) setOtpSent(false)
  }
  async function signInWithGoogle() {
    if (!supabase) return
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (error) setMessage(error.message)
  }
  async function submitFacility(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!supabase || !user || (!isAdmin && providerApplication?.status !== 'approved')) { setMessage(lang === 'ar' ? 'يجب موافقة المدير على حساب مقدم الخدمة أولاً.' : 'Administrator approval is required before submitting facilities.'); return }
    const form = e.currentTarget
    const d = new FormData(form)
    const payload = {
      owner_id: user.id, region_id: Number(d.get('region_id')), name_ar: d.get('name_ar'), name_en: d.get('name_en'),
      facility_type: d.get('facility_type'), locality: d.get('locality'), district: d.get('district'),
      phone: d.get('phone'), address_ar: d.get('address_ar'), address_en: d.get('address_en'),
      description_ar: d.get('description_ar'), description_en: d.get('description_en'), status: 'pending'
    }
    const { error } = await supabase.from('health_facilities').insert(payload)
    setMessage(error?.message || (lang === 'ar' ? 'تم إرسال الطلب للمراجعة.' : 'Submission sent for review.'))
    if (!error) { form.reset(); loadPrivate(user) }
  }
  async function addBranch(e: React.FormEvent<HTMLFormElement>, facilityId: string) {
    e.preventDefault()
    if (!supabase || !user) return
    const form = e.currentTarget
    const d = new FormData(form)
    const { error } = await supabase.from('facility_branches').insert({ facility_id: facilityId, name_ar: d.get('name_ar'), name_en: d.get('name_en'), locality: d.get('locality'), address_ar: d.get('address_ar'), phone: d.get('phone'), working_hours: d.get('working_hours'), status: 'pending' })
    setMessage(error?.message || (lang === 'ar' ? 'تم إرسال الفرع للمراجعة.' : 'Branch submitted for review.'))
    if (!error) { form.reset(); loadPrivate(user) }
  }
  async function reviewBranch(id: string, status: 'approved' | 'rejected') {
    if (!supabase) return
    const { error } = await supabase.from('facility_branches').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    setMessage(error?.message || (lang === 'ar' ? 'تم تحديث حالة الفرع.' : 'Branch status updated.'))
    if (!error) loadPrivate(user)
  }
  async function addStaff(e: React.FormEvent<HTMLFormElement>, facilityId: string) {
    e.preventDefault()
    if (!supabase) return
    const form = e.currentTarget
    const d = new FormData(form)
    const { error } = await supabase.rpc('add_facility_staff', { p_facility_id: facilityId, p_email: d.get('email'), p_role: d.get('role'), p_branch_id: d.get('branch_id') || null })
    setMessage(error?.message || (lang === 'ar' ? 'تمت إضافة الموظف للصلاحيات.' : 'Staff member added.'))
    if (!error) { form.reset(); await loadPrivate(user) }
  }
  async function setStaffStatus(id: string, status: 'active' | 'suspended') {
    if (!supabase) return
    const { error } = await supabase.rpc('set_facility_staff_status', { p_staff_id: id, p_status: status })
    setMessage(error?.message || (lang === 'ar' ? 'تم تحديث صلاحية الموظف.' : 'Staff access updated.'))
    if (!error) loadPrivate(user)
  }
  async function updateOwnedFacility(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault()
    if (!supabase || !user) return
    const form = e.currentTarget
    const d = new FormData(form)
    const { error } = await supabase.rpc('update_provider_facility', {
      p_facility_id: id, p_name_ar: d.get('name_ar'), p_name_en: d.get('name_en'), p_facility_type: d.get('facility_type'),
      p_locality: d.get('locality'), p_district: d.get('district'), p_phone: d.get('phone'), p_whatsapp: d.get('whatsapp'), p_website: d.get('website'),
      p_address_ar: d.get('address_ar'), p_address_en: d.get('address_en'), p_description_ar: d.get('description_ar'), p_description_en: d.get('description_en'),
      p_services_ar: d.get('services_ar'), p_services_en: d.get('services_en'), p_working_hours: d.get('working_hours')
    })
    setMessage(error?.message || (lang === 'ar' ? 'تم حفظ التعديلات وإرسال المؤسسة للمراجعة.' : 'Changes saved and submitted for review.'))
    if (!error) { setEditingFacility(null); await loadPrivate(user); await refresh() }
  }
  async function submitSupport(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || !user) { setMessage(lang === 'ar' ? 'سجّل الدخول أولاً لإرسال طلب المساعدة.' : 'Please sign in before sending a support request.'); return }
    const form = e.currentTarget
    const d = new FormData(form)
    const { error } = await supabase.from('health_support_requests').insert({ user_id: user.id, region_id: d.get('region_id') ? Number(d.get('region_id')) : null, request_type: d.get('request_type'), contact_phone: d.get('contact_phone'), locality: d.get('locality'), details: d.get('details'), status: 'received' })
    setMessage(error?.message || (lang === 'ar' ? 'وصل طلبك. سيقوم فريق المنصة بمراجعته.' : 'Your request has been received for review.'))
    if (!error) { form.reset(); loadPrivate(user) }
  }
  async function updateSupportStatus(id: string, status: SupportRequest['status']) {
    if (!supabase) return
    const { error } = await supabase.from('health_support_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    setMessage(error?.message || (lang === 'ar' ? 'تم تحديث حالة طلب المساعدة.' : 'Support request status updated.'))
    if (!error) loadPrivate(user)
  }
  async function reviewFacility(id: string, action: 'approved' | 'rejected', note: string) {
    if (!supabase) return
    const { error } = await supabase.rpc('review_health_facility', { p_facility_id: id, p_action: action, p_note: note })
    setMessage(error?.message || (lang === 'ar' ? 'تم تحديث حالة الطلب.' : 'Submission status updated.'))
    if (!error) { refresh(); loadPrivate(user) }
  }
  const regionName = (id: number) => {
    const r = regions.find(x => x.id === id)
    return r ? (lang === 'ar' ? r.name_ar : r.name_en) : ''
  }
  const nav = (target: typeof page, label: string) => <button className={page === target ? 'nav-link active' : 'nav-link'} onClick={() => { setPage(target); setMobileMenu(false) }}>{label}</button>
  return <div className="app" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="topbar"><a className="brand" onClick={() => setPage('home')}><span className="brand-icon"><HeartPulse size={24}/></span><span>DARFUR <b>HEALTH</b><small>صحة دارفور</small></span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>{nav('home', t.home)}{nav('directory', t.directory)}{nav('support', t.support)}{nav('provider', t.provider)}{isAdmin && nav('admin', t.admin)}</nav>
      <div className="header-actions"><button className="language" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Globe size={17}/>{t.language}</button>{user ? <button className="icon-button" title={t.logout} onClick={() => supabase?.auth.signOut()}><LogOut size={19}/></button> : <button className="login-button" onClick={() => setPage('provider')}><LogIn size={17}/>{t.login}</button>}<button className="icon-button menu-button" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>
    {!isSupabaseConfigured && <div className="notice">{t.setup}</div>}
    {message && <div className="notice" role="status">{message}<button onClick={() => setMessage('')}>×</button></div>}
    {page === 'home' && <><section className="hero"><div className="hero-content"><span className="eyebrow"><Activity size={16}/> {t.community}</span><h1>{t.title}</h1><p>{t.subtitle}</p><div className="hero-buttons"><button className="primary" onClick={() => setPage('directory')}>{t.explore}<Search size={18}/></button><button className="secondary" onClick={() => setPage('provider')}><PlusCircle size={18}/>{t.submit}</button><button className="secondary admin-login-button" onClick={() => setPage('provider')}><LogIn size={18}/>{lang === 'ar' ? 'دخول المدير بالبريد الإلكتروني' : 'Admin sign in by email'}</button></div></div><div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="medical-mark"><HeartPulse size={100}/></div><span className="float-card"><ShieldCheck/> {lang === 'ar' ? 'خدمات موثوقة' : 'Reviewed listings'}</span></div></section>
      <section className="stats"><div><strong>{regions.length || 5}</strong><span>{t.regions}</span></div><div><strong>{facilities.length}</strong><span>{t.listed}</span></div><div><strong>24/7</strong><span>{t.community}</span></div></section>
      <section className="home-info"><div><span className="eyebrow">{lang === 'ar' ? 'اكتشف الخدمات' : 'DISCOVER SERVICES'}</span><h2>{t.directoryTitle}</h2><p>{t.safety}</p><button className="text-button" onClick={() => setPage('directory')}>{t.explore} ←</button></div><div className="region-grid">{regions.map(r => <button key={r.id} onClick={() => {setRegionFilter(String(r.id));setPage('directory')}}><MapPin/><span>{lang === 'ar' ? r.name_ar : r.name_en}</span></button>)}</div></section></>}
    {page === 'directory' && <main className="content"><div className="section-heading"><div><span className="eyebrow">{lang === 'ar' ? 'اعثر على الرعاية' : 'FIND CARE'}</span><h1>{t.directoryTitle}</h1></div><span className="result-count">{filtered.length} {lang === 'ar' ? 'نتيجة' : 'results'}</span></div><div className="filters"><label className="searchbox"><Search/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/></label><select value={regionFilter} onChange={e => setRegionFilter(e.target.value)}><option value="">{t.allRegions}</option>{regions.map(r => <option key={r.id} value={r.id}>{lang === 'ar' ? r.name_ar : r.name_en}</option>)}</select><select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="">{t.allTypes}</option>{types.map(x => <option key={x} value={x}>{t[x as keyof typeof t]}</option>)}</select></div>
      {loading ? <p className="empty">{t.loading}</p> : filtered.length === 0 ? <div className="empty-state"><Building2 size={42}/><h3>{t.empty}</h3><p>{t.safety}</p></div> : <div className="facility-grid">{filtered.map(f => <article className="facility-card" key={f.id}><div className="facility-icon"><Building2/></div><span className="type-tag">{t[f.facility_type as keyof typeof t] || f.facility_type}</span><h3>{lang === 'ar' ? f.name_ar : f.name_en || f.name_ar}</h3><p><MapPin size={15}/>{regionName(f.region_id)}{f.locality ? ' · ' + f.locality : ''}</p>{(lang === 'ar' ? f.description_ar : f.description_en) && <p className="description">{lang === 'ar' ? f.description_ar : f.description_en}</p>}{f.phone && <a className="call-link" href={'tel:' + f.phone}><Phone size={16}/>{t.call}</a>}</article>)}</div>}</main>}
    {page === 'provider' && <main className="content narrow"><span className="eyebrow">{lang === 'ar' ? 'بوابة المرضى ومقدمي الخدمات' : 'PATIENT & PROVIDER PORTAL'}</span><h1>{t.provider}</h1>{!user ? <div className="panel"><h2>{lang === 'ar' ? 'دخول المرضى ومقدمي الخدمات' : 'Patient and provider sign-in'}</h2><p>{lang === 'ar' ? 'أدخل بريدك الإلكتروني لاستلام رمز التحقق. يمكن للمرضى استخدام الحساب مباشرة.' : 'Enter your email to receive a verification code. Patients can use the account immediately.'}</p><form onSubmit={authenticate} className="form-grid"><label>{t.email}<input name="email" type="email" autoComplete="email" required/></label>{otpSent && <label>{t.otp}<input name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} minLength={6} required/></label>}<button className="primary full" type="submit">{otpSent ? t.verifyOtp : t.sendOtp}</button></form><button className="secondary full" type="button" onClick={signInWithGoogle}>{lang === 'ar' ? 'المتابعة باستخدام Google' : 'Continue with Google'}</button>{otpSent && <button className="text-button" onClick={() => setOtpSent(false)}>{t.resendOtp}</button>}<div className="divider-text">{lang === 'ar' ? 'دخول المدير' : 'Administrator access'}</div><p>{lang === 'ar' ? 'استخدم بريد المدير المسجل ثم أدخل رمز التحقق الذي يصلك. ستظهر لوحة الإدارة تلقائياً للحساب المخوّل فقط.' : 'Use the registered administrator email and enter the verification code sent to you. The admin dashboard appears only for an authorized account.'}</p></div> : <>{!isAdmin && providerApplication?.status !== 'approved' ? <div className="panel"><h2>{lang === 'ar' ? 'حساب المريض' : 'Patient account'}</h2><p>{providerApplication?.status === 'pending' ? (lang === 'ar' ? 'طلب تفعيل صفة مقدم الخدمة قيد مراجعة المدير.' : 'Your provider access request is awaiting administrator review.') : providerApplication?.status === 'rejected' ? (lang === 'ar' ? 'لم تتم الموافقة على طلبك. يمكنك استخدام حسابك كمريض.' : 'Your request was not approved. You can continue as a patient.') : (lang === 'ar' ? 'يمكنك استخدام حسابك كمريض. إذا كنت مقدم خدمة، اطلب تفعيل الصلاحية من المدير.' : 'You can use your account as a patient. If you are a provider, request provider access from the administrator.')}</p><button className="secondary full" type="button" onClick={async () => { await supabase?.auth.signOut(); setOtpSent(false); setMessage(lang === 'ar' ? 'تم تسجيل الخروج. أدخل بريد المدير المسجل لتسجيل الدخول.' : 'Signed out. Enter the registered administrator email to sign in.') }}>{lang === 'ar' ? 'تسجيل الخروج وتبديل الحساب' : 'Sign out and switch account'}</button>{(!providerApplication || providerApplication.status === 'pending') && <><p>{providerApplication?.status === 'pending' ? (lang === 'ar' ? 'أكمل بيانات طلبك المعلّق ثم أعد إرساله للمراجعة.' : 'Complete your pending application and resubmit it for review.') : ''}</p><form className="form-grid" onSubmit={requestProviderAccess}><label>{t.providerType}<select name="provider_type" required defaultValue={providerApplication?.provider_type || ''}><option value="" disabled>{t.chooseProviderType}</option>{['doctor','hospital','clinic','pharmacy','laboratory','home_care','blood_service','other'].map(x => <option key={x} value={x}>{t[x as keyof typeof t]}</option>)}</select></label><label>{t.organizationName}<input name="organization_name" required minLength={2} defaultValue={providerApplication?.organization_name || ''}/></label><label>{t.region}<select name="region_id" required defaultValue={providerApplication?.region_id ? String(providerApplication.region_id) : ''}><option value="" disabled>{t.region}</option>{regions.map(r => <option key={r.id} value={r.id}>{lang === 'ar' ? r.name_ar : r.name_en}</option>)}</select></label><label>{t.locality}<input name="locality" required defaultValue={providerApplication?.locality || ''}/></label><label>{t.contactPhone}<input name="contact_phone" type="tel" required defaultValue={providerApplication?.contact_phone || ''}/></label><label className="full">{t.applicantNote}<textarea name="applicant_note" maxLength={1000} defaultValue={providerApplication?.applicant_note || ''}/></label><button className="primary full" type="submit">{providerApplication?.status === 'pending' ? (lang === 'ar' ? 'تحديث وإعادة إرسال الطلب' : 'Update and resubmit application') : (lang === 'ar' ? 'إرسال طلب الانضمام كمقدم خدمة' : 'Submit provider application')}</button></form></>}</div> : <><div className="panel"><h2>{t.submit}</h2><form onSubmit={submitFacility} className="form-grid"><label>{t.nameAr}<input name="name_ar" required/></label><label>{t.nameEn}<input name="name_en" required/></label><label>{t.region}<select name="region_id" required defaultValue=""><option value="" disabled>{t.region}</option>{regions.map(r => <option key={r.id} value={r.id}>{lang === 'ar' ? r.name_ar : r.name_en}</option>)}</select></label><label>{t.type}<select name="facility_type">{types.map(x => <option key={x} value={x}>{t[x as keyof typeof t]}</option>)}</select></label><label>{t.locality}<input name="locality"/></label><label>{t.district}<input name="district"/></label><label>{t.phone}<input name="phone" type="tel"/></label><label>{t.addressAr}<input name="address_ar"/></label><label>{t.addressEn}<input name="address_en"/></label><label>{t.descAr}<textarea name="description_ar"/></label><label>{t.descEn}<textarea name="description_en"/></label><button className="primary full" type="submit">{t.send}</button></form></div><div className="panel"><h2>{t.manage}</h2><p>{t.editHint}</p>{mine.length === 0 ? <p>{t.empty}</p> : mine.map(f => <div className="provider-facility" key={f.id}><div className="request-row"><div><b>{lang === 'ar' ? f.name_ar : f.name_en || f.name_ar}</b><small>{regionName(f.region_id)} · {f.locality || ''}</small></div><span className={'status ' + f.status}>{t[f.status as keyof typeof t] || f.status}</span>{f.status === 'approved' && <button className="secondary" type="button" onClick={() => setEditingFacility(editingFacility === f.id ? null : f.id)}>{t.edit}</button>}</div>{(branches.filter(b => b.facility_id === f.id).length > 0) && <div className="branch-list"><b>{t.branches}</b>{branches.filter(b => b.facility_id === f.id).map(b => <div className="request-row" key={b.id}><span>{lang === 'ar' ? b.name_ar : b.name_en || b.name_ar} · {b.locality || ''}</span><span className={'status ' + b.status}>{t[b.status]}</span></div>)}</div>}{f.status === 'approved' && <details className="branch-add"><summary>{t.staff}</summary><div className="branch-list">{staffRows.filter(s => s.facility_id === f.id).map(s => <div className="request-row" key={s.id}><span>{s.email} · {({ branch_manager: t.branchManager, receptionist: t.receptionist, accountant: t.accountant, staff: t.staffMember }[s.role])}</span><span className={'status ' + s.status}>{t[s.status]}</span><button className={s.status === 'active' ? 'reject' : 'approve'} type="button" onClick={() => setStaffStatus(s.id, s.status === 'active' ? 'suspended' : 'active')}>{s.status === 'active' ? t.suspend : t.activate}</button></div>)}</div><form className="form-grid" onSubmit={e => addStaff(e, f.id)}><label>{t.staffEmail}<input name="email" type="email" required/></label><label>{t.staffRole}<select name="role"><option value="branch_manager">{t.branchManager}</option><option value="receptionist">{t.receptionist}</option><option value="accountant">{t.accountant}</option><option value="staff">{t.staffMember}</option></select></label><label>{t.branchScope}<select name="branch_id"><option value="">{t.all}</option>{branches.filter(b => b.facility_id === f.id && b.status === 'approved').map(b => <option key={b.id} value={b.id}>{b.name_ar}</option>)}</select></label><button className="primary full" type="submit">{t.addStaff}</button></form></details>}{f.status === 'approved' && <details className="branch-add"><summary>{t.addBranch}</summary><form className="form-grid" onSubmit={e => addBranch(e, f.id)}><label>{t.branchName}<input name="name_ar" required/></label><label>{t.branchNameEn}<input name="name_en"/></label><label>{t.locality}<input name="locality"/></label><label>{t.branchPhone}<input name="phone" type="tel"/></label><label>{t.branchAddress}<input name="address_ar"/></label><label>{t.branchHours}<input name="working_hours"/></label><button className="primary full" type="submit">{t.addBranch}</button></form></details>}{editingFacility === f.id && <form className="form-grid facility-editor" onSubmit={e => updateOwnedFacility(e, f.id)}><label>{t.nameAr}<input name="name_ar" defaultValue={f.name_ar} required/></label><label>{t.nameEn}<input name="name_en" defaultValue={f.name_en || ''}/></label><label>{t.type}<select name="facility_type" defaultValue={f.facility_type}>{types.map(x => <option key={x} value={x}>{t[x as keyof typeof t]}</option>)}</select></label><label>{t.locality}<input name="locality" defaultValue={f.locality || ''}/></label><label>{t.district}<input name="district" defaultValue={f.district || ''}/></label><label>{t.phone}<input name="phone" defaultValue={f.phone || ''}/></label><label>{t.whatsapp}<input name="whatsapp" defaultValue={f.whatsapp || ''}/></label><label>{t.website}<input name="website" type="url" defaultValue={f.website || ''}/></label><label>{t.addressAr}<input name="address_ar" defaultValue={f.address_ar || ''}/></label><label>{t.addressEn}<input name="address_en" defaultValue={f.address_en || ''}/></label><label>{t.descAr}<textarea name="description_ar" defaultValue={f.description_ar || ''}/></label><label>{t.descEn}<textarea name="description_en" defaultValue={f.description_en || ''}/></label><label>{t.servicesAr}<textarea name="services_ar" defaultValue={f.services_ar || ''}/></label><label>{t.servicesEn}<textarea name="services_en" defaultValue={f.services_en || ''}/></label><label className="full">{t.hours}<input name="working_hours" defaultValue={f.working_hours || ''}/></label><button className="primary full" type="submit">{t.saveChanges}</button></form>}</div>)}</div></>}</>}</main>}
    {page === 'support' && <main className="content narrow"><span className="eyebrow">{lang === 'ar' ? 'نحن هنا للمساعدة' : 'COMMUNITY SUPPORT'}</span><h1>{t.support}</h1>{!user ? <div className="panel"><p>{t.noAccount}</p><button className="primary" onClick={() => setPage('provider')}>{t.login}</button></div> : <><div className="panel"><h2>{lang === 'ar' ? 'أرسل طلب مساعدة' : 'Send a support request'}</h2><p>{lang === 'ar' ? 'هذه الخدمة لتوجيه الطلبات وربطك بالجهات المناسبة، وليست بديلاً عن الطوارئ أو التشخيص الطبي.' : 'This service helps route requests to relevant services; it is not an emergency service or a medical diagnosis.'}</p><form onSubmit={submitSupport} className="form-grid"><label>{t.requestType}<select name="request_type" required>{['medical_guidance','medicine_access','facility_referral','transport','other'].map(x => <option key={x} value={x}>{t[x as keyof typeof t]}</option>)}</select></label><label>{t.region}<select name="region_id" defaultValue=""><option value="">{t.allRegions}</option>{regions.map(r => <option key={r.id} value={r.id}>{lang === 'ar' ? r.name_ar : r.name_en}</option>)}</select></label><label>{t.locality}<input name="locality"/></label><label>{t.phone}<input name="contact_phone" type="tel"/></label><label className="full">{t.details}<textarea name="details" minLength={10} maxLength={2000} required/></label><button className="primary full" type="submit">{t.sendSupport}</button></form></div><div className="panel"><h2>{t.mySupport}</h2>{mySupport.length === 0 ? <p>{lang === 'ar' ? 'لا توجد طلبات حتى الآن.' : 'No requests yet.'}</p> : mySupport.map(r => <div className="request-row" key={r.id}><span>{t[r.request_type as keyof typeof t] || r.request_type}</span><span className={'status ' + r.status}>{t[r.status]}</span></div>)}</div></>}</main>}
    {page === 'admin' && <main className="content"><span className="eyebrow">ADMINISTRATION</span><h1>{t.review}</h1>{!isAdmin ? <p>{t.noAccount}</p> : <><section className="panel"><h2>{t.supportQueue}</h2>{supportQueue.length === 0 ? <p>{lang === 'ar' ? 'لا توجد طلبات مساعدة.' : 'No support requests.'}</p> : supportQueue.map(r => <div className="request-row" key={r.id}><div><b>{t[r.request_type as keyof typeof t] || r.request_type}</b><small>{r.locality || ''} · {r.contact_phone || ''}</small><p>{r.details}</p></div><select value={r.status} onChange={e => updateSupportStatus(r.id, e.target.value as SupportRequest['status'])}>{['received','in_review','referred','closed'].map(s => <option key={s} value={s}>{t[s as keyof typeof t]}</option>)}</select></div>)}</section><section className="panel"><h2>{t.branchReview}</h2>{allBranches.length === 0 ? <p>{lang === 'ar' ? 'لا توجد فروع.' : 'No branches yet.'}</p> : allBranches.map(b => <div className="request-row" key={b.id}><b>{b.name_ar}</b><span className={'status ' + b.status}>{t[b.status]}</span>{b.status !== 'approved' && <button className="approve" onClick={() => reviewBranch(b.id, 'approved')}>{t.approve}</button>}{b.status === 'approved' && <button className="reject" onClick={() => reviewBranch(b.id, 'rejected')}>{t.reject}</button>}</div>)}</section><section className="panel"><h2>{lang === 'ar' ? 'طلبات تفعيل مقدمي الخدمات' : 'Provider access requests'}</h2>{providerQueue.length === 0 ? <p>{lang === 'ar' ? 'لا توجد طلبات جديدة.' : 'No pending provider requests.'}</p> : providerQueue.map(p => <div className="request-row" key={p.user_id}><div><b>{p.email}</b><small>{p.organization_name || ''} · {p.provider_type ? (t[p.provider_type as keyof typeof t] || p.provider_type) : ''} · {p.locality || ''} · {p.contact_phone || ''}</small>{p.applicant_note && <p>{p.applicant_note}</p>}</div><span className="status pending">{t.pending}</span><button className="approve" disabled={!p.provider_type || !p.organization_name?.trim() || !p.region_id || !p.locality?.trim() || !p.contact_phone?.trim()} onClick={() => reviewProviderAccess(p.user_id, 'approved')}>{t.approve}</button><button className="reject" onClick={() => reviewProviderAccess(p.user_id, 'rejected')}>{t.reject}</button></div>)}</section>{pending.map(f => <AdminCard key={f.id} facility={f} lang={lang} t={t} region={regionName(f.region_id)} onReview={reviewFacility}/>)}</>}</main>}
    <footer><div className="footer-brand"><HeartPulse/> DARFUR HEALTH</div><p>{t.safety}</p><small>© {new Date().getFullYear()} DARFUR HEALTH</small></footer>
  </div>
}
function AdminCard({facility:f, lang, t, region, onReview}: {facility:Facility; lang:'ar'|'en'; t:any; region:string; onReview:(id:string,action:'approved'|'rejected',note:string)=>void}) {
  const [note,setNote] = useState('')
  return <article className="admin-card"><div><span className="type-tag">{t[f.facility_type] || f.facility_type}</span><span className={'status ' + f.status}>{t[f.status] || f.status}</span><h3>{lang === 'ar' ? f.name_ar : f.name_en}</h3><p>{region} · {f.locality || ''} · {f.phone || ''}</p></div>{f.status === 'pending' && <div className="review-actions"><input value={note} onChange={e=>setNote(e.target.value)} placeholder={t.note}/><button className="approve" onClick={()=>onReview(f.id,'approved',note)}>{t.approve}</button><button className="reject" onClick={()=>onReview(f.id,'rejected',note)}>{t.reject}</button></div>}</article>
}