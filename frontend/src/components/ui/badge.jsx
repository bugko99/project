import * as React from "react"
import MuiChip from "@mui/material/Chip"

const variantMap = {
  default:     { muiColor: "primary",   muiVariant: "filled" },
  secondary:   { muiColor: "default",   muiVariant: "filled" },
  destructive: { muiColor: "error",     muiVariant: "filled" },
  success:     { muiColor: "success",   muiVariant: "filled" },
  warning:     { muiColor: "warning",   muiVariant: "filled" },
  outline:     { muiColor: "default",   muiVariant: "outlined" },
}

function Badge({ className, variant = "default", children, ...props }) {
  const { muiColor, muiVariant } = variantMap[variant] || variantMap.default

  return (
    <MuiChip
      label={children}
      color={muiColor}
      variant={muiVariant}
      size="small"
      className={className}
      sx={{
        fontWeight: 600,
        fontSize: "0.75rem",
        height: "auto",
        py: 0.25,
        borderRadius: "9999px",
      }}
      {...props}
    />
  )
}

export { Badge }
