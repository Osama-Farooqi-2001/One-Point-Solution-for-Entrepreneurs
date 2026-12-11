import React from "react";
import FindUsersView from "./FindUsersView";

/** Find Couriers uses the shared Discover directory with a locked courier filter. */
export default function FindCourierView(props) {
  return (
    <FindUsersView
      {...props}
      initialRoleFilter="courier"
      pageTitle="Find Couriers"
    />
  );
}
