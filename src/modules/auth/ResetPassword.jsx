import { Form, Input, Button, Card, Alert } from "antd";
import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors, getRetryAfterSeconds } from "@/utils/api";
import { RateLimitAlert } from "@/components/RateLimitAlert";
import { message } from "antd";
import { path } from "@/constant/paths";

// L7 / A6: a reset token is a long opaque string (Laravel broker
// tokens are 64 hex chars). Reject anything clearly not a token
// before the request — an empty or pasted-partial token fails with
// a clear message instead of a generic server error.
const TOKEN_RULE = {
  validator(_, value) {
    const token = String(value || "").trim();
    if (!token) return Promise.reject(new Error("Please input the reset token!"));
    if (token.length < 20 || /[^A-Za-z0-9]/.test(token)) {
      return Promise.reject(
        new Error("That does not look like a valid reset token — copy the full token from the reset email.")
      );
    }
    return Promise.resolve();
  },
};

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    setRateLimitSeconds(0);
    try {
      await axiosInstance.post("reset-password", {
        token: values.token,
        email: values.email,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      message.success("Password reset successfully! Please log in.");
      navigate(`/${path.main}/authentication`);
    } catch (error) {
      if (error?.response?.status === 429) {
        setRateLimitSeconds(error.retryAfterSeconds || getRetryAfterSeconds(error));
      }
      const bound = applyFieldErrors(form, error);
      if (!bound) showApiError(error, "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8">
          Reset Password
        </h1>
        <Alert
          type="info"
          showIcon
          className="mb-4"
          message="The token is pre-filled when you open the emailed reset link. If you arrived here manually, paste the token from your reset email below."
        />
        <RateLimitAlert
          seconds={rateLimitSeconds}
          onExpire={() => setRateLimitSeconds(0)}
        />
        <Form
          form={form}
          name="reset-password"
          onFinish={onFinish}
          layout="vertical"
          initialValues={{
            token: searchParams.get("token") || "",
            email: searchParams.get("email") || "",
          }}
        >
          <Form.Item
            name="token"
            rules={[TOKEN_RULE]}
          >
            {/* Round 2, Fix 4: the token is a credential — it must be
                masked like a password, never readable on screen or
                in screenshots. Still pre-filled from ?token= and
                still validated by TOKEN_RULE. */}
            <Input.Password placeholder="Reset token" size="large" allowClear />
          </Form.Item>
          <Form.Item
            name="email"
            validateTrigger="onBlur"
            rules={[
              { required: true, message: "Please input your email!" },
              { type: "email", message: "Invalid email format!" },
            ]}
          >
            <Input placeholder="Email" size="large" allowClear />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              { required: true, message: "Please input your new password!" },
              { min: 8, message: "Password must be at least 8 characters!" },
            ]}
          >
            <Input.Password
              placeholder="New password"
              size="large"
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="password_confirmation"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your new password!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("The two passwords do not match!")
                  );
                },
              }),
            ]}
          >
            <Input.Password
              placeholder="Confirm new password"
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
              Reset Password
            </Button>
          </Form.Item>
        </Form>
        <div className="text-center mt-4">
          <Link to={`/${path.main}/authentication`}>Back to Login</Link>
        </div>
      </Card>
    </div>
  );
}

export default ResetPassword;
