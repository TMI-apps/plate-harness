import type { MenuProps } from "@mui/material/Menu";

interface AnchorMenuOptions {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  menuId?: string;
}

export const getAnchorMenuProps = ({
  anchorEl,
  open,
  onClose,
  menuId = "account-menu",
}: AnchorMenuOptions): MenuProps => ({
  id: menuId,
  anchorEl,
  open,
  onClose,
  anchorOrigin: { vertical: "bottom" as const, horizontal: "right" as const },
  transformOrigin: { vertical: "top" as const, horizontal: "right" as const },
  slotProps: {
    paper: {
      sx: {
        mt: 1,
        minWidth: 240,
        maxWidth: 280,
      },
    },
  },
});
