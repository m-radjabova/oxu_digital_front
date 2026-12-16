import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import CoPresentOutlinedIcon from '@mui/icons-material/CoPresentOutlined'
import SmartDisplayOutlinedIcon from '@mui/icons-material/SmartDisplayOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined'

export const bonusKinds = [
  { key: 'article', title: 'Maqola', icon: ArticleOutlinedIcon, cap: 5, rule: 'Tasdiqlangan oy va undan keyingi oy uchun.', color: 'bg-brand-500', surface: 'bg-brand-50/60', ink: 'text-brand-700' },
  { key: 'openLesson', title: 'Ochiq / sayyor dars', icon: CoPresentOutlinedIcon, cap: 5, rule: 'Bayonnoma tasdiqlangan oy uchun.', color: 'bg-emerald-500', surface: 'bg-amber-50/60', ink: 'text-amber-700' },
  { key: 'social', title: 'Instagram / YouTube', icon: SmartDisplayOutlinedIcon, cap: 5, rule: 'Ilmiy bo‘lim tasdiqlagan havola uchun.', color: 'bg-amber-500', surface: 'bg-emerald-50/60', ink: 'text-emerald-700' },
  { key: 'lms', title: 'LMS', icon: SchoolOutlinedIcon, cap: 0, rule: 'Tez kunda. Hozircha hisobga kiritilmaydi.', color: 'bg-slate-400', surface: 'bg-surface-muted', ink: 'text-slate-500' },
  { key: 'mentorship', title: 'Ustoz-shogird', icon: GroupsOutlinedIcon, cap: 5, rule: 'Hisobot tasdiqlangan oy uchun avtomatik 5%.', color: 'bg-indigo-500', surface: 'bg-brand-50/40', ink: 'text-brand-700' },
  { key: 'responsibility', title: 'Mas’uliyat', icon: AssignmentIndOutlinedIcon, cap: 10, rule: 'Ilmiy bo‘lim har oy alohida 5% yoki 10% belgilaydi.', color: 'bg-slate-500', surface: 'bg-surface-muted', ink: 'text-slate-700' },
] as const
export type BonusKey = typeof bonusKinds[number]['key']
export type BonusPercentages = Record<BonusKey, number>
