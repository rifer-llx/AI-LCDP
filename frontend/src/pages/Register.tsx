import { Form, Input, Button,  message } from 'antd'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import loginImg from '../assets/login.png'
import './Login.css'

const Register:React.FC=()=>{
    const navigate=useNavigate()
    const [form]=Form.useForm()
    const {register, isLoading} = useStore()
    const onSubmit=async(values:{username:string,password:string,confirmPassword:string})=>{
        try{
            const {username,password}=values;
            await register({username,password})
            message.success('注册成功，请登录')
            navigate('/apps')
        }catch(error: unknown){
            const err = error as {message?: string}
            message.error(err?.message || '注册失败，请检查输入信息')
        }
    }
    return (
        <div className='login-container'>
            <div className='login-left'>
                <img src={loginImg} alt="" className='login-image' />
            </div>
            <div className='login-right'>
             <div className='login-form-wrapper'>
                <h1>注册账号</h1>
                 <Form
                 onFinish={onSubmit}
                 className='login-form'
                 form={form}
                 requiredMark={true}
                 >
                 <Form.Item
                 name='username'
                 label="用户名"
                 rules={
                    [
                        {required:true,message:'请输入用户名'},
                        {min:4,max:12,message:'用户名长度必须在4-12个字符之间'}
                    ]
                 }
                 >
                    <Input prefix={<UserOutlined />} placeholder='请输入用户名' autoComplete="username" />
                    </Form.Item>   
                     <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 个字符' },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" autoComplete="new-password" />
            </Form.Item>
            <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
                { required: true, message: '请确认密码' },
                { validator: (_rule, value, callback) => {
                    if (value && value !== form.getFieldValue('password')) {
                        callback('两次输入密码不一致');
                    } else {
                        callback();
                    }
                } },
            ]}
            >
                <Input.Password prefix={<LockOutlined />} placeholder="请确认密码" autoComplete="new-password" />
            </Form.Item>
            <Form.Item style={{marginTop:'10px'}}>
                <Button type="primary" htmlType="submit" loading={isLoading} block>
                    注册
                </Button>
            </Form.Item>
                </Form>  
                <div className='login-form-footer'>
                    已有账号？ <Link to="/">立即登录</Link>
                    </div> 
             </div>
            </div>
        </div>
    )
}
export default Register;