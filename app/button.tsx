import { cva, type VariantProps } from "class-variance-authority";
const buttonVariants = cva(
  "btn inline-flex items-center justify-center gap-2 font-bold transition-all disabled:opacity-50",
  {
    variants: { variant: { default: "primary", outline: "secondary" } },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  variant,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={buttonVariants({ variant })} {...props} />;
}
