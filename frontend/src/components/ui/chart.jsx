import * as React from "react"
import * as RechartsPrimitive from "recharts"
import Box from "@mui/material/Box"

import { cn } from "../../lib/utils"

// Format: { THEME_NAME: CSS_VARIABLE }
const THEMES = { light: "", dark: ".dark" }

const ChartContext = React.createContext(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

const ChartContainer = React.forwardRef(({ id, className, children, config, ...props }, ref) => {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <Box
        data-chart={chartId}
        ref={ref}
        className={cn(
          "flex aspect-video justify-center text-xs",
          className
        )}
        sx={{
          "& .recharts-cartesian-axis-tick text": { fill: "#6b7280" },
          "& .recharts-cartesian-grid line[stroke='#ccc']": { stroke: "rgba(0,0,0,0.08)" },
          "& .recharts-curve.recharts-tooltip-cursor": { stroke: "rgba(0,0,0,0.12)" },
          "& .recharts-dot[stroke='#fff']": { stroke: "transparent" },
          "& .recharts-layer": { outline: "none" },
          "& .recharts-polar-grid [stroke='#ccc']": { stroke: "rgba(0,0,0,0.08)" },
          "& .recharts-radial-bar-background-sector": { fill: "#f5f5f5" },
          "& .recharts-rectangle.recharts-tooltip-cursor": { fill: "#f5f5f5" },
          "& .recharts-reference-line [stroke='#ccc']": { stroke: "rgba(0,0,0,0.08)" },
          "& .recharts-sector[stroke='#fff']": { stroke: "transparent" },
          "& .recharts-sector": { outline: "none" },
          "& .recharts-surface": { outline: "none" },
        }}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </Box>
    </ChartContext.Provider>
  )
})
ChartContainer.displayName = "ChartContainer"

const ChartStyle = ({ id, config }) => {
  const colorConfig = Object.entries(config).filter(([_, config]) => config.theme || config.color)

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color = itemConfig.theme?.[theme] || itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .join("\n")}
}
`)
          .join("\n"),
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

const ChartTooltipContent = React.forwardRef(
  (
    {
      active,
      payload,
      className,
      indicator = "dot",
      hideLabel = false,
      hideIndicator = false,
      label,
      labelFormatter,
      labelClassName,
      formatter,
      color,
      nameKey,
      labelKey,
    },
    ref
  ) => {
    const { config } = useChart()

    const tooltipLabel = React.useMemo(() => {
      if (hideLabel || !payload?.length) {
        return null
      }

      const [item] = payload
      const key = `${labelKey || item.dataKey || item.name || "value"}`
      const itemConfig = getPayloadConfigFromPayload(config, item, key)
      const value =
        !labelKey && typeof label === "string"
          ? config[label]?.label || label
          : itemConfig?.label

      if (labelFormatter) {
        return (
          <Box sx={{ fontWeight: 600 }} className={labelClassName}>
            {labelFormatter(value, payload)}
          </Box>
        )
      }

      return value ? (
        <Box sx={{ fontWeight: 600 }} className={labelClassName}>{value}</Box>
      ) : null
    }, [
      label,
      labelFormatter,
      payload,
      hideLabel,
      labelClassName,
      config,
      labelKey,
    ])

    if (!active || !payload?.length) {
      return null
    }

    const nestLabel = payload.length === 1 && indicator !== "dot"

    return (
      <Box
        ref={ref}
        className={className}
        sx={{
          display: "grid",
          minWidth: "8rem",
          alignItems: "start",
          gap: 0.75,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          px: 1.5,
          py: 1,
          fontSize: "0.75rem",
          boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
        }}
      >
        {!nestLabel ? tooltipLabel : null}
        <Box sx={{ display: "grid", gap: 0.75 }}>
          {payload.map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color || item.payload.fill || item.color

            return (
              <Box
                key={item.dataKey}
                sx={{
                  display: "flex",
                  width: "100%",
                  flexWrap: "wrap",
                  alignItems: indicator === "dot" ? "center" : "stretch",
                  gap: 1,
                  "& > svg": { width: 10, height: 10, color: "text.secondary" },
                }}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <Box
                          sx={{
                            flexShrink: 0,
                            borderRadius: "2px",
                            borderColor: indicatorColor,
                            bgcolor: indicator === "dashed" ? "transparent" : indicatorColor,
                            ...(indicator === "dot" && { width: 10, height: 10 }),
                            ...(indicator === "line" && { width: 4, height: "100%" }),
                            ...(indicator === "dashed" && {
                              width: 0,
                              border: "1.5px dashed",
                              bgcolor: "transparent",
                              ...(nestLabel && { my: 0.25 }),
                            }),
                          }}
                        />
                      )
                    )}
                    <Box
                      sx={{
                        display: "flex",
                        flex: 1,
                        justifyContent: "space-between",
                        lineHeight: 1,
                        alignItems: nestLabel ? "flex-end" : "center",
                      }}
                    >
                      <Box sx={{ display: "grid", gap: 0.75 }}>
                        {nestLabel ? tooltipLabel : null}
                        <Box component="span" sx={{ color: "text.secondary" }}>
                          {itemConfig?.label || item.name}
                        </Box>
                      </Box>
                      {item.value && (
                        <Box
                          component="span"
                          sx={{
                            fontFamily: "monospace",
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                            color: "text.primary",
                          }}
                        >
                          {item.value.toLocaleString()}
                        </Box>
                      )}
                    </Box>
                  </>
                )}
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  }
)
ChartTooltipContent.displayName = "ChartTooltipContent"

const ChartLegend = RechartsPrimitive.Legend

const ChartLegendContent = React.forwardRef(
  ({ className, hideIcon = false, payload, verticalAlign = "bottom", nameKey }, ref) => {
    const { config } = useChart()

    if (!payload?.length) {
      return null
    }

    return (
      <Box
        ref={ref}
        className={className}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          ...(verticalAlign === "top" ? { pb: 1.5 } : { pt: 1.5 }),
        }}
      >
        {payload.map((item) => {
          const key = `${nameKey || item.dataKey || "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <Box
              key={item.value}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                fontSize: "0.75rem",
                "& > svg": { width: 12, height: 12, color: "text.secondary" },
              }}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    flexShrink: 0,
                    borderRadius: "2px",
                    bgcolor: item.color,
                  }}
                />
              )}
              <Box component="span" sx={{ color: "text.secondary" }}>
                {itemConfig?.label}
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  }
)
ChartLegendContent.displayName = "ChartLegendContent"

// Helper to extract item config from a payload.
function getPayloadConfigFromPayload(config, payload, key) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload = payload.payload
  let configLabelKey = key

  if (key in payload && typeof payload[key] === "string") {
    configLabelKey = payload[key]
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key] === "string"
  ) {
    configLabelKey = payloadPayload[key]
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
}
