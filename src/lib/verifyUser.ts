import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;

export interface DecodedUser {
  sub: string;
  name: string;
  email: string;
}

export function verifyUser(token: string | null): DecodedUser | null {
  try {
    if (!token) {
      return null;
    }
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedUser;
    if (!decoded) {
      return null;
    }
    return decoded;
  } catch (error) {
    throw new Error("Token varification failed.");
  }
}
