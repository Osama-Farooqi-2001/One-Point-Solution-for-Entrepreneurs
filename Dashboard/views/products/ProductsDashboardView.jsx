import React from "react";
import MarketplaceView from "../marketplace/MarketplaceView";
import ProductsManageView from "./ProductsManageView";
import { isAdminRole } from "../../constants/roles";

/**
 * /products overview:
 * - Admin → catalog management (not shopper browse)
 * - Vendors / others → marketplace browse alias for legacy links
 */
export default function ProductsDashboardView({ navigateToView, viewParams, auth }) {
  if (isAdminRole(auth?.role, auth?.isSuperAdmin)) {
    return (
      <ProductsManageView
        navigateToView={navigateToView}
        viewParams={viewParams}
        auth={auth}
      />
    );
  }

  return (
    <MarketplaceView navigateToView={navigateToView} viewParams={viewParams} auth={auth} />
  );
}
