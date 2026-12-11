import React from "react";
import FindUsersView from "./FindUsersView";

/** Find Mentors uses the shared Discover directory with a locked mentor filter. */
export default function FindMentorsView(props) {
  return (
    <FindUsersView
      {...props}
      initialRoleFilter="mentor"
      pageTitle="Find Mentors"
    />
  );
}
