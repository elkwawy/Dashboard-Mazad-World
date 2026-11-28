import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Dropdown, Modal } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthHook from "@/modules/auth/useAuthHook";
import { readUserRole } from "@/utils/helpers";
import { path } from "@/constant/paths";

const UserMenu = () => {
  const { user, handleLogout, handleLogoutAll } = useAuthHook();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // L2 / A9: read the role from the user cookie as a fallback before
  // the Context finishes loading — otherwise a super_admin flashes
  // the blue "Admin" tag for a moment after every refresh.
  const role = user?.role || readUserRole();
  const isSuperAdmin = role === "super_admin";

  const confirmLogoutAll = () => {
    // H10: logging out of every device is destructive — confirm first.
    Modal.confirm({
      title: "Log out from all devices?",
      content:
        "You will be signed out on this device and every other device. You will need to log in again everywhere.",
      okText: "Yes, Log Out Everywhere",
      okType: "danger",
      onOk: handleLogoutAll,
    });
  };

  const userMenuItems = [
    // Round 2, Fix 3: the old dead "profile" item is back as a real
    // one — it opens the My Profile page, which every signed-in
    // admin can use (the Users page is super_admin-only).
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "My Profile",
      onClick: () => navigate(`/${path.main}/profile`),
    },
    {
      key: "logout-all",
      icon: <LogoutOutlined />,
      label: "Logout from all devices",
      onClick: confirmLogoutAll,
    },
    {
      key: "logout",
      danger: true,
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  return (
    <Dropdown
      menu={{ items: userMenuItems }}
      trigger={["click"]}
      placement="bottomRight"
      open={dropdownOpen}
      onOpenChange={(open) => setDropdownOpen(open)}
    >
      <div
        className="cursor-pointer"
        title={`${user?.name || ""}${user?.email ? ` (${user.email})` : ""} — ${isSuperAdmin ? "Super Admin" : "Admin"}`}
      >
        <Avatar size="large" icon={<UserOutlined />} className="bg-blue-500" />
      </div>
    </Dropdown>
  );
};

export default UserMenu;
