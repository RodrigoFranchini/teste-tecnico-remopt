import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { formatDateTime } from "@/lib/date";
import { formatCents } from "@/lib/money";
import type { Order } from "@/lib/types";

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <Paper component="article" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ justifyContent: "space-between", gap: 0.5, mb: 1 }}
      >
        <div>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700 }}>
            Pedido nº {order.id}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
          </Typography>
        </div>
        <Typography variant="h6" component="p" color="primary">
          {formatCents(order.totalCents)}
        </Typography>
      </Stack>

      <TableContainer>
        <Table
          size="small"
          aria-label={`Itens do pedido ${order.id}`}
          sx={{ tableLayout: "fixed", minWidth: 480 }}
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: "40%" }}>Produto</TableCell>
              <TableCell align="right">Qtd.</TableCell>
              <TableCell align="right">Preço unitário</TableCell>
              <TableCell align="right">Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.productId}>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{item.quantity}</TableCell>
                <TableCell align="right">{formatCents(item.unitPriceCents)}</TableCell>
                <TableCell align="right">{formatCents(item.subtotalCents)}</TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} align="right" sx={{ fontWeight: 700, borderBottom: 0 }}>
                Total
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, borderBottom: 0 }}>
                {formatCents(order.totalCents)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
