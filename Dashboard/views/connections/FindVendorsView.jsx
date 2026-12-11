import React from "react";
import FindUsersView from "./FindUsersView";

/** Find Vendors uses the shared Discover directory with a locked vendor filter. */
export default function FindVendorsView(props) {
  return (
    <FindUsersView
      {...props}
      initialRoleFilter="vendor"
      pageTitle="Find Vendors"
    />
  );
}
