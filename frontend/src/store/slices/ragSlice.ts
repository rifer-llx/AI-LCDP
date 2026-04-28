import { type StateCreator } from 'zustand'
import { type KnowledgeBase, type Document, type DocumentChunksResponse, type DocumentReference } from '../../types'
import request from '../../utils/axios'

export interface RAGSlice {
  knowledgeBases: KnowledgeBase[]
  currentKnowledgeBase: KnowledgeBase | null
  documents: Document[]
  isLoading: boolean
  error: string | null
  
  // Actions
  setKnowledgeBases: (knowledgeBases: KnowledgeBase[]) => void
  setCurrentKnowledgeBase: (knowledgeBase: KnowledgeBase | null) => void
  setDocuments: (documents: Document[]) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  fetchKnowledgeBases: () => Promise<void>
  fetchKnowledgeBaseById: (id: string) => Promise<KnowledgeBase>
  createKnowledgeBase: (data: { name: string; description?: string }) => Promise<KnowledgeBase>
  updateKnowledgeBase: (id: string, data: { name?: string; description?: string }) => Promise<KnowledgeBase>
  deleteKnowledgeBase: (id: string) => Promise<void>
  uploadDocument: (knowledgeBaseId: string, file: File) => Promise<Document>
  deleteDocument: (documentId: string) => Promise<void>
  fetchDocumentChunks: (documentId: string) => Promise<DocumentChunksResponse>
  retrieve: (query: string, knowledgeBaseId: string, topK?: number) => Promise<DocumentReference[]>
}



export const createRAGSlice: StateCreator<RAGSlice> = (set, get) => ({
  knowledgeBases: [],
  currentKnowledgeBase: null,
  documents: [],
  isLoading: false,
  error: null,

  setKnowledgeBases: (knowledgeBases) => set({ knowledgeBases }),
  
  setCurrentKnowledgeBase: (knowledgeBase) => set({ currentKnowledgeBase: knowledgeBase }),
  
  setDocuments: (documents) => set({ documents }),
  
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),

  fetchKnowledgeBases: async () => {
    set({ isLoading: true, error: null })
    try {
      const knowledgeBases = await request.get<KnowledgeBase[]>('/rag/knowledge-bases') 
      set({ knowledgeBases: Array.isArray(knowledgeBases) ? knowledgeBases : [], isLoading: false })
    } catch (error) {
      set({ error: 'Failed to fetch knowledge bases', isLoading: false, knowledgeBases: [] })
      throw error
    }
  },

  fetchKnowledgeBaseById: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const knowledgeBase = await request.get<KnowledgeBase>(`/rag/knowledge-bases/${id}`) 
      set({ currentKnowledgeBase: knowledgeBase, documents: (knowledgeBase as unknown as { documents?: Document[] }).documents || [], isLoading: false })
      return knowledgeBase
    } catch (error) {
      set({ error: 'Failed to fetch knowledge base', isLoading: false })
      throw error
    }
  },

  createKnowledgeBase: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const knowledgeBase = await request.post<KnowledgeBase>('/rag/knowledge-bases', data)
      const currentKBs = Array.isArray(get().knowledgeBases) ? get().knowledgeBases : []
      set({ 
        knowledgeBases: [...currentKBs, knowledgeBase],
        isLoading: false 
      })
      return knowledgeBase
    } catch (error) {
      set({ error: 'Failed to create knowledge base', isLoading: false })
      throw error
    }
  },

  updateKnowledgeBase: async (id, data) => {
    set({ isLoading: true, error: null })
    try {
      const updatedKnowledgeBase = await request.patch<KnowledgeBase>(`/rag/knowledge-bases/${id}`, data)
      const currentKBs = Array.isArray(get().knowledgeBases) ? get().knowledgeBases : []
      set({
        knowledgeBases: currentKBs.map(kb => kb.id === id ? updatedKnowledgeBase : kb),
        currentKnowledgeBase: get().currentKnowledgeBase?.id === id ? updatedKnowledgeBase : get().currentKnowledgeBase,
        isLoading: false,   
      })
      return updatedKnowledgeBase
    } catch (error) {
      set({ error: 'Failed to update knowledge base', isLoading: false })
      throw error
    }
  },

  deleteKnowledgeBase: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await request.delete(`/rag/knowledge-bases/${id}`)
      set({
        knowledgeBases: get().knowledgeBases.filter(kb => kb.id !== id),
        currentKnowledgeBase: get().currentKnowledgeBase?.id === id ? null : get().currentKnowledgeBase,
        isLoading: false,
      })
    } catch (error) {
      set({ error: 'Failed to delete knowledge base', isLoading: false })
      throw error
    }
  },

  uploadDocument: async (knowledgeBaseId, file) => {
    set({ isLoading: true, error: null })
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('knowledgeBaseId', knowledgeBaseId)

      // 注意：不要手动设置 Content-Type，axios 会自动处理 multipart/form-data 的 boundary
      const document = await request.post<Document>('/rag/documents/upload', formData) 

      // 刷新知识库列表
      await get().fetchKnowledgeBases()
      
      // 刷新当前知识库的文档列表
      if (get().currentKnowledgeBase?.id === knowledgeBaseId) {
        await get().fetchKnowledgeBaseById(knowledgeBaseId)
      }

      set({ isLoading: false, error: null })
      return document
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } }; message?: string }
      const message =
        err?.response?.data?.message ||
        err?.message ||
        '文档上传失败'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  deleteDocument: async (documentId) => {
    set({ isLoading: true, error: null })
    try {
      await request.delete(`/rag/documents/${documentId}`)
      
      // 刷新知识库列表
      await get().fetchKnowledgeBases()
      
      // 刷新当前知识库的文档列表
      const currentKb = get().currentKnowledgeBase
      if (currentKb) {
        await get().fetchKnowledgeBaseById(currentKb.id)
      }

      set({ isLoading: false })
    } catch (error) {
      set({ error: 'Failed to delete document', isLoading: false })
      throw error
    }
  },

  fetchDocumentChunks: async (documentId) => {
    set({ isLoading: true, error: null })
    try {
      const chunks = await request.get<DocumentChunksResponse>(`/rag/documents/${documentId}/chunks`) 
      set({ isLoading: false })
      return chunks
    } catch (error) {
      set({ error: 'Failed to fetch document chunks', isLoading: false })
      throw error
    }
  },

  retrieve: async (query, knowledgeBaseId, topK = 5) => {
    set({ isLoading: true, error: null })
    try {
      const references = await request.post<DocumentReference[]>('/rag/retrieve', {
        query,
        knowledgeBaseId,
        topK,
      }) 
      set({ isLoading: false })
      return references
    } catch (error) {
      set({ error: 'Failed to retrieve documents', isLoading: false })
      throw error
    }
  },
})

