import * as React from "react";
export const useParams = () => ((window as any).__params ?? {});
export const useNavigate = () => (to: string) => { ((window as any).__nav ||= []).push(to); };
export const useLocation = () => ({ pathname: (window as any).__path ?? "/", state: null });
export const Link = ({ to, children, ...r }: any) => <a href={to} {...r}>{children}</a>;
export const NavLink = ({ to, end, className, children, ...r }: any) => {
  const p = (window as any).__path ?? "/";
  const on = end ? p === to : p === to || p.startsWith(to + "/");
  return <a href={to} className={[className, on ? "active" : ""].filter(Boolean).join(" ")} {...r}>{children}</a>;
};
export const Navigate = () => null;
export const Outlet = () => null;
export const Routes = ({ children }: any) => children;
export const Route = () => null;
export const BrowserRouter = ({ children }: any) => children;
