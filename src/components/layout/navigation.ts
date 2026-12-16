import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined'
import type { SvgIconComponent } from '@mui/icons-material'
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined'
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined'
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined'
import type { Role } from '../../types'

export interface NavItem {
  path: string
  title: string
  short: string
  icon: SvgIconComponent
  roles: Role[]
  section: 'main' | 'manage' | 'account'
  /** Mobil pastki panelda ko‘rinadimi */
  tab?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { path: 'academic-positions', title: 'O‘qituvchi turlari', short: 'Lavozimlar', icon: PeopleAltOutlinedIcon, roles: ['admin'], section: 'manage' },
  { path: 'dashboard', title: 'Dashboard', short: 'Asosiy', icon: SpaceDashboardOutlinedIcon, roles: ['admin', 'teacher', 'student', 'department_head', 'scientific_department'], section: 'main', tab: true },
  { path: 'salary', title: 'Maosh va ustamalar', short: 'Maosh', icon: PaymentsOutlinedIcon, roles: ['teacher', 'department_head'], section: 'main' },
  { path: 'penalties', title: 'Jarimalarim', short: 'Jarimalar', icon: GavelOutlinedIcon, roles: ['teacher', 'department_head'], section: 'main' },
  { path: 'bonuses', title: 'Ustamalar', short: 'Ustamalar', icon: PaymentsOutlinedIcon, roles: ['scientific_department'], section: 'main', tab: true },
  { path: 'calendar', title: 'Kalendar', short: 'Kalendar', icon: CalendarMonthOutlinedIcon, roles: ['admin', 'teacher', 'student'], section: 'main' },
  { path: 'schedule', title: 'Dars jadvali', short: 'Jadval', icon: CalendarMonthOutlinedIcon, roles: ['admin', 'teacher', 'student'], section: 'main', tab: true },
  { path: 'mentorship', title: 'Ustoz-shogird', short: 'Ustoz-shogird', icon: GroupsOutlinedIcon, roles: ['scientific_department', 'teacher'], section: 'main' },
  { path: 'open-lessons', title: 'Ochiq va sayyor darslar', short: 'Ochiq darslar', icon: MenuBookOutlinedIcon, roles: ['scientific_department', 'teacher'], section: 'main' },
  { path: 'social-submissions', title: 'Instagram / YouTube', short: 'Ijtimoiy tarmoq', icon: MenuBookOutlinedIcon, roles: ['scientific_department', 'teacher', 'department_head'], section: 'main' },
  { path: 'research-rating', title: 'Ilmiy hujjatlarim', short: 'Reyting', icon: EmojiEventsOutlinedIcon, roles: ['teacher'], section: 'main' },
  { path: 'research', title: 'Ilmiy hujjatlar', short: 'Hujjatlar', icon: FolderOpenOutlinedIcon, roles: ['scientific_department'], section: 'manage' },
  { path: 'documents', title: 'Hujjatlarim', short: 'Hujjatlar', icon: FolderOpenOutlinedIcon, roles: ['teacher'], section: 'main' },
  { path: 'workload', title: 'Mening yuklamalarim', short: 'Yuklama', icon: AccessTimeOutlinedIcon, roles: ['teacher'], section: 'main' },
  { path: 'availability', title: 'Band vaqtlarim', short: 'Band vaqt', icon: EventBusyOutlinedIcon, roles: ['teacher'], section: 'main', tab: true },
  { path: 'resources', title: 'Resurslar', short: 'Resurslar', icon: FolderOpenOutlinedIcon, roles: ['student'], section: 'main' },
  { path: 'attendance', title: 'Davomatim', short: 'Davomat', icon: FactCheckOutlinedIcon, roles: ['student'], section: 'main', tab: true },
  { path: 'accounts', title: 'Hisoblar', short: 'Hisoblar', icon: PeopleAltOutlinedIcon, roles: ['admin'], section: 'manage', tab: true },
  { path: 'groups', title: 'Guruhlar', short: 'Guruhlar', icon: GroupsOutlinedIcon, roles: ['admin'], section: 'manage' },
  { path: 'subjects', title: 'Fanlar', short: 'Fanlar', icon: MenuBookOutlinedIcon, roles: ['admin'], section: 'manage' },
  { path: 'structure', title: 'Tuzilma', short: 'Tuzilma', icon: AccountTreeOutlinedIcon, roles: ['admin'], section: 'manage' },
  { path: 'buildings', title: 'Binolar va xonalar', short: 'Binolar', icon: ApartmentOutlinedIcon, roles: ['admin'], section: 'manage' },
  { path: 'nb', title: 'NB platformasi', short: 'NB platformasi', icon: MenuBookOutlinedIcon, roles: ['admin', 'department_head'], section: 'main' },
  { path: 'nb', title: 'NB resurslar', short: 'NB resurslar', icon: FolderOpenOutlinedIcon, roles: ['teacher'], section: 'main' },
  { path: 'staff', title: 'Kafedra xodimlari', short: 'Xodimlar', icon: GroupsOutlinedIcon, roles: ['department_head'], section: 'main' },
  { path: 'limits', title: 'Kafedra limitlari', short: 'Limitlar', icon: BarChartOutlinedIcon, roles: ['department_head'], section: 'main' },
  { path: 'profile', title: 'Profil', short: 'Profil', icon: AccountCircleOutlinedIcon, roles: ['admin', 'teacher', 'student', 'department_head', 'scientific_department'], section: 'account', tab: true },
]

export const NAV_SECTIONS: { key: NavItem['section']; title: string }[] = [
  { key: 'main', title: 'Asosiy' },
  { key: 'manage', title: 'Boshqaruv' },
  { key: 'account', title: 'Hisob' },
]

export const ROLE_LABELS: Record<Role, string> = {
  scientific_department: 'Ilmiy bo‘lim',
  department_head: 'Kafedra mudiri',
  admin: 'Administrator',
  teacher: 'O‘qituvchi',
  student: 'Talaba',
}

export function navItemsFor(role: Role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => {
    if (role === 'department_head' && item.path === 'dashboard') return { ...item, title: 'O‘qituvchilar reytingi', short: 'Reyting' }
    if (['teacher', 'department_head'].includes(role) && item.path === 'profile') return { ...item, title: 'Profil' }
    return item
  })
}
