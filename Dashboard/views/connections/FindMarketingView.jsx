import React from "react";
import FindUsersView from "./FindUsersView";

/** Find Marketing uses the shared Discover directory with a locked marketing filter. */
export default function FindMarketingView(props) {
  return (
    <FindUsersView
      {...props}
      initialRoleFilter="marketing"
      pageTitle="Find Marketing"
    />
  );
}
