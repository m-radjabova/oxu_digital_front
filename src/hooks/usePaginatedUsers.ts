import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import type { User } from '../types'

export const PAGE_SIZE = 15

export interface PageResult<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface UserCounts {
  total: number
  teachers: number
  students: number
  inactive: number
}

export interface UserPageResult extends PageResult<User> {
  counts?: UserCounts
}

export interface UserInput {
  name: string
  email: string
  password: string
  role: 'teacher' | 'student' | 'department_head' | 'scientific_department'
  managedDepartmentId?: string
  groupId?: string
  subjectIds?: string[]
  directionIds?: string[]
  academicPosition?: import('../types').AcademicPosition | null
  employmentShare?: number | null
}

export interface UserUpdateInput {
  name: string
  email: string
  role: 'teacher' | 'student' | 'department_head' | 'scientific_department'
  managedDepartmentId?: string
  groupId?: string
  password?: string
  subjectIds?: string[]
  directionIds?: string[]
  academicPosition?: import('../types').AcademicPosition | null
  employmentShare?: number | null
}

const EMPTY_PAGE: UserPageResult = { items: [], page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 }

export function usePaginatedUsers(
  role: 'teacher' | 'student' | 'department_head' | 'scientific_department' | undefined,
  page: number,
  filters: { facultyId?: string; departmentId?: string; directionId?: string; search?: string; isActive?: string } = {},
) {
  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
  if (role) params.set('role', role)
  if (filters.isActive) params.set('isActive', filters.isActive)
  if (filters.facultyId) params.set('facultyId', filters.facultyId)
  if (filters.departmentId) params.set('departmentId', filters.departmentId)
  if (filters.directionId) params.set('directionId', filters.directionId)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  const path = `/users?${params}`
  const [data, setData] = useState<UserPageResult>(EMPTY_PAGE)
  const [loading, setLoading] = useState(true)
  const [settledPath, setSettledPath] = useState('')
  const [error, setError] = useState('')
  const requestSequence = useRef(0)
  const currentPath = useRef(path)

  const refresh = useCallback(async () => {
    if (currentPath.current !== path) return
    const sequence = ++requestSequence.current
    setLoading(true)
    setError('')
    try {
      const result = await api<UserPageResult>(path)
      if (requestSequence.current === sequence) setData(result)
    } catch (requestError) {
      if (requestSequence.current === sequence) setError(requestError instanceof Error ? requestError.message : 'Ma’lumotlarni yuklab bo‘lmadi.')
    } finally {
      if (requestSequence.current === sequence) {
        setSettledPath(path)
        setLoading(false)
      }
    }
  }, [path])

  useEffect(() => {
    currentPath.current = path
    const sequence = ++requestSequence.current
    async function loadPage() {
      try {
        const result = await api<UserPageResult>(path)
        if (requestSequence.current === sequence) { setData(result); setError('') }
      } catch (requestError) {
        if (requestSequence.current === sequence) setError(requestError instanceof Error ? requestError.message : 'Ma’lumotlarni yuklab bo‘lmadi.')
      } finally {
        if (requestSequence.current === sequence) { setSettledPath(path); setLoading(false) }
      }
    }
    void loadPage()
    return () => { requestSequence.current += 1 }
  }, [path])

  const isLoading = loading || settledPath !== path

  const createUser = useCallback(async (values: UserInput) => {
    const user = await api<User>('/users', { method: 'POST', body: JSON.stringify(values) })
    await refresh()
    return user
  }, [refresh])

  const updateUser = useCallback(async (userId: string, values: UserUpdateInput) => {
    const user = await api<User>(`/users/${userId}`, { method: 'PUT', body: JSON.stringify(values) })
    await refresh()
    return user
  }, [refresh])

  const setUserActive = useCallback(async (userId: string, isActive: boolean) => {
    const user = await api<User>(`/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) })
    await refresh()
    return user
  }, [refresh])

  return { data, isLoading, error: settledPath === path ? error : '', refresh, createUser, updateUser, setUserActive }
}
