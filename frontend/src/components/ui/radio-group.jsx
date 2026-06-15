import * as React from "react"
import MuiRadioGroup from "@mui/material/RadioGroup"
import MuiRadio from "@mui/material/Radio"

const RadioGroupContext = React.createContext({})

const RadioGroup = React.forwardRef(({ className, value, onValueChange, children, ...props }, ref) => {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <MuiRadioGroup
        className={className}
        ref={ref}
        value={value || ""}
        onChange={(e) => onValueChange?.(e.target.value)}
        {...props}
      >
        {children}
      </MuiRadioGroup>
    </RadioGroupContext.Provider>
  )
})
RadioGroup.displayName = "RadioGroup"

const RadioGroupItem = React.forwardRef(({ className, value: itemValue, id, ...props }, ref) => {
  const { value, onValueChange } = React.useContext(RadioGroupContext)
  const isChecked = value === itemValue

  return (
    <MuiRadio
      ref={ref}
      id={id}
      checked={isChecked}
      onChange={() => onValueChange?.(itemValue)}
      value={itemValue}
      size="small"
      className={className}
      sx={{
        p: 0.5,
        transition: "color 0.15s",
        "&:hover": {
          bgcolor: "primary.50",
        },
      }}
      {...props}
    />
  )
})
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }
