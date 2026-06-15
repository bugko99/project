import * as React from "react"
import FormLabel from "@mui/material/FormLabel"

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <FormLabel
    ref={ref}
    className={className}
    sx={{
      fontSize: "0.875rem",
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: "0.01em",
      color: "text.primary",
      mb: 0.5,
      display: "block",
      "&.Mui-focused": {
        color: "primary.main",
      },
      "&.Mui-error": {
        color: "error.main",
      },
    }}
    {...props}
  />
))
Label.displayName = "Label"

export { Label }
