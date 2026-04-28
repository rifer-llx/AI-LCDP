import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createUserSlice } from './slices/userSlice'
import { createAppSlice } from './slices/appSlice'
import { createWorkflowSlice } from './slices/workflowSlice'
import { createGlobalSlice } from './slices/globalSlice'
import { createRAGSlice } from './slices/ragSlice'
import { createSkillSlice } from './slices/skillSlice'

type StoreState = ReturnType<typeof createUserSlice> &
  ReturnType<typeof createAppSlice> &
  ReturnType<typeof createWorkflowSlice> &
  ReturnType<typeof createGlobalSlice> &
  ReturnType<typeof createRAGSlice> &
  ReturnType<typeof createSkillSlice>

const createCombinedState = (...args: unknown[]) => ({
  // @ts-expect-error - 类型不兼容
  ...createUserSlice(...args),
  // @ts-expect-error - 类型不兼容
  ...createAppSlice(...args),
  // @ts-expect-error - 类型不兼容
  ...createWorkflowSlice(...args),
  // @ts-expect-error - 类型不兼容
  ...createGlobalSlice(...args),
  // @ts-expect-error - 类型不兼容
  ...createRAGSlice(...args),
  // @ts-expect-error - 类型不兼容
  ...createSkillSlice(...args),
})

export const useStore = create<StoreState>()(
  persist(
    (...args) => createCombinedState(...args) as StoreState,
    {
      name: 'flowai-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        globalConfig: state.globalConfig,
      }),
    }
  )
)

export * from './slices/userSlice'
export * from './slices/appSlice'
export * from './slices/workflowSlice'
export * from './slices/globalSlice'
export * from './slices/ragSlice'
export * from './slices/skillSlice'
