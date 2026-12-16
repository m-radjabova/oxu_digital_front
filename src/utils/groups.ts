import type { Group } from '../types'

export function educationFormLabel(form?: Group['educationForm']) {
  return form === 'full-time' ? 'Kunduzgi' : form === 'evening' ? 'Kechki' : form === 'part-time' ? 'Sirtqi' : ''
}

export function groupLabel(group: Pick<Group, 'name' | 'educationForm' | 'admissionYear'>) {
  return [group.name, educationFormLabel(group.educationForm), group.admissionYear].filter(Boolean).join(' · ')
}
