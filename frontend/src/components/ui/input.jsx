import * as React from "react"
import MuiTextField from "@mui/material/TextField"
import InputAdornment from "@mui/material/InputAdornment"

const Input = React.forwardRef(({ className, type, error, startIcon, ...props }, ref) => {
  return (
    <MuiTextField
      inputRef={ref}
      type={type}
      variant="outlined"
      size="small"
      fullWidth
      error={error}
      className={className}
      slotProps={{
        input: {
          startAdornment: startIcon ? (
            <InputAdornment position="start">{startIcon}</InputAdornment>
          ) : undefined,
          sx: {
            fontSize: "0.875rem",
            borderRadius: 1.5,
          },
        },
      }}
      {...props}
    />
  )
})
Input.displayName = "Input"

export { Input }
