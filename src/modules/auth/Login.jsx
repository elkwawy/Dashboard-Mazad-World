import { Form, Input, Button, Card, Checkbox } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { path } from "@/constant/paths";
import useAuthHook from "./useAuthHook";
import { RateLimitAlert } from "@/components/RateLimitAlert";

function Login() {
  const { handleLogin, loading, rateLimitSeconds, setRateLimitSeconds } = useAuthHook();
  const [form] = Form.useForm();

  const onFinish = (values) => {
    handleLogin(values, form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8">
          Mazed World Dashboard
        </h1>
        {/* H3 / A1: a 429 lockout (the auth pages share one throttle)
            shows an inline alert with a live countdown, not just a toast. */}
        <RateLimitAlert
          seconds={rateLimitSeconds}
          onExpire={() => setRateLimitSeconds(0)}
        />
        <Form
          form={form}
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
        >
          <Form.Item
            name="email"
            validateTrigger="onBlur"
            rules={[
              { required: true, message: "Please input your email!" },
              { type: "email", message: "Invalid email format!" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Email"
              size="large"
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="password"
            validateTrigger="onChange"
            rules={[
              // M1: no min-length rule on login — an older account
              // with a short password must still reach the backend
              // (min 8 stays on user creation).
              { required: true, message: "Please input your password!" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              size="large"
              allowClear
            />
          </Form.Item>
          {/* M2: real "remember me" — checked = 7-day cookies,
              unchecked = session cookies (see useAuthHook). */}
          <Form.Item name="remember" valuePropName="checked" className="mb-2">
            <Checkbox>Remember me</Checkbox>
          </Form.Item>
          <div className="text-right mb-4">
            <Link to={`/${path.main}/forgot-password`}>Forgot password?</Link>
          </div>
          <Form.Item>
            {/* L4: the button stays in place while loading instead of
                being swapped for a Spinner (no layout jump). */}
            <Button
              type="primary"
              htmlType="submit"
              className="w-full"
              size="large"
              loading={loading}
              disabled={rateLimitSeconds > 0}
            >
              Log in
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default Login;
