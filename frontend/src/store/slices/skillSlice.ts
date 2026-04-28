import { type StateCreator } from 'zustand'
import request from '../../utils/axios'

// Skill 类型定义
export interface Skill {
  id: string
  name: string
  description?: string
  type: string
  builtinType?: string
  isActive?: boolean
  createdAt: string
  updatedAt: string
}
export interface SkillSlice {
  skills: Skill[]
  isLoading: boolean
  error: string | null
  
  // Actions
  setSkills: (skills: Skill[]) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  fetchSkills: () => Promise<void>
  createSkill: (data: { name: string; description?: string; type: string; builtinType?: string; isActive?: boolean }) => Promise<Skill>
  updateSkill: (id: string, data: { name?: string; description?: string; type?: string; builtinType?: string; isActive?: boolean }) => Promise<Skill>
  deleteSkill: (id: string) => Promise<void>
  executeSkill: (skillId: string, params: Record<string, string>) => Promise<string>
  getBuiltinSkills: () => Promise<Skill[]>
}

export const createSkillSlice: StateCreator<SkillSlice> = (set, get) => ({
  skills: [],
  isLoading: false,
  error: null,

  setSkills: (skills) => set({ skills }),
  
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),

  fetchSkills: async () => {
    set({ isLoading: true, error: null })
    try {
      const skills = await request.get<Skill[]>('/skill') 
      set({ skills: Array.isArray(skills) ? skills : [], isLoading: false })
    } catch (error) {
      set({ error: 'Failed to fetch skills', isLoading: false, skills: [] })
      throw error
    }
  },

  createSkill: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const skill = await request.post<Skill>('/skill', data) 
      const currentSkills = Array.isArray(get().skills) ? get().skills : []
      set({ 
        skills: [...currentSkills, skill],
        isLoading: false 
      })
      return skill
    } catch (error) {
      set({ error: 'Failed to create skill', isLoading: false })
      throw error
    }
  },

  updateSkill: async (id, data) => {
    set({ isLoading: true, error: null })
    try {
      const updatedSkill = await request.put<Skill>(`/skill/${id}`, data)
      const currentSkills = Array.isArray(get().skills) ? get().skills : []
      set({
        skills: currentSkills.map(skill => skill.id === id ? updatedSkill : skill),
        isLoading: false,
      })
      return updatedSkill
    } catch (error) {
      set({ error: 'Failed to update skill', isLoading: false })
      throw error
    }
  },

  deleteSkill: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await request.delete(`/skill/${id}`)
      const currentSkills = Array.isArray(get().skills) ? get().skills : []
      set({
        skills: currentSkills.filter(skill => skill.id !== id),
        isLoading: false,
      })
    } catch (error) {
      set({ error: 'Failed to delete skill', isLoading: false })
      throw error
    }
  },

  executeSkill: async (skillId, params) => {
    set({ isLoading: true, error: null })
    try {
      const result = await request.post<string>(`/skill/${skillId}/execute`, { params }) 
      set({ isLoading: false })
      return result
    } catch (error) {
      set({ error: 'Failed to execute skill', isLoading: false })
      throw error
    }
  },

  getBuiltinSkills: async () => {
    set({ isLoading: true, error: null })
    try {
      const skills = await request.get<Skill[]>('/skill/builtin/list') 
      set({ isLoading: false })
      return skills || []
    } catch (error) {
      set({ error: 'Failed to fetch builtin skills', isLoading: false })
      throw error
    }
  },
})