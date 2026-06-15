import * as React from "react"
import TextField from "@mui/material/TextField"

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <TextField
      inputRef={ref}
      multiline
      minRows={3}
      variant="outlined"
      size="small"
      fullWidth
      className={className}
      sx={{
        "& .MuiOutlinedInput-root": {
          borderRadius: 1.5,
          fontSize: "0.875rem",
          transition: "border-color 0.2s, box-shadow 0.2s",
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "primary.main",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: 2,
          },
        },
      }}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
