import * as React from "react"
import MuiSelect from "@mui/material/Select"
import MenuItem from "@mui/material/MenuItem"
import FormControl from "@mui/material/FormControl"
import Box from "@mui/material/Box"

/* ── helpers ─────────────────────────────────────────────── */

// Recursively walk children to collect every SelectItem's value + label
function collectItems(children) {
  const items = []
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type?.displayName === "SelectItem") {
      items.push({ value: child.props.value, label: child.props.children })
    }
    // Walk into SelectContent / SelectGroup wrappers
    if (child.props?.children) {
      items.push(...collectItems(child.props.children))
    }
  })
  return items
}

// Pull the placeholder string out of a <SelectValue placeholder="…" />
function extractPlaceholder(children) {
  let ph = ""
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type?.displayName === "SelectValue") {
      ph = child.props.placeholder || ""
    }
  })
  return ph
}

/* ── context ─────────────────────────────────────────────── */

const SelectContext = React.createContext({})

/* ── components ──────────────────────────────────────────── */

const Select = ({ value, onValueChange, children, ...props }) => {
  // Pre-collect items so they are available synchronously
  const items = React.useMemo(() => collectItems(children), [children])

  return (
    <SelectContext.Provider value={{ value, onValueChange, items }}>
      {children}
    </SelectContext.Provider>
  )
}

const SelectTrigger = React.forwardRef(({ className, children, ...props }, ref) => {
  const { value, onValueChange, items } = React.useContext(SelectContext)
  const placeholder = extractPlaceholder(children)

  return (
    <FormControl size="small" className={className} fullWidth>
      <MuiSelect
        ref={ref}
        value={value || ""}
        onChange={(e) => onValueChange?.(e.target.value)}
        displayEmpty
        renderValue={(selected) => {
          if (!selected) return <span style={{ color: "#9ca3af" }}>{placeholder}</span>
          const item = items.find((i) => i.value === selected)
          return item ? item.label : selected
        }}
        sx={{
          fontSize: "0.875rem",
          borderRadius: 1.5,
          transition: "border-color 0.2s, box-shadow 0.2s",
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "primary.main",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: 2,
          },
        }}
        {...props}
      >
        {items.map((item) => (
          <MenuItem key={item.value} value={item.value} sx={{ fontSize: "0.875rem" }}>
            {item.label}
          </MenuItem>
        ))}
      </MuiSelect>
    </FormControl>
  )
})
SelectTrigger.displayName = "SelectTrigger"

const SelectValue = React.forwardRef(({ placeholder, ...props }, ref) => {
  return null // Handled by SelectTrigger
})
SelectValue.displayName = "SelectValue"

const SelectContent = ({ children, ...props }) => {
  return null // Items are collected by Select via collectItems()
}
SelectContent.displayName = "SelectContent"

const SelectItem = React.forwardRef(({ value, children, className, ...props }, ref) => {
  return null // Rendered as MUI MenuItem by SelectTrigger
})
SelectItem.displayName = "SelectItem"

const SelectGroup = ({ children }) => <>{children}</>
const SelectLabel = React.forwardRef(({ className, ...props }, ref) => (
  <Box ref={ref} className={className} sx={{ px: 1, py: 0.5, fontSize: "0.75rem", fontWeight: 600 }} {...props} />
))
const SelectSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <Box ref={ref} className={className} component="hr" sx={{ mx: 1, my: 0.5, border: 0, borderTop: "1px solid", borderColor: "divider" }} {...props} />
))

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
}
