import React from "react";
import PageHeader from "../../components/common/PageHeader";
import CardGrid from "../../components/common/CardGrid";

const ROLE_CARDS = [
  { icon: "crown", title: "Admin", desc: "Full system access and control", action: "Manage Admins" },
  { icon: "rocket", title: "Entrepreneur", desc: "Access to business tools", action: "Manage Entrepreneurs" },
  { icon: "graduation-cap", title: "Mentor", desc: "Mentoring and guidance features", action: "Manage Mentors" },
  { icon: "store", title: "Vendor", desc: "Marketplace vendor features", action: "Manage Vendors" },
  { icon: "megaphone", title: "Marketing", desc: "Marketing campaign tools", action: "Manage Marketing" },
  { icon: "user", title: "User", desc: "Standard user access", action: "Manage Users" },
];

export default function UserRolesView() {
  return (
    <>
      <PageHeader title="User Roles" icon="users" />
      <CardGrid items={ROLE_CARDS} />
    </>
  );
}
