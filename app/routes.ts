import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("signup", "routes/signup.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("my-loans", "routes/my-loans.tsx"),
  route("loan-detail/:loanId", "routes/loan-detail.$loanId.tsx"),
  route("active-loan/:loanId", "routes/active-loan.$loanId.tsx"),
  route("profile", "routes/profile.tsx"),
  route("complain", "routes/complain.tsx"),
  route("loan-application", "routes/loan-application.tsx"),
  route("contributions", "routes/contributions.tsx"),
  route("shares", "routes/shares.tsx"),
  route("contribution-transactions/:accountId", "routes/contribution-transactions.$accountId.tsx"),
  route("share-transactions/:accountId", "routes/share-transactions.$accountId.tsx"),
] satisfies RouteConfig;
