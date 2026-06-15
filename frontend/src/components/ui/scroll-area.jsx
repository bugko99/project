import * as React from "react"
import Box from "@mui/material/Box"

const ScrollArea = React.forwardRef(({ className, children, ...props }, ref) => (
  <Box
    ref={ref}
    className={className}
    sx={{
      overflow: "auto",
      position: "relative",
      "&::-webkit-scrollbar": {
        width: 6,
        height: 6,
      },
      "&::-webkit-scrollbar-track": {
        bgcolor: "transparent",
      },
      "&::-webkit-scrollbar-thumb": {
        bgcolor: "grey.300",
        borderRadius: 3,
        "&:hover": {
          bgcolor: "grey.400",
        },
      },
      scrollbarWidth: "thin",
      scrollbarColor: "#bdbdbd transparent",
    }}
    {...props}
  >
    {children}
  </Box>
))
ScrollArea.displayName = "ScrollArea"

export { ScrollArea }
