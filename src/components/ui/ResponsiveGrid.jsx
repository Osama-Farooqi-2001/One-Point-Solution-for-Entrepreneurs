import React from "react";
import { useResponsiveColumns } from "../../hooks/useMediaQuery";

/**
 * Fluid card grid that picks 1/2/3 columns from live breakpoints
 * without overflowing tiny viewports.
 */
export default function ResponsiveGrid({
  as: Tag = "div",
  children,
  className = "",
  mobile = 1,
  tablet = 2,
  desktop = 3,
  gapClassName = "gap-3",
  ...rest
}) {
  const cols = useResponsiveColumns({ mobile, tablet, desktop });
  const safeCols = Math.max(1, Math.min(6, Number(cols) || 1));

  return (
    <Tag
      className={`grid min-w-0 ${gapClassName} ${className}`.trim()}
      style={{
        gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
