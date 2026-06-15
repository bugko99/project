import * as React from "react"
import MuiCard from "@mui/material/Card"
import MuiCardContent from "@mui/material/CardContent"
import MuiCardActions from "@mui/material/CardActions"
import Typography from "@mui/material/Typography"
import Box from "@mui/material/Box"

const Card = React.forwardRef(({ className, children, ...props }, ref) => (
  <MuiCard
    ref={ref}
    className={className}
    elevation={0}
    sx={{
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 3,
      transition: "box-shadow 0.2s",
    }}
    {...props}
  >
    {children}
  </MuiCard>
))
Card.displayName = "Card"

const CardHeader = React.forwardRef(({ className, children, ...props }, ref) => (
  <Box ref={ref} className={className} sx={{ px: 3, pt: 2.5, pb: 1 }} {...props}>
    {children}
  </Box>
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef(({ className, children, ...props }, ref) => (
  <Typography
    ref={ref}
    variant="h6"
    component="h3"
    className={className}
    sx={{ fontWeight: 700, fontSize: "1.05rem", lineHeight: 1.3 }}
    {...props}
  >
    {children}
  </Typography>
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef(({ className, children, ...props }, ref) => (
  <Typography
    ref={ref}
    variant="body2"
    color="text.secondary"
    className={className}
    sx={{ mt: 0.3, lineHeight: 1.5 }}
    {...props}
  >
    {children}
  </Typography>
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <MuiCardContent ref={ref} className={className} sx={{ px: 3, py: 2 }} {...props}>
    {children}
  </MuiCardContent>
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef(({ className, children, ...props }, ref) => (
  <Box
    ref={ref}
    className={className}
    sx={{
      display: "flex",
      alignItems: "center",
      px: 3,
      py: 1.5,
      borderTop: "1px solid",
      borderColor: "divider",
    }}
    {...props}
  >
    {children}
  </Box>
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
