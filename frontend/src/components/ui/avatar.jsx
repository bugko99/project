import * as React from "react"
import MuiAvatar from "@mui/material/Avatar"

const Avatar = React.forwardRef(({ className, children, ...props }, ref) => {
  // Collect src/alt from AvatarImage child, fallback from AvatarFallback child
  let src = null
  let alt = ""
  let fallbackContent = null

  React.Children.forEach(children, (child) => {
    if (child?.type?.displayName === "AvatarImage") {
      src = child.props.src
      alt = child.props.alt || ""
    } else if (child?.type?.displayName === "AvatarFallback") {
      fallbackContent = child.props.children
    }
  })

  return (
    <MuiAvatar
      ref={ref}
      src={src || undefined}
      alt={alt}
      className={className}
      sx={{
        width: 40,
        height: 40,
        fontSize: "0.875rem",
        fontWeight: 600,
        bgcolor: src ? "transparent" : "primary.main",
        color: src ? undefined : "primary.contrastText",
        transition: "box-shadow 0.2s",
        "&:hover": {
          boxShadow: "0 0 0 2px",
          boxShadowColor: "primary.light",
        },
      }}
      {...props}
    >
      {!src && fallbackContent}
    </MuiAvatar>
  )
})
Avatar.displayName = "Avatar"

const AvatarImage = React.forwardRef(({ className, ...props }, ref) => {
  return null // Handled by Avatar parent
})
AvatarImage.displayName = "AvatarImage"

const AvatarFallback = React.forwardRef(({ className, children, ...props }, ref) => {
  return null // Handled by Avatar parent
})
AvatarFallback.displayName = "AvatarFallback"

export { Avatar, AvatarImage, AvatarFallback }
