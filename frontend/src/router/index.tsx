import { createBrowserRouter, createRoutesFromElements, Route, Navigate } from 'react-router-dom'
import Login from '../pages/Login.tsx'
import Register from '../pages/Register.tsx'
import AppList from '../pages/AppList.tsx'
import AppEditor from '../pages/AppEditor.tsx'
import SkillPage from '../pages/Skill.tsx'
import Debug from '../pages/Debug.tsx'
import KnowledgeBasePage from '../pages/KnowledgeBase'
import Layout from '../conponents/layout/Layout.tsx'
import RequireAuth from '../components/RequireAuth'

// 路由配置
export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* 公共路由 */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* 受保护路由 */}
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/" element={<Navigate to="/apps" replace />} />
        <Route path="/apps" element={<AppList />} />
        <Route path="/apps/:appId/editor" element={<AppEditor />} />
        <Route path="/knowledge-bases" element={<KnowledgeBasePage />} />
        <Route path="/tools" element={<SkillPage />} />
        <Route path="/debug" element={<Debug />} />
      </Route>
      
      {/* 404路由 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  )
)