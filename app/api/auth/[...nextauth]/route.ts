import NextAuth, { type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { adminDb } from '@/lib/firebase-admin';
import bcrypt from 'bcrypt';

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
    };
  }
}


export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {

        // ❗ validate ภาษาไทย
        if (!credentials?.email || !credentials?.password) {
          throw new Error('กรุณากรอกอีเมลและรหัสผ่าน');
        }

        try {
          // ค้นหา user จาก Firestore (query by email)
          const usersSnapshot = await adminDb
            .collection('users')
            .where('email', '==', credentials.email)
            .where('isBackoffice', '==', true)
            .limit(1)
            .get();

          // ❗ ไม่เจออีเมล
          if (usersSnapshot.empty) {
            throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
          }

          const userDoc = usersSnapshot.docs[0];
          const user = userDoc.data();

          // ❗ บัญชีโดนปิดใช้งาน
          if (!user.isActive) {
            throw new Error('บัญชีนี้ถูกระงับการใช้งาน');
          }

          // ❗ ไม่มี password (LINE user ที่ไม่ใช่ backoffice)
          if (!user.password) {
            throw new Error('บัญชีนี้ไม่สามารถเข้าสู่ระบบได้');
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          // ❗ รหัสผ่านผิด
          if (!isPasswordValid) {
            throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
          }

          // Get role from roles array (names)
          const roleName = user.roles && user.roles.length > 0 
            ? user.roles[0] 
            : 'USER';

          return {
            id: userDoc.id,
            email: user.email || '',
            name: `${user.firstName} ${user.lastName}`,
            image: null,
            role: roleName,
          };

        } catch (error) {
          console.error('Auth error:', error);
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as any).role = (token.role as string) || 'USER';
      }
      return session;
    },
  },
  pages: {
    signIn: '/',
    error: '/', // ส่ง error message ผ่าน query ?error=
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
