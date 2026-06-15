import * as React from "react"
import MuiTable from "@mui/material/Table"
import MuiTableBody from "@mui/material/TableBody"
import MuiTableCell from "@mui/material/TableCell"
import MuiTableContainer from "@mui/material/TableContainer"
import MuiTableFooter from "@mui/material/TableFooter"
import MuiTableHead from "@mui/material/TableHead"
import MuiTableRow from "@mui/material/TableRow"
import Paper from "@mui/material/Paper"

const Table = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableContainer
    component={Paper}
    elevation={0}
    className={className}
    sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
  >
    <MuiTable ref={ref} size="small" {...props} />
  </MuiTableContainer>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableHead
    ref={ref}
    className={className}
    sx={{ bgcolor: "grey.50" }}
    {...props}
  />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableBody ref={ref} className={className} {...props} />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableFooter ref={ref} className={className} {...props} />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableRow
    ref={ref}
    className={className}
    hover
    sx={{
      "&:last-child td, &:last-child th": { borderBottom: 0 },
      transition: "background 0.12s",
    }}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableCell
    ref={ref}
    component="th"
    className={className}
    sx={{
      fontWeight: 700,
      fontSize: "0.8125rem",
      color: "text.secondary",
      py: 1.5,
      whiteSpace: "nowrap",
    }}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <MuiTableCell
    ref={ref}
    className={className}
    sx={{ fontSize: "0.875rem", py: 1.5 }}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={className}
    style={{
      captionSide: "bottom",
      padding: "12px 16px",
      fontSize: "0.8125rem",
      color: "#6b7280",
    }}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
