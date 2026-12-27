import { Link } from "react-router-dom";
import MuiButton, { type ButtonProps } from "@mui/material/Button";

export interface LinkButtonProps extends Omit<ButtonProps, "href" | "type"> {
  /** In-app route; renders a real link, without a page reload. */
  to: string;
}

/** A link to an in-app route that looks like a `Button`. */
export const LinkButton = ({ children, ...props }: LinkButtonProps) => (
  <MuiButton component={Link} {...props}>
    {children}
  </MuiButton>
);
