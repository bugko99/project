import * as React from "react"
import MuiButton from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"

const variantMap = {
  default: "contained",
  destructive: "contained",
  outline: "outlined",
  secondary: "contained",
  ghost: "text",
  link: "text",
}

const colorMap = {
  default: "primary",
  destructive: "error",
  outline: "inherit",
  secondary: "inherit",
  ghost: "inherit",
  link: "primary",
}

const Button = React.forwardRef(
  ({ className, variant = "default", size = "default", asChild = false, children, ...props }, ref) => {
    if (size === "icon") {
      return (
        <IconButton
          ref={ref}
          className={className}
          color={colorMap[variant] || "inherit"}
          size="small"
          sx={{
            borderRadius: 2,
            transition: "background 0.15s",
          }}
          {...props}
        >
          {children}
        </IconButton>
      )
    }

    const muiVariant = variantMap[variant] || "contained"
    const muiColor = colorMap[variant] || "primary"

    const sizeMap = {
      default: "medium",
      sm: "small",
      lg: "large",
    }

    return (
      <MuiButton
        ref={ref}
        variant={muiVariant}
        color={muiColor}
        size={sizeMap[size] || "medium"}
        className={className}
        disableElevation
        sx={{
          textTransform: "none",
          borderRadius: 2,
          fontWeight: 600,
          transition: "all 0.15s",
          ...(variant === "link" && {
            textDecoration: "underline",
            "&:hover": { textDecoration: "underline" },
          }),
          ...(variant === "ghost" && {
            "&:hover": { backgroundColor: "action.hover" },
          }),
          ...(variant === "secondary" && {
            backgroundColor: "grey.100",
            color: "text.primary",
            "&:hover": { backgroundColor: "grey.200" },
          }),
        }}
        {...props}
      >
        {children}
      </MuiButton>
    )
  }
)
Button.displayName = "Button"

export { Button }
