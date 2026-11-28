import { Form, Input, Button, Card, Alert } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors } from "@/utils/api";
import { RateLimitAlert } from "@/components/RateLimitAlert";
import { path } from "@/constant/paths";

function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [form] = Form.useForm();

  const sendResetLink = async (values) => {
    setLoading(true);
    setRateLimitSeconds(0);
    try {
      // Admin broker forgot-password. The backend always answers
      // generically so an email cannot be probed.
      await axiosInstance.post("forgot-password", { email: values.email });
      setSent(true);
      setSentEmail(values.email);
    } catch (error) {
      if (error?.response?.status === 429) {
        setRateLimitSeconds(error.retryAfterSeconds || 60);
      }
      const bound = applyFieldErrors(form, error);
      if (!bound) showApiError(error, "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  const onFinish = sendResetLink;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8">
          Forgot Password
        </h1>
        {/* H3 / A8: a 429 lockout shows an inline alert with a live
            countdown — the auth pages share one throttle, so a user
            locked out on login is locked out here too. */}
        <RateLimitAlert
          seconds={rateLimitSeconds}
          onExpire={() => setRateLimitSeconds(0)}
        />
        {sent ? (
          <>
            <Alert
              type="success"
              showIcon
              message="If an account exists with this email, a password reset link has been sent. Please check your inbox."
            />
            {/* L6: resend after success — the link may have been
                missed or expired. */}
            <Button
              type="default"
              className="w-full mt-4"
              size="large"
              loading={loading}
              disabled={rateLimitSeconds > 0}
              onClick={() => sendResetLink({ email: sentEmail || form.getFieldValue("email") })}
            >
              Resend Reset Link
            </Button>
            <p className="text-gray-500 text-sm text-center mt-3">
              Sent to {sentEmail || "your email"} — check spam if it does not arrive.
            </p>
          </>
        ) : (
          <Form form={form} name="forgot-password" onFinish={onFinish} layout="vertical">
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
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="w-full"
                size="large"
                loading={loading}
                disabled={rateLimitSeconds > 0}
              >
                Send Reset Link
              </Button>
            </Form.Item>
          </Form>
        )}
        <div className="text-center mt-4">
          <Link to={`/${path.main}/authentication`}>Back to Login</Link>
        </div>
      </Card>
    </div>
  );
}

export default ForgotPassword;
