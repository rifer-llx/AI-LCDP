import axios from 'axios'

// 扩展 axios 实例方法返回类型，使拦截器返回 data 而不是 AxiosResponse
interface RequestConfig {
  method?: string
  url?: string
  data?: unknown
  params?: Record<string, unknown>
  headers?: Record<string, string>
}

//创建axios实例
const request=axios.create({
    baseURL:'http://localhost:3001',
    timeout:15000,
    headers:{
        'Content-Type':'application/json'
    }
})
//请求拦截器
request.interceptors.request.use(
    (config)=>{
        const token=localStorage.getItem('token')
        if(token){
            config.headers.Authorization=`Bearer ${token}`
        }
        if(config.method==='get'){
            config.params={
                ...config.params,
                _timestamp:Date.now()
            }
        }
        // 如果是 FormData，删除默认的 Content-Type，让浏览器自动设置 multipart/form-data 和 boundary
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type']
        }
        return config
    },
    error=>{
        return Promise.reject(error)
    }
)
//响应拦截器
// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 只返回data部分
    return response.data
  },
  (error) => {
    // 处理错误响应
    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response
      
      switch (status) {
        case 400:
          // 请求参数错误
          error.message = data.message || '请求参数错误'
          break
        
        case 401:
          // 未授权，清除token并跳转到登录页
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          
          // 如果不是登录页面，跳转到登录页
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login'
          }
          error.message = data.message || '登录已过期，请重新登录'
          break
        
        case 403:
          // 禁止访问
          error.message = data.message || '没有权限访问该资源'
          break
        
        case 404:
          // 资源不存在
          error.message = data.message || '请求的资源不存在'
          break
        
        case 409:
          // 资源冲突
          error.message = data.message || '用户名已存在'
          break
        
        case 429:
          // 请求过于频繁
          error.message = data.message || '请求过于频繁，请稍后重试'
          break
        
        case 500:
          // 服务器内部错误
          error.message = data.message || '服务器内部错误，请稍后重试'
          break
        
        case 502:
          // 网关错误
          error.message = '网关错误，请稍后重试'
          break
        
        case 503:
          // 服务不可用
          error.message = '服务暂时不可用，请稍后重试'
          break
        
        default:
          // 其他错误
          error.message = data.message || `请求失败 (${status})`
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      if (error.code === 'ECONNABORTED') {
        error.message = '请求超时，请检查网络连接'
      } else {
        error.message = '网络错误，请检查网络连接'
      }
    } else {
      // 请求配置出错
      error.message = `请求错误: ${error.message}`
    }
    
    // 统一错误格式
    error.response = error.response || {}
    error.response.data = error.response.data || {}
    error.response.data.message = error.message
    
    return Promise.reject(error)
  }
)

// 添加重试机制
const MAX_RETRY_COUNT = 3
const RETRY_DELAY = 1000

// axios 请求配置类型
interface AxiosRequestConfig {
  method?: string
  url?: string
  data?: unknown
  params?: Record<string, unknown>
  headers?: Record<string, string>
}

interface RetryError {
  response?: {
    status?: number
  }
  code?: string
}

const retryRequest = async (config: AxiosRequestConfig, retryCount = 0): Promise<unknown> => {
  try {
    return await request(config)
  } catch (error: unknown) {
    const err = error as RetryError
    // 只在网络错误或服务器错误时重试
    if (retryCount < MAX_RETRY_COUNT && 
        (!err.response || (err.response.status !== undefined && err.response.status >= 500))) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (retryCount + 1)))
      return retryRequest(config, retryCount + 1)
    }
    throw error
  }
}

// 导出带重试的请求方法
export const requestWithRetry = retryRequest

// 使用类型断言，让 TypeScript 知道拦截器返回的是 data 而非 AxiosResponse
const typedRequest = request as unknown as {
  get<T = unknown>(url: string, config?: RequestConfig): Promise<T>
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<T>
}

export default typedRequest