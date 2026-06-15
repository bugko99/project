import * as React from "react"
import MuiDialog from "@mui/material/Dialog"
import MuiDialogTitle from "@mui/material/DialogTitle"
import MuiDialogContent from "@mui/material/DialogContent"
import MuiDialogActions from "@mui/material/DialogActions"
import Typography from "@mui/material/Typography"
import IconButton from "@mui/material/IconButton"
import CloseIcon from "@mui/icons-material/Close"
import Box from "@mui/material/Box"

const Dialog = ({ open, onOpenChange, children }) => {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  )
}

const DialogContext = React.createContext({})

const DialogTrigger = ({ children, asChild, ...props }) => {
  const { onOpenChange } = React.useContext(DialogContext)
  const handleClick = () => onOpenChange?.(true)
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { onClick: handleClick, ...props })
  }
  return <span onClick={handleClick} {...props}>{children}</span>
}

const DialogContent = React.forwardRef(({ className, children, ...props }, ref) => {
  const { open, onOpenChange } = React.useContext(DialogContext)

  // Parse className to extract max-width hints (e.g. sm:max-w-[500px], max-w-lg)
  const maxWidthMatch = className?.match(/max-w-\[(\d+)px\]/)
  const maxWidthPx = maxWidthMatch ? parseInt(maxWidthMatch[1], 10) : undefined

  // Map common Tailwind max-w classes to px values
  const twMaxW = {
    'max-w-sm': 384, 'max-w-md': 448, 'max-w-lg': 512,
    'max-w-xl': 576, 'max-w-2xl': 672, 'max-w-3xl': 768,
    'max-w-4xl': 896, 'max-w-5xl': 1024,
  }
  let resolvedMax = maxWidthPx
  if (!resolvedMax && className) {
    for (const [cls, px] of Object.entries(twMaxW)) {
      if (className.includes(cls)) { resolvedMax = px; break }
    }
  }

  return (
    <MuiDialog
      ref={ref}
      open={!!open}
      onClose={() => onOpenChange?.(false)}
      maxWidth={false}
      fullWidth
      scroll="paper"
      sx={{
        "& .MuiDialog-container": {
          alignItems: "center",
          justifyContent: "center",
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: "90vh",
          width: "100%",
          maxWidth: resolvedMax ? `${resolvedMax}px` : 600,
          mx: "auto",
          boxShadow: "0 20px 60px -12px rgba(0,0,0,0.25)",
        },
      }}
      {...props}
    >
      <IconButton
        aria-label="close"
        onClick={() => onOpenChange?.(false)}
        sx={{
          position: "absolute",
          right: 8,
          top: 8,
          color: "grey.500",
          zIndex: 1,
        }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
      {children}
    </MuiDialog>
  )
})
DialogContent.displayName = "DialogContent"

const DialogHeader = ({ className, children, ...props }) => (
  <Box className={className} sx={{ px: 3, pt: 3, pb: 1.5 }} {...props}>
    {children}
  </Box>
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({ className, children, ...props }) => (
  <MuiDialogActions className={className} sx={{ px: 3, pb: 2 }} {...props}>
    {children}
  </MuiDialogActions>
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef(({ className, children, ...props }, ref) => (
  <Typography ref={ref} variant="h6" component="div" className={className} sx={{ fontWeight: 700, pr: 4, letterSpacing: "-0.01em" }} {...props}>
    {children}
  </Typography>
))
DialogTitle.displayName = "DialogTitle"

const DialogDescription = React.forwardRef(({ className, children, ...props }, ref) => (
  <Typography ref={ref} variant="body2" color="text.secondary" className={className} sx={{ mt: 0.5 }} {...props}>
    {children}
  </Typography>
))
DialogDescription.displayName = "DialogDescription"

// Compatibility exports
const DialogPortal = ({ children }) => <>{children}</>
const DialogOverlay = React.forwardRef((props, ref) => <div ref={ref} {...props} />)
const DialogClose = ({ children, ...props }) => {
  const { onOpenChange } = React.useContext(DialogContext)
  return <span onClick={() => onOpenChange?.(false)} {...props}>{children}</span>
}

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
