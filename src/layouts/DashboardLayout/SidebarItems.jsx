import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu } from "antd";
import {
  DashboardOutlined,
  AppstoreOutlined,
  TeamOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  FlagOutlined,
  ShopOutlined,
  DollarOutlined,
  ShoppingOutlined,
  LayoutOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { FaUsers } from "react-icons/fa";
import { RiAuctionLine, RiTeamFill } from "react-icons/ri";
import { FaQuestion } from "react-icons/fa";
import { IoMdContacts } from "react-icons/io";
import { UserContext } from "@/context/UserProvider";
import { path } from "@/constant/paths";
import Cookies from "js-cookie";

// The role is read from UserContext, falling back to the user cookie —
// on a fresh page load the context is still empty on the first render
// while the cookie is already there.
function useUserRole() {
  const { user } = useContext(UserContext);
  if (user?.role) return user.role;
  try {
    return JSON.parse(Cookies.get(path.user) || "null")?.role;
  } catch {
    return undefined;
  }
}

const SidebarItems = () => {
  const navigate = useNavigate();
  const pathSegment = useLocation().pathname.split("/")[2];
  const role = useUserRole();
  const isSuperAdmin = role === "super_admin";

  // L8: every module has its own icon — no duplicates (bids used to
  // share FaNewspaper with news, products shared AppstoreOutlined
  // with categories, hero shared DashboardOutlined with dashboard).
  const menuItems = [
    {
      key: "dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "users",
      icon: <FaUsers />,
      label: "Users",
      superAdminOnly: true,
    },
    {
      key: "clients",
      icon: <TeamOutlined />,
      label: "Clients",
    },
    {
      key: "categories",
      icon: <AppstoreOutlined />,
      label: "Categories",
    },
    {
      key: "auctions",
      icon: <RiAuctionLine />,
      label: "Auctions",
    },
    {
      key: "bids",
      icon: <DollarOutlined />,
      label: "Bids",
    },
    {
      key: "orders",
      icon: <ShoppingCartOutlined />,
      label: "Orders",
    },
    {
      key: "sellerAccounts",
      icon: <RiTeamFill />,
      label: "Seller Accounts",
    },
    {
      key: "sellers",
      icon: <ShopOutlined />,
      label: "Featured Sellers",
    },
    {
      key: "fraudFlags",
      icon: <FlagOutlined />,
      label: "Fraud Flags",
    },
    {
      key: "products",
      icon: <ShoppingOutlined />,
      label: "Products",
    },
    {
      key: "heroSection",
      icon: <LayoutOutlined />,
      label: "Hero Section",
    },
    {
      key: "faqs",
      icon: <FaQuestion />,
      label: "FAQs",
    },
    {
      key: "latestNews",
      icon: <FileTextOutlined />,
      label: "Latest News",
    },
    {
      key: "contactUs",
      icon: <IoMdContacts />,
      label: "Contact Us",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      superAdminOnly: true,
    },
  ];

  const visibleItems = menuItems.filter(
    (item) => !item.superAdminOnly || isSuperAdmin
  );

  return (
    <Menu
      theme="dark"
      mode="inline"
      // M6: controlled selection from the current route, so the
      // highlight follows navigation instead of sticking on the
      // first page visited.
      selectedKeys={[pathSegment]}
      items={visibleItems}
      // L11: absolute navigation — a relative navigate(key) breaks
      // if the route root ever changes.
      onClick={({ key }) => navigate(`/${path.main}/${key}`)}
    />
  );
};

export default SidebarItems;
