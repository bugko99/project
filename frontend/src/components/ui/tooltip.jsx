import * as React from "react"
import MuiTooltip from "@mui/material/Tooltip"

const TooltipProvider = ({ children }) => <>{children}</>

const Tooltip = ({ children, ...props }) => {
  return <TooltipContext.Provider value={props}>{children}</TooltipContext.Provider>
}

const TooltipContext = React.createContext({})

const TooltipTrigger = React.forwardRef(({ asChild, children, ...props }, ref) => {
  return React.isValidElement(children)
    ? React.cloneElement(children, { ref, ...props })
    : <span ref={ref} {...props}>{children}</span>
})
TooltipTrigger.displayName = "TooltipTrigger"

const TooltipContent = React.forwardRef(({ className, children, sideOffset = 4, ...props }, ref) => {
  // This is rendered as part of the Tooltip context
  // The actual MUI Tooltip wrapping happens at the TooltipRoot level
  return <span ref={ref} className={className} {...props}>{children}</span>
})
TooltipContent.displayName = "TooltipContent"

// Updated Tooltip that works with MUI
const MuiTooltipWrapper = ({ children }) => {
  let trigger = null
  let content = ""

  React.Children.forEach(children, (child) => {
    if (child?.type?.displayName === "TooltipTrigger") {
      trigger = child
    } else if (child?.type?.displayName === "TooltipContent") {
      content = child.props.children
    }
  })

  if (!trigger) return <>{children}</>

  return (
    <MuiTooltip
      title={content || ""}
      arrow
      enterDelay={200}
      leaveDelay={100}
      slotProps={{
        tooltip: {
          sx: {
            bgcolor: "grey.800",
            fontSize: "0.75rem",
            fontWeight: 500,
            borderRadius: 1.5,
            px: 1.5,
            py: 0.75,
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
          },
        },
        arrow: {
          sx: { color: "grey.800" },
        },
      }}
    >
      {trigger}
    </MuiTooltip>
  )
}

export {
  MuiTooltipWrapper as Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
}
