import { Form, Input, Button, Checkbox } from "antd";
import {LockOutlined,CloseCircleOutlined,InfoCircleOutlined,WarningOutlined,UserOutlined} from "@ant-design/icons";
import {useNavigate,Link} from "react-router-dom";
import {useStore} from "../store";
import "./Login.css";
import LoginImage from "../assets/login.png";

const Login:React.FC=()=>{
    const navigate = useNavigate();
    const [form] = Form.useForm()
     const { login, isLoading, authError, clearError } = useStore()

     const handleClearError = ()=>{
        clearError()
     }
      const getAlertType = () => {
    if (!authError) return 'error' as const
    switch (authError.type) {
      case 'LOCKED':
        return 'warning' as const
      case 'NETWORK':
      case 'SERVER':
        return 'info' as const
      default:
        return 'error' as const
    }
  }
  const getAlertIcon = () => {
    switch (getAlertType()) {
      case 'warning': return <WarningOutlined />
      case 'info': return <InfoCircleOutlined />
      default: return <CloseCircleOutlined />
    }
  }
    const onSubmit = async (values: { username: string; password: string; remember?: boolean }) => {
    handleClearError()
    try {
      const { username, password } = values
      await login({ username, password })
      
      navigate('/apps')
    } catch (err) {
      console.error('Login error:', err)
    }
  }
    return (
        <div className="login-container">
            <div className="login-left">
                   <img src={LoginImage} alt="logo" className="login-image" />
            </div>
            <div className="login-right">
               <div className="login-form-wrapper">
                    <h1 className="login-title">欢迎登录</h1>
                    {authError && (
              <div className={`login-alert login-alert-${getAlertType()}`}>
                <span className="login-alert-icon">{getAlertIcon()}</span>
                <span className="login-alert-message">{authError.message}</span>
                <span className="login-alert-close" onClick={handleClearError}>×</span>
              </div>
          )}
               <Form
                form={form}
                onFinish={onSubmit}
                className="login-form"
                onValuesChange={handleClearError}
                requiredMark={false}
               >
               <Form.Item
               name="username"
               label="用户名"
               rules={
                [
                    {required:true,message:'请输入用户名'},
                    {pattern:/^[a-zA-Z0-9_]+$/,message:'用户名只能包含字母、数字和下划线'},
                    {min:4,max:16,message:'用户名长度必须在4到16个字符之间'}
                ]
               }
               validateTrigger='onBlur'
               >
               <Input
                prefix={<UserOutlined />}
                placeholder="请输入用户名"
                autoComplete="username"
               disabled={isLoading}
               size="large"
               />
               </Form.Item>
            <Form.Item
            name="password"
            label="密码"
            rules={
                [
                    {required:true,message:'请输入密码'},
                    {min:4,max:16,message:'密码长度必须在4到16个字符之间'}
                ]
            }
            validateTrigger='onBlur'
            >
                <Input.Password
                prefix={<LockOutlined />}
                placeholder="请输入密码"
                autoComplete="current-password"
               disabled={isLoading}
                />
            </Form.Item>
             <div className="auth-form-extra">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox disabled={isLoading}>记住我</Checkbox>
              </Form.Item>
             
              <span className="auth-switch">
                还没有账号？<Link to="/register">立即注册</Link>
              </span>
            </div>
             <Form.Item style={{ marginTop: 24 }}>
              <Button
                type="primary"
                htmlType="submit"
                className="auth-submit-btn"
                loading={isLoading}
                disabled={isLoading}
                block
                size="large"
              >
                {isLoading ? '登录中…' : '登  录'}
              </Button>
            </Form.Item>
               </Form>
               </div>
            </div>
        </div>
    )
}
export default Login;