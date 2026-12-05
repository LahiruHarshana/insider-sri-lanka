import type { NextAuthConfig } from "next-auth";
import type { AdminRole } from "@/models/AdminUser";

declare module "next-auth" {
  interface User {
    role?: AdminRole;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      role: AdminRole;
      tokenIssuedAt: number;
    };
  }
}

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
        token.role = (user.role ?? "SUPER_ADMIN") as AdminRole;
        token.tokenIssuedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub && token.email) {
        session.user.id = token.sub;
        session.user.email = token.email;
        session.user.role = (token.role as AdminRole) ?? "SUPER_ADMIN";
        session.user.tokenIssuedAt =
          typeof token.tokenIssuedAt === "number"
            ? token.tokenIssuedAt
            : Date.now();
      }
      return session;
    },
  },
};
